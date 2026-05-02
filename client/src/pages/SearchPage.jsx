import { useState, useEffect, useCallback } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { schoolsAPI } from '../api';
import AISearchBar from '../components/AI/AISearchBar';
import jsPDF from 'jspdf';
import Papa from 'papaparse';

export default function SearchPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [schools, setSchools] = useState([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [states, setStates] = useState([]);
  const [districts, setDistricts] = useState([]);
  const [blocks, setBlocks] = useState([]);
  const [filters, setFilters] = useState({
    state: searchParams.get('state') || '',
    district: searchParams.get('district') || '',
    block: '',
  });
  const [page, setPage] = useState(1);
  const [meta, setMeta] = useState({ total: 0, pages: 0 });

  // Load states on mount
  useEffect(() => {
    schoolsAPI.getStates().then(res => setStates(res.data.data)).catch(() => {});
  }, []);

  // Load districts when state changes
  useEffect(() => {
    if (filters.state) {
      schoolsAPI.getDistricts(filters.state).then(res => setDistricts(res.data.data)).catch(() => {});
    } else {
      setDistricts([]);
    }
  }, [filters.state]);

  // Load blocks when district changes
  useEffect(() => {
    if (filters.state && filters.district) {
      schoolsAPI.getBlocks(filters.state, filters.district).then(res => setBlocks(res.data.data)).catch(() => {});
    } else {
      setBlocks([]);
    }
  }, [filters.district]);

  // Fetch schools
  const fetchSchools = useCallback(async () => {
    setLoading(true);
    try {
      let res;
      if (query.trim().length >= 2) {
        res = await schoolsAPI.search({ q: query, page, limit: 12 });
      } else {
        const params = { page, limit: 12 };
        if (filters.state) params.state = filters.state;
        if (filters.district) params.district = filters.district;
        if (filters.block) params.block = filters.block;
        res = await schoolsAPI.getAll(params);
      }
      setSchools(res.data.data);
      setMeta({ total: res.data.total, pages: res.data.pages });
    } catch (err) {
      console.error('Error fetching schools:', err);
    }
    setLoading(false);
  }, [query, filters.state, filters.district, filters.block, page]);

  useEffect(() => {
    fetchSchools();
  }, [fetchSchools]);

  // Reset page when filters change
  useEffect(() => { setPage(1); }, [query, filters.state, filters.district, filters.block]);

  const handleSearch = (e) => {
    e.preventDefault();
    fetchSchools();
  };

  const exportCSV = () => {
    if (schools.length === 0) return;
    const csvData = schools.map(s => ({
      'UDISE Code': s.udiseCode,
      'School Name': s.name,
      'State': s.geo?.state,
      'District': s.geo?.district,
      'Block': s.geo?.block,
      'Category': s.category,
      'Management': s.management,
      'Area Type': s.locationType,
      'Total Students': s.totalStudents,
      'Total Teachers': s.totalTeachers
    }));
    const csv = Papa.unparse(csvData);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `india_schools_export_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const exportPDF = () => {
    if (schools.length === 0) return;
    const doc = new jsPDF();
    doc.setFontSize(16);
    doc.text('India Schools Directory - Search Export', 14, 20);
    
    doc.setFontSize(10);
    let y = 30;
    schools.forEach((s, i) => {
      if (y > 270) {
        doc.addPage();
        y = 20;
      }
      doc.text(`${i + 1}. ${s.name} (${s.udiseCode || 'N/A'})`, 14, y);
      doc.setTextColor(100);
      doc.text(`Location: ${s.geo?.district || 'N/A'}, ${s.geo?.state || 'N/A'}`, 20, y + 5);
      doc.text(`Type: ${s.management || 'N/A'} | Category: ${s.category || 'N/A'}`, 20, y + 10);
      doc.setTextColor(0);
      y += 20;
    });
    
    doc.save(`india_schools_export_${new Date().toISOString().split('T')[0]}.pdf`);
  };

  return (
    <div className="page">
      <div className="container">
        <div className="page-header slide-up" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 'var(--space-md)' }}>
          <div>
            <h1 className="page-title">{t('search.title')}</h1>
            <p className="page-subtitle">{t('search.subtitle', { count: meta.total })}</p>
          </div>
          {schools.length > 0 && (
            <div style={{ display: 'flex', gap: '8px' }}>
              <button onClick={exportCSV} className="btn btn-secondary btn-sm" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                📊 Export CSV
              </button>
              <button onClick={exportPDF} className="btn btn-secondary btn-sm" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                📄 Export PDF
              </button>
            </div>
          )}
        </div>

        {/* AI Search Bar */}
        <AISearchBar onFiltersApplied={(aiFilters) => {
          if (!aiFilters) {
            // Clear — reset to defaults
            setFilters({ state: '', district: '', block: '' });
            setQuery('');
            return;
          }
          // Apply AI-parsed filters
          setQuery('');
          setFilters({
            state: aiFilters.state || '',
            district: aiFilters.district || '',
            block: '',
          });
        }} />

        {/* OR divider */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-md)', margin: 'var(--space-md) 0' }}>
          <div style={{ flex: 1, height: '1px', background: 'var(--border-color)' }} />
          <span style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', fontWeight: 600 }}>OR search manually</span>
          <div style={{ flex: 1, height: '1px', background: 'var(--border-color)' }} />
        </div>

        {/* Search Bar */}
        <form onSubmit={handleSearch}>
          <div className="search-box" style={{ marginBottom: 'var(--space-lg)' }}>
            <span className="search-icon">🔍</span>
            <input
              type="text"
              className="form-input"
              placeholder={t('search.placeholder')}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              id="search-input"
            />
          </div>
        </form>

        {/* Filters */}
        <div className="filters-bar fade-in">
          <div className="form-group">
            <label className="form-label">{t('search.state')}</label>
            <select
              className="form-select"
              value={filters.state}
              onChange={(e) => setFilters(f => ({ ...f, state: e.target.value, district: '', block: '' }))}
              id="filter-state"
            >
              <option value="">{t('search.allStates')}</option>
              {states.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">{t('search.district')}</label>
            <select
              className="form-select"
              value={filters.district}
              onChange={(e) => setFilters(f => ({ ...f, district: e.target.value, block: '' }))}
              disabled={!filters.state}
              id="filter-district"
            >
              <option value="">{t('search.allDistricts')}</option>
              {districts.map(d => <option key={d} value={d}>{d}</option>)}
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">{t('search.block')}</label>
            <select
              className="form-select"
              value={filters.block}
              onChange={(e) => setFilters(f => ({ ...f, block: e.target.value }))}
              disabled={!filters.district}
              id="filter-block"
            >
              <option value="">{t('search.allBlocks')}</option>
              {blocks.map(b => <option key={b} value={b}>{b}</option>)}
            </select>
          </div>
        </div>

        {/* Results */}
        {loading ? (
          <div className="loading-container">
            <div className="spinner" />
            <span>{t('common.loading')}</span>
          </div>
        ) : schools.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">🏫</div>
            <p>{t('search.noResults')}</p>
          </div>
        ) : (
          <>
            <p style={{ color: 'var(--text-secondary)', marginBottom: 'var(--space-lg)', fontSize: '0.875rem' }}>
              {t('search.showing', { from: (page - 1) * 12 + 1, to: Math.min(page * 12, meta.total), total: meta.total })}
            </p>

            <div className="grid-schools">
              {schools.map(school => (
                <div
                  key={school._id}
                  className="card school-card slide-up"
                  onClick={() => navigate(`/school/${school._id}`)}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 'var(--space-sm)' }}>
                    <h3 className="school-name">{school.name}</h3>
                    <span className="badge badge-primary">{school.category?.split(' ')[0]}</span>
                  </div>
                  <div className="school-location">
                    📍 {school.geo?.district}, {school.geo?.state}
                  </div>
                  <div className="school-meta">
                    {school.locationType && (
                      <span className="meta-item">📍 {school.locationType}</span>
                    )}
                    {school.schoolType && (
                      <span className="meta-item">👥 {school.schoolType}</span>
                    )}
                    {(school.totalStudents > 0 || school.totalTeachers > 0) && (
                      <>
                        {school.totalStudents > 0 && <span className="meta-item">🎓 {school.totalStudents}</span>}
                        {school.totalTeachers > 0 && <span className="meta-item">👨‍🏫 {school.totalTeachers}</span>}
                      </>
                    )}
                  </div>
                  {school.management && (
                    <div style={{ marginTop: 'var(--space-sm)' }}>
                      <span className="badge badge-green">{school.management}</span>
                    </div>
                  )}
                </div>
              ))}
            </div>

            {/* Pagination */}
            {meta.pages > 1 && (
              <div className="pagination">
                <button className="btn btn-secondary btn-sm" onClick={() => setPage(p => p - 1)} disabled={page === 1}>
                  {t('common.previous')}
                </button>
                <span className="page-info">{t('common.page')} {page} / {meta.pages}</span>
                <button className="btn btn-secondary btn-sm" onClick={() => setPage(p => p + 1)} disabled={page === meta.pages}>
                  {t('common.next')}
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
