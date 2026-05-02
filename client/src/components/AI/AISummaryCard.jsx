import { useState } from 'react';
import { aiAPI } from '../../api';

export default function AISummaryCard({ schoolData }) {
  const [summary, setSummary] = useState(null);
  const [translatedSummary, setTranslatedSummary] = useState(null);
  const [loading, setLoading] = useState(false);
  const [translating, setTranslating] = useState(false);
  const [error, setError] = useState(null);
  const [language, setLanguage] = useState('English');

  const languages = ['Hindi', 'Bengali', 'Telugu', 'Marathi', 'Tamil', 'Urdu', 'Gujarati', 'Kannada', 'Odia', 'Malayalam'];

  const generateSummary = async () => {
    if (loading) return;
    setLoading(true);
    setError(null);
    setLanguage('English');
    setTranslatedSummary(null);

    try {
      const res = await aiAPI.summary(schoolData);
      setSummary(res.data.data.summary);
    } catch (err) {
      setError('AI summary unavailable. Check your API key.');
    }
    setLoading(false);
  };

  const handleTranslate = async (targetLang) => {
    setLanguage(targetLang);
    if (targetLang === 'English') {
      setTranslatedSummary(null);
      return;
    }
    
    setTranslating(true);
    try {
      const res = await aiAPI.translate(summary, targetLang);
      setTranslatedSummary(res.data.data.translation);
    } catch (err) {
      setError('Translation failed. Please try again.');
    }
    setTranslating(false);
  };

  return (
    <div className="card ai-summary-card" style={{ padding: 'var(--space-lg)', marginTop: 'var(--space-lg)' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 'var(--space-md)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{ fontSize: '1.3rem' }}>✨</span>
          <h3 style={{ fontFamily: 'var(--font-heading)', fontSize: '1rem', fontWeight: 700, margin: 0 }}>
            AI Summary
          </h3>
        </div>
        
        {summary && (
          <select 
            className="form-select" 
            style={{ width: 'auto', padding: '4px 28px 4px 12px', fontSize: '0.8rem', height: '30px' }}
            value={language}
            onChange={(e) => handleTranslate(e.target.value)}
            disabled={translating}
          >
            <option value="English">English</option>
            {languages.map(lang => (
              <option key={lang} value={lang}>{lang}</option>
            ))}
          </select>
        )}
      </div>

      {summary ? (
        <div style={{ position: 'relative' }}>
          {translating ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 0' }}>
               <span className="spinner" style={{ width: '16px', height: '16px', borderWidth: '2px', borderColor: 'var(--primary) transparent transparent transparent' }} />
               <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Translating to {language}...</span>
            </div>
          ) : (
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: 1.7, margin: 0 }}>
              {translatedSummary || summary}
            </p>
          )}
        </div>
      ) : error ? (
        <p style={{ color: '#EF4444', fontSize: '0.85rem', margin: 0 }}>{error}</p>
      ) : (
        <button
          className="btn btn-secondary btn-sm"
          onClick={generateSummary}
          disabled={loading}
          style={{ width: '100%' }}
        >
          {loading ? (
            <span style={{ display: 'flex', alignItems: 'center', gap: '8px', justifyContent: 'center' }}>
              <span className="spinner" style={{ width: '16px', height: '16px', borderWidth: '2px' }} />
              Generating...
            </span>
          ) : (
            '🤖 Generate AI Summary'
          )}
        </button>
      )}
    </div>
  );
}
