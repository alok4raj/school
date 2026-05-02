import { useState } from 'react';
import { aiAPI } from '../../api';

export default function AISearchBar({ onFiltersApplied }) {
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [interpretation, setInterpretation] = useState(null);
  const [error, setError] = useState(null);

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!query.trim() || loading) return;

    setLoading(true);
    setError(null);
    setInterpretation(null);

    try {
      const res = await aiAPI.search(query);
      const { filters, interpretation: interp } = res.data.data;
      setInterpretation(interp);
      onFiltersApplied(filters);
    } catch (err) {
      const msg = err.response?.data?.message || 'AI search failed. Try rephrasing.';
      setError(msg);
    }
    setLoading(false);
  };

  return (
    <div className="ai-search-container">
      <form onSubmit={handleSearch} className="ai-search-form">
        <div className="ai-search-box">
          <span className="ai-search-icon">✨</span>
          <input
            type="text"
            className="form-input"
            placeholder='Try: "government schools in rural Bihar" or "co-ed secondary school in Pune"'
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            disabled={loading}
          />
          <button
            type="submit"
            className="ai-search-btn"
            disabled={!query.trim() || loading}
          >
            {loading ? (
              <span className="spinner" style={{ width: '18px', height: '18px', borderWidth: '2px' }} />
            ) : (
              '🔍'
            )}
          </button>
        </div>
      </form>

      {interpretation && (
        <div className="ai-search-interpretation fade-in">
          <span style={{ fontSize: '0.8rem' }}>🤖</span>
          <span>{interpretation}</span>
          <button
            onClick={() => { setInterpretation(null); onFiltersApplied(null); }}
            style={{ background: 'none', border: 'none', color: 'var(--primary)', cursor: 'pointer', fontSize: '0.8rem', marginLeft: 'auto' }}
          >
            ✕ Clear
          </button>
        </div>
      )}

      {error && (
        <div className="ai-search-interpretation fade-in" style={{ borderColor: 'rgba(239,68,68,0.3)', background: 'rgba(239,68,68,0.05)' }}>
          <span>⚠️ {error}</span>
        </div>
      )}
    </div>
  );
}
