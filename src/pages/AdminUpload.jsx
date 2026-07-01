import React, { useState } from 'react';
import { supabase } from '../supabaseClient';
import { getQueryEmbedding } from '../vectorHook';

export default function AdminUpload() {
  const [subject, setSubject] = useState('physics');
  const [chapterNumber, setChapterNumber] = useState('');
  const [sectionTitle, setSectionTitle] = useState('');
  const [rawText, setRawText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [status, setStatus] = useState({ type: '', message: '' });

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!chapterNumber || !sectionTitle || !rawText.trim()) {
      setStatus({ type: 'error', message: 'Please fill in all textbook fields before uploading.' });
      return;
    }

    setIsLoading(true);
    setStatus({ type: '', message: '' });

    try {
      // 1. Format the full textbook content (including section context)
      const fullContent = `Section: ${sectionTitle}\n\n${rawText.trim()}`;

      // 2. Generate the 1536-dimensional vector embedding
      const embedding = await getQueryEmbedding(fullContent);

      // 3. Insert the textbook document row into 'fbise_book_documents'
      const { data, error } = await supabase.from('fbise_book_documents').insert({
        subject,
        chapter_number: parseInt(chapterNumber, 10) || 0,
        section_title: sectionTitle,
        content: fullContent,
        embedding
      }).select();

      if (error) throw error;

      setStatus({ type: 'success', message: `Textbook segment uploaded successfully to Vector DB! ID: ${data?.[0]?.id || 'Success'}` });
      
      // Clear text inputs upon success
      setSectionTitle('');
      setRawText('');
    } catch (err) {
      console.error("Vector upload failed:", err);
      setStatus({ type: 'error', message: `Upload failed: ${err.message || 'Check RLS permissions or database connection.'}` });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="admin-upload-view animated-view">
      <div className="admin-container glass-card">
        <div className="admin-header">
          <h2>📐 FBISE Textbook Vector DB Uploader</h2>
          <p>Index Class 11 & 12 textbook context paragraphs into Supabase pgvector table for RAG similarity searches.</p>
        </div>

        {status.message && (
          <div className={`status-banner ${status.type}`}>
            {status.type === 'success' ? '✅' : '❌'} {status.message}
          </div>
        )}

        <form onSubmit={handleUpload} className="upload-form">
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="subject">Subject</label>
              <select
                id="subject"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
              >
                <option value="physics">Physics</option>
                <option value="chemistry">Chemistry</option>
                <option value="mathematics">Mathematics</option>
                <option value="computerscience">Computer Science</option>
                <option value="english">English</option>
                <option value="urdu">Urdu</option>
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="chapterNumber">Chapter Number</label>
              <input
                id="chapterNumber"
                type="number"
                min="1"
                placeholder="e.g. 1"
                value={chapterNumber}
                onChange={(e) => setChapterNumber(e.target.value)}
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="sectionTitle">Section Title</label>
            <input
              id="sectionTitle"
              type="text"
              placeholder="e.g. Bernoulli's Theorem"
              value={sectionTitle}
              onChange={(e) => setSectionTitle(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label htmlFor="rawText">Textbook Paragraph / Raw Content</label>
            <textarea
              id="rawText"
              rows="8"
              placeholder="Paste the raw text of the paragraphs here. The vector search engine matches these words semantically..."
              value={rawText}
              onChange={(e) => setRawText(e.target.value)}
            ></textarea>
          </div>

          <button type="submit" className="btn-primary upload-btn" disabled={isLoading}>
            {isLoading ? (
              <>
                <div className="btn-spinner"></div>
                Uploading to Supabase Vector DB...
              </>
            ) : (
              'Upload to Vector DB'
            )}
          </button>
        </form>
      </div>

      <style dangerouslySetInnerHTML={{ __html: `
        .admin-upload-view {
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 40px 20px;
          min-height: calc(100vh - 120px);
        }

        .admin-container {
          width: 100%;
          max-width: 680px;
          padding: 32px 40px;
          background: rgba(30, 41, 59, 0.4);
          backdrop-filter: blur(16px);
          border: 1px solid rgba(255, 255, 255, 0.05);
          border-radius: 16px;
        }

        .admin-header {
          margin-bottom: 24px;
        }

        .admin-header h2 {
          font-size: 1.5rem;
          font-weight: 800;
          background: linear-gradient(to right, #a5b4fc, #c084fc);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          margin-bottom: 8px;
        }

        .admin-header p {
          font-size: 0.88rem;
          color: var(--text-secondary);
          line-height: 1.5;
        }

        .status-banner {
          padding: 12px 16px;
          border-radius: 8px;
          font-size: 0.85rem;
          font-weight: 500;
          margin-bottom: 20px;
          line-height: 1.4;
        }

        .status-banner.success {
          background: rgba(16, 185, 129, 0.1);
          border: 1px solid rgba(16, 185, 129, 0.2);
          color: #34d399;
        }

        .status-banner.error {
          background: rgba(239, 68, 68, 0.1);
          border: 1px solid rgba(239, 68, 68, 0.2);
          color: #f87171;
        }

        .upload-form {
          display: flex;
          flex-direction: column;
          gap: 20px;
        }

        .form-row {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 20px;
        }

        @media (max-width: 580px) {
          .form-row {
            grid-template-columns: 1fr;
          }
        }

        .form-group {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        .form-group label {
          font-size: 0.85rem;
          font-weight: 600;
          color: var(--text-primary);
        }

        .form-group input,
        .form-group select,
        .form-group textarea {
          background: rgba(0, 0, 0, 0.2);
          border: 1px solid var(--border-color);
          border-radius: 8px;
          padding: 12px 16px;
          color: var(--text-primary);
          font-size: 0.9rem;
          transition: all 0.2s ease;
        }

        .form-group input:focus,
        .form-group select:focus,
        .form-group textarea:focus {
          border-color: var(--primary);
          box-shadow: 0 0 0 2px rgba(99, 102, 241, 0.15);
          outline: none;
        }

        .form-group textarea {
          resize: vertical;
          font-family: inherit;
          line-height: 1.5;
        }

        .upload-btn {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 10px;
          padding: 14px;
          font-size: 0.95rem;
          font-weight: 700;
          border-radius: 8px;
          cursor: pointer;
          width: 100%;
          margin-top: 10px;
        }

        .btn-spinner {
          width: 18px;
          height: 18px;
          border: 2px solid rgba(255, 255, 255, 0.3);
          border-top-color: white;
          border-radius: 50%;
          animation: spin 0.8s linear infinite;
        }

        @keyframes spin {
          to { transform: rotate(360deg); }
        }
      `}} />
    </div>
  );
}
