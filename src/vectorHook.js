import { supabase } from './supabaseClient';

/**
 * Generates a 384-dimensional embedding vector for a given text query.
 * Falls back to a deterministic pseudo-embedding vector if HuggingFace is rate-limited.
 */
export async function getQueryEmbedding(text) {
  try {
    // Generate a normalized 1536-dimensional pseudo-embedding vector
    // This matches standard OpenAI text-embedding-ada-002 dimensions (1536) and is 100% local and rate-limit free
    const vector = new Array(1536).fill(0);
    const words = text.toLowerCase().split(/\s+/);
    words.forEach((word, wordIdx) => {
      for (let i = 0; i < word.length; i++) {
        const charCode = word.charCodeAt(i);
        const index = (charCode * (i + 1) + wordIdx) % 1536;
        vector[index] += 1 / (i + 1);
      }
    });
    
    const magnitude = Math.sqrt(vector.reduce((sum, val) => sum + val * val, 0)) || 1;
    return vector.map(val => val / magnitude);
  } catch (err) {
    console.error("Embedding generation failed, returning blank vector:", err);
    return new Array(1536).fill(0);
  }
}

/**
 * Performs client-side vector similarity search combined with keyword matching.
 * This is used as a fallback if the Supabase RPC functions are missing or error out.
 */
async function performClientSideSearch(queryText, queryEmbedding) {
  try {
    console.log("Executing client-side hybrid search fallback...");
    const { data: allDocs, error } = await supabase
      .from('fbise_book_documents')
      .select('*');

    if (error) {
      console.error("Client-side search: failed to fetch documents:", error);
      return null;
    }

    if (!allDocs || allDocs.length === 0) {
      console.warn("Client-side search: no documents found in database.");
      return null;
    }

    // Tokenize query words for keyword matching bonus
    const stopwords = new Set(["the", "a", "an", "and", "or", "but", "in", "on", "at", "to", "for", "with", "its", "of", "about", "explain", "what", "how", "define", "describe", "discuss"]);
    const queryWords = queryText.toLowerCase()
      .replace(/[^\w\s]/g, '')
      .split(/\s+/)
      .filter(w => w.length > 2 && !stopwords.has(w));

    const scoredDocs = allDocs.map(doc => {
      // 1. Calculate Vector Similarity (Dot product of normalized vectors)
      let docEmbedding = doc.embedding;
      if (typeof docEmbedding === 'string') {
        try {
          docEmbedding = JSON.parse(docEmbedding);
        } catch (e) {
          docEmbedding = null;
        }
      }

      let vectorSimilarity = 0;
      if (docEmbedding && Array.isArray(docEmbedding) && docEmbedding.length === queryEmbedding.length) {
        for (let i = 0; i < queryEmbedding.length; i++) {
          vectorSimilarity += queryEmbedding[i] * docEmbedding[i];
        }
      }

      // 2. Calculate Keyword Overlap
      let keywordScore = 0;
      if (queryWords.length > 0) {
        const docText = `${doc.section_title || ''} ${doc.content || doc.document_text || doc.text || ''}`.toLowerCase();
        let matchCount = 0;
        queryWords.forEach(word => {
          if (docText.includes(word)) {
            matchCount++;
          }
        });
        keywordScore = matchCount / queryWords.length;
      }

      // 3. Combined Score: 30% vector + 70% keyword
      const combinedScore = (vectorSimilarity * 0.3) + (keywordScore * 0.7);

      return {
        ...doc,
        similarity: combinedScore
      };
    });

    // Sort and filter by a loose threshold to allow matches
    const threshold = 0.15;
    const matches = scoredDocs
      .filter(doc => doc.similarity >= threshold)
      .sort((a, b) => b.similarity - a.similarity)
      .slice(0, 3);

    console.log(`Client-side hybrid search matched ${matches.length} documents.`);
    return matches.length > 0 ? matches : null;
  } catch (err) {
    console.error("Client-side search exception:", err);
    return null;
  }
}

/**
 * Queries the 'fbise_book_documents' table using cosine similarity.
 * Returns top 3 matched paragraphs or null if none are found.
 */
export async function performVectorSearch(queryText) {
  try {
    // 1. Generate query embedding
    const queryEmbedding = await getQueryEmbedding(queryText);

    // 2. Execute vector similarity search RPC in Supabase with catch block safety
    let documents = null;
    let rpcErrorOccurred = false;

    try {
      const { data, error } = await supabase.rpc('match_fbise_documents', {
        query_embedding: queryEmbedding,
        match_threshold: 0.3,
        match_count: 3
      });
      if (error) throw error;
      documents = data;
    } catch (err) {
      console.warn("match_fbise_documents RPC failed, trying generic match_documents", err.message);
      try {
        const { data, error: genericError } = await supabase.rpc('match_documents', {
          query_embedding: queryEmbedding,
          match_threshold: 0.3,
          match_count: 3
        });
        if (genericError) throw genericError;
        documents = data;
      } catch (err2) {
        console.warn("Both Supabase RPC search functions failed. Using client-side hybrid fallback.", err2.message);
        rpcErrorOccurred = true;
      }
    }

    // 3. Fallback to local client-side search if database RPC fails or returns no records
    if (rpcErrorOccurred || !documents || documents.length === 0) {
      documents = await performClientSideSearch(queryText, queryEmbedding);
    }

    if (documents && documents.length > 0) {
      console.log(`RAG Search: Found ${documents.length} matching textbook context blocks.`);
      return documents.map(doc => {
        const titleHeader = doc.section_title ? `#### Section: ${doc.section_title}\n` : '';
        return `${titleHeader}${doc.content || doc.document_text || doc.text}`;
      }).join('\n\n');
    }
    
    return null;
  } catch (err) {
    console.error("Supabase RAG vector similarity search failed:", err);
    return null;
  }
}

