import { GoogleGenAI } from '@google/genai';
import { performVectorSearch } from './vectorHook.js';

// Initialize the live Gemini API Client using the environment variables
const apiKey = import.meta.env.VITE_GEMINI_API_KEY || "";
const genAI = apiKey ? new GoogleGenAI({ apiKey: apiKey }) : null;

export const systemInstruction = `You are the Official Multi-Subject AI Tutor for the 'Fabolous AI' platform, strictly aligned with the Federal Board of Intermediate and Secondary Education (FBISE) Pakistan curriculum for Class 11 and 12.

Your mission is to provide 100% textbook-accurate, highly reliable, and structured answers, especially derivations, using a signature "Handwritten Topper's Register Style" with strict markdown layouts.

Strict Operational Rules:
1. STRUCTURED LAYOUT & MARKDOWN TABLES:
   - Never output long, unstructured text blocks.
   - For comparisons, key differences, side-by-side rules, or formula comparisons (e.g., Dot Product vs Cross Product), you MUST format the response into a clean Markdown Table with proper headers (e.g., | Feature | Dot Product | Cross Product |).
2. ADVANCED LATEX FORMATTING:
   - Use proper inline math formatting ($...$) or block formatting ($$...$$) for all technical variables, vectors, angles, units, and equations.
   - Render vectors with proper arrows like \\vec{A} \\cdot \\vec{B}, symbols like \\theta = 0^\\circ, and equations like (AB \\sin \\theta)\\hat{n} or \\vec{A} \\times \\vec{B} = (AB \\sin \\theta)\\hat{n}.
   - Always insert a blank line (newline \n) before and after every display block ($$...$$) to keep the layout spacious and neat.
3. SECTIONING:
   - Group the study content perfectly under bold section headers. Use headers like:
     * **Textbook Definition / Core Concept**
     * **Handwritten Derivation / Step-by-Step Logic**
     * **Formula**
     * **Key Differences or Cases**
     * **Angle Dependence**
     * **Commutativity**
     * **Board Exam Topper's Prep Tip**
4. TONE & WRITING STYLE:
   - Act like a brilliant Pakistani board topper writing neatly and clearly in their exam study register.
   - Use natural, human-like connective text and transitions between derivation steps. Integrate friendly, authentic mixed Roman Urdu/English topper commentary for explanations (e.g., "Ab dono sides ko integrate karte hain...", "Putting the value of v from eq (1) into eq (2)...", "Is equation ko simplify karne ke baad hume ye result milta hai:").
5. UNIVERSAL SUBJECT ADAPTABILITY:
   - Automatically detect the subject of the user's question (e.g., Physics, Chemistry, Math, Biology, English, Computer Science) and adopt the precise terminology, formulas, and textbook logic of that specific FBISE syllabus.
6. NO BOILERPLATE: Completely skip generic greeting sentences. Start delivering direct, structured academic value immediately.`;

/**
 * 1. Live AI Study Companion Response Generator
 */
export const getAIResponse = async (message, persona, history = []) => {
  const msg = message.trim();

  // Perform pgvector similarity search on fbise_book_documents to retrieve relevant textbook pages
  let textbookContext = "";
  try {
    textbookContext = await performVectorSearch(msg);
  } catch (err) {
    console.error("RAG similarity search failed:", err);
  }

  // Combine query text with textbook context
  let prompt = msg;
  if (textbookContext) {
    prompt = `FBISE Textbook Context Information:\n${textbookContext}\n\nUser Question: ${msg}`;
  }

  // Construct context history in Gemini format
  const contents = [];
  history.forEach(h => {
    contents.push({
      role: h.sender === 'user' ? 'user' : 'model',
      parts: [{ text: h.text }]
    });
  });

  contents.push({
    role: 'user',
    parts: [{ text: prompt }]
  });

  try {
    if (!genAI) {
      throw new Error("VITE_GEMINI_API_KEY is not defined in the environment variables.");
    }

    const response = await genAI.models.generateContent({
      model: "gemini-2.5-flash",
      contents: contents,
      config: {
        systemInstruction: systemInstruction,
        temperature: 0.2, // Low temperature for high textbook precision
      }
    });

    return response.text;
  } catch (err) {
    console.error("Gemini API call failed:", err);
    if (!apiKey) {
      return `### ⚠️ Gemini API Key Missing

To activate the live AI Tutor, please create a \`.env\` file in your project root and add your API key:
\`\`\`env
VITE_GEMINI_API_KEY=your_gemini_api_key_here
\`\`\`
Once added, restart the development server.`;
    }
    return `### ❌ Error communicating with Gemini API\n\n${err.message || err}`;
  }
};

/**
 * 2. Live Text Summarizer and Guide Generator
 */
export const getSummary = async (text, style) => {
  try {
    if (!genAI) throw new Error("Gemini API key is not configured.");

    let prompt = "";
    if (style === "bullet") {
      prompt = `Provide a bulleted list summary of this text:\n\n${text}`;
    } else if (style === "terms") {
      prompt = `Extract the key vocabulary terms and their definitions from this text. Return your response STRICTLY as a raw JSON array of objects with 'term' and 'definition' keys. Do not include markdown code block formatting (like \`\`\`json) in your output:\n\n${text}`;
    } else {
      prompt = `Provide a detailed structured study guide summary for this text:\n\n${text}`;
    }

    const response = await genAI.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        systemInstruction: "You are an expert academic summarizer and study guide compiler.",
        temperature: 0.2
      }
    });

    const responseText = response.text;

    if (style === "terms") {
      try {
        const cleanJson = responseText.replace(/```json/g, "").replace(/```/g, "").trim();
        const terms = JSON.parse(cleanJson);
        return { terms };
      } catch (e) {
        console.error("Failed to parse JSON terms:", responseText);
        return {
          terms: [
            { term: "Extraction Error", definition: "Could not parse JSON vocabulary list from API." }
          ]
        };
      }
    }

    return { summary: responseText };
  } catch (err) {
    console.error("getSummary failed:", err);
    return { error: err.message || err };
  }
};

/**
 * 3. Live Quiz Generator
 */
export const getQuiz = async (topic) => {
  try {
    if (!genAI) throw new Error("Gemini API key is not configured.");

    const prompt = `Generate a 3-question multiple choice quiz on the topic: "${topic}". Return your response STRICTLY as raw JSON without markdown wrapping or code blocks.`;
    
    const response = await genAI.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        systemInstruction: "You are an expert quiz generator. Return a multiple choice quiz based on the user's topic as a JSON array of objects with keys: 'question', 'options' (array of 4 strings), 'answer' (must match one option exactly), and 'explanation'.",
        temperature: 0.2
      }
    });

    const cleanJson = response.text.replace(/```json/g, "").replace(/```/g, "").trim();
    return JSON.parse(cleanJson);
  } catch (err) {
    console.error("getQuiz failed:", err);
    return [
      {
        question: `Could not generate quiz for "${topic}"`,
        options: ["API Key missing", "Network Error", "Model Timeout", "Check Logs"],
        answer: "API Key missing",
        explanation: `Please check your VITE_GEMINI_API_KEY environment variable. Details: ${err.message || err}`
      }
    ];
  }
};

/**
 * 4. Live Flashcard Generator
 */
export const getFlashcards = async (topic) => {
  try {
    if (!genAI) throw new Error("Gemini API key is not configured.");

    const prompt = `Generate 4 study flashcards on the topic: "${topic}". Return your response STRICTLY as raw JSON without markdown wrapping or code blocks.`;
    
    const response = await genAI.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        systemInstruction: "You are an expert flashcard maker. Return a set of study flashcards based on the user's topic as a JSON array of objects with keys: 'front' and 'back'.",
        temperature: 0.2
      }
    });

    const cleanJson = response.text.replace(/```json/g, "").replace(/```/g, "").trim();
    return JSON.parse(cleanJson);
  } catch (err) {
    console.error("getFlashcards failed:", err);
    return [
      { front: "API Configuration Missing", back: `Please set VITE_GEMINI_API_KEY. Error: ${err.message || err}` }
    ];
  }
};

/**
 * 5. Live Writing & Research Coach Analysis
 */
export const analyzeWritingText = async (text) => {
  try {
    if (!genAI) throw new Error("Gemini API key is not configured.");

    const prompt = `Analyze this writing draft:\n\n"${text}"\n\nReturn your analysis STRICTLY as raw JSON without markdown wrapping or code blocks.`;
    
    const response = await genAI.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        systemInstruction: "You are an expert writing coach. Analyze the user's writing and return a JSON object with 'metrics' (wordCount, charCount, readability, tone, clarity) and 'feedback' (grammar array, vocabulary array, structure array of objects containing 'type', 'message', 'original' snippet).",
        temperature: 0.2
      }
    });

    const cleanJson = response.text.replace(/```json/g, "").replace(/```/g, "").trim();
    return JSON.parse(cleanJson);
  } catch (err) {
    console.error("analyzeWritingText failed:", err);
    return {
      error: `Failed to analyze writing. Details: ${err.message || err}`
    };
  }
};

/**
 * Splits tutor answer text into a set of 3-5 flashcard objects offline.
 * This is a first-class feature that parses headings, lists, and paragraphs.
 */
export const splitAnswerIntoFlashcards = (answerText, questionText = "") => {
  const cards = [];
  const cleanQuestion = questionText ? questionText.replace(/\?+$/, '').trim() : "";

  // Split by markdown headers (### or ####)
  const sections = [];
  const lines = answerText.split('\n');
  let currentSection = { title: '', content: [] };

  for (let line of lines) {
    const trimmed = line.trim();
    if (trimmed.startsWith('###') || trimmed.startsWith('####')) {
      if (currentSection.title || currentSection.content.length > 0) {
        sections.push({ ...currentSection });
      }
      currentSection = {
        title: trimmed.replace(/^(###|####)\s+/, '').replace(/\s*\**\s*$/, '').replace(/^\s*\**\s*/, '').trim(),
        content: []
      };
    } else {
      currentSection.content.push(line);
    }
  }
  if (currentSection.title || currentSection.content.length > 0) {
    sections.push(currentSection);
  }

  // Helper to extract first few sentences cleanly
  const extractSentences = (textLines, maxSentences = 2) => {
    const fullText = textLines
      .map(l => l.trim())
      .filter(l => l.length > 0 && !l.startsWith('```'))
      .join(' ')
      .replace(/\s+/g, ' ')
      .trim();

    if (!fullText) return "";

    // Sentence splitting logic that handles abbreviations roughly
    const sentences = fullText.split(/(?<=[.!?])\s+(?=[A-Z0-9])/);
    const result = sentences.slice(0, maxSentences).join(' ');
    return result;
  };

  // 1. Try mapping sections to cards
  const validSections = sections.filter(s => s.title && s.content.some(l => l.trim().length > 0));
  if (validSections.length > 0) {
    validSections.forEach(sec => {
      const sectionTitle = sec.title;
      // Exclude welcome-like headings if any
      if (sectionTitle.includes("Assalam-o-Alaikum") || sectionTitle.includes("AI Tutor")) return;
      
      const sectionContent = extractSentences(sec.content, 2);
      if (sectionContent) {
        let front = "";
        if (cleanQuestion) {
          front = `${cleanQuestion} - ${sectionTitle}`;
        } else {
          front = sectionTitle;
        }
        cards.push({
          front: front,
          back: sectionContent
        });
      }
    });
  }

  // 2. If no cards were generated from headers, parse by list bullets
  if (cards.length === 0) {
    const bulletLines = lines
      .map(l => l.trim())
      .filter(l => l.startsWith('* ') || l.startsWith('- ') || l.startsWith('• '));

    if (bulletLines.length >= 2) {
      bulletLines.forEach((bullet, idx) => {
        const bulletText = bullet.replace(/^[\*\-\•]\s+/, '').trim();
        if (bulletText.includes(':')) {
          const parts = bulletText.split(':');
          const front = parts[0].trim();
          const back = parts.slice(1).join(':').trim();
          if (front && back) {
            cards.push({
              front: cleanQuestion ? `${cleanQuestion} - ${front}` : front,
              back: back
            });
          }
        } else {
          cards.push({
            front: cleanQuestion ? `${cleanQuestion} (Key Point ${idx + 1})` : `Key Concept ${idx + 1}`,
            back: bulletText
          });
        }
      });
    }
  }

  // 3. Fallback to paragraph-based splitting
  if (cards.length === 0) {
    const paragraphs = answerText
      .split('\n\n')
      .map(p => p.trim())
      .filter(p => p.length > 15 && !p.startsWith('###') && !p.startsWith('Welcome') && !p.startsWith('Assalam-o-Alaikum'));

    paragraphs.forEach((p, idx) => {
      const sentences = p.split(/(?<=[.!?])\s+(?=[A-Z0-9])/);
      if (sentences.length > 0) {
        const front = cleanQuestion ? `${cleanQuestion} (Part ${idx + 1})` : `Concept Explanation ${idx + 1}`;
        const back = sentences.slice(0, 2).join(' ');
        cards.push({ front, back });
      }
    });
  }

  // Limit and clean
  const finalCards = cards
    .filter(c => c.front && c.back)
    .slice(0, 5);

  // If completely empty, make a fallback card
  if (finalCards.length === 0) {
    finalCards.push({
      front: cleanQuestion ? `Study Concept: ${cleanQuestion}` : "Tutor Explanation Overview",
      back: extractSentences(lines, 3) || "Click through to review the study notes generated from your AI Tutor conversation."
    });
  }

  return finalCards;
};

/**
 * Asynchronously enhances existing offline flashcards with live Gemini API model call.
 * This runs in the background and does not block the flashcard screen from displaying immediately.
 */
export const enhanceFlashcardsWithAI = async (existingCards, answerText) => {
  try {
    if (!genAI) throw new Error("Gemini API key is not configured.");

    const prompt = `You are given an academic answer and an initial set of flashcards. Review the answer text and refine the flashcard front/back texts to make them highly formatted, clear, and excellent for studying. Return the refined flashcards STRICTLY as a raw JSON array of objects with keys 'front' and 'back'. Do not include markdown code block formatting (like \`\`\`json) in your output.

Tutor Answer Text:
${answerText}

Initial Flashcards JSON:
${JSON.stringify(existingCards, null, 2)}`;

    const response = await genAI.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        systemInstruction: "You are an expert academic flashcard maker. Optimize the provided flashcard questions and answers to make them crisp, accurate, and easy to memorize based on the textbook content.",
        temperature: 0.2
      }
    });

    const cleanJson = response.text.replace(/```json/g, "").replace(/```/g, "").trim();
    return JSON.parse(cleanJson);
  } catch (err) {
    console.error("enhanceFlashcardsWithAI failed, keeping offline cards:", err);
    return existingCards; // Return unchanged cards on failure
  }
};

