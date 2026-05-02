import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { schoolsAPI } from '../api';
import SchoolMap from '../components/Map/SchoolMap';

export default function MapPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [stateData, setStateData] = useState([]);
  const [selectedState, setSelectedState] = useState(null);
  const [districts, setDistricts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    schoolsAPI.getAnalytics()
      .then(res => {
        setStateData(res.data.data.byState || []);
      })
      .catch(err => console.error('Error loading state data:', err))
      .finally(() => setLoading(false));
  }, []);

  const handleStateClick = async (stateName) => {
    setSelectedState(stateName);
    try {
      const res = await schoolsAPI.getDistricts(stateName);
      setDistricts(res.data.data || []);
    } catch (err) {
      console.error('Error loading districts:', err);
    }
  };

  const maxCount = stateData.length > 0 ? stateData[0].count : 1;

  return (
    <div className="page">
      <div className="container">
        <div className="page-header slide-up">
          <h1 className="page-title">{t('map.title')}</h1>
          <p className="page-subtitle">
            Explore schools interactively on the map or by state
          </p>
        </div>

        <div className="slide-up" style={{ marginBottom: 'var(--space-2xl)' }}>
          <SchoolMap selectedState={selectedState} />
        </div>

        {loading ? (
          <div className="loading-container">
            <div className="spinner" />
            <span>{t('common.loading')}</span>
          </div>
        ) : (
          <div className="grid-2" style={{ alignItems: 'start', gap: 'var(--space-xl)' }}>
            {/* State List */}
            <div>
              <h2 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.2rem', marginBottom: 'var(--space-lg)', color: 'var(--text-primary)' }}>
                States & Union Territories ({stateData.length})
              </h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-sm)' }}>
                {stateData.map((s, i) => {
                  const percentage = (s.count / maxCount) * 100;
                  const isSelected = selectedState === s._id;
                  return (
                    <div
                      key={s._id}
                      className="card"
                      onClick={() => handleStateClick(s._id)}
                      style={{
                        padding: '12px 16px',
                        cursor: 'pointer',
                        borderColor: isSelected ? 'var(--primary)' : undefined,
                        background: isSelected ? 'rgba(255, 107, 53, 0.08)' : undefined,
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                        <span style={{ fontWeight: 600, fontSize: '0.9rem' }}>
                          {i + 1}. {s._id}
                        </span>
                        <span style={{ fontFamily: 'var(--font-heading)', fontWeight: 700, color: 'var(--primary)' }}>
                          {s.count.toLocaleString()}
                        </span>
                      </div>
                      <div style={{
                        height: '4px',
                        background: 'var(--bg-card)',
                        borderRadius: '2px',
                        overflow: 'hidden',
                      }}>
                        <div style={{
                          height: '100%',
                          width: `${percentage}%`,
                          background: 'var(--accent-gradient)',
                          borderRadius: '2px',
                          transition: 'width 0.5s ease',
                        }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* State Details Panel */}
            <div style={{ position: 'sticky', top: '80px' }}>
              {selectedState ? (
                <div className="card slide-up" style={{ padding: 'var(--space-xl)' }}>
                  <h2 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.5rem', fontWeight: 800, marginBottom: 'var(--space-xs)' }}>
                    {selectedState}
                  </h2>
                  <p style={{ color: 'var(--text-secondary)', marginBottom: 'var(--space-lg)' }}>
                    {stateData.find(s => s._id === selectedState)?.count.toLocaleString()} schools
                  </p>

                  <h3 style={{ fontFamily: 'var(--font-heading)', fontSize: '1rem', fontWeight: 600, marginBottom: 'var(--space-md)', color: 'var(--text-secondary)' }}>
                    Districts ({districts.length})
                  </h3>

                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-sm)' }}>
                    {districts.map(d => (
                      <button
                        key={d}
                        className="btn btn-secondary btn-sm"
                        onClick={() => navigate(`/?state=${encodeURIComponent(selectedState)}&district=${encodeURIComponent(d)}`)}
                        style={{ fontSize: '0.8rem' }}
                      >
                        {d}
                      </button>
                    ))}
                  </div>

                  <button
                    className="btn btn-primary"
                    style={{ marginTop: 'var(--space-xl)', width: '100%' }}
                    onClick={() => navigate(`/?state=${encodeURIComponent(selectedState)}`)}
                  >
                    View All Schools in {selectedState} →
                  </button>
                </div>
              ) : (
                <div className="card" style={{ padding: 'var(--space-3xl)', textAlign: 'center' }}>
                  <div style={{ fontSize: '3rem', marginBottom: 'var(--space-md)', opacity: 0.3 }}>🗺️</div>
                  <p style={{ color: 'var(--text-secondary)' }}>
                    Click on a state to see its districts and explore schools
                  </p>
                </div>
              )}

              {/* Quick Stats */}
              <div className="card" style={{ marginTop: 'var(--space-lg)', padding: 'var(--space-lg)' }}>
                <h3 style={{ fontFamily: 'var(--font-heading)', fontSize: '1rem', fontWeight: 600, marginBottom: 'var(--space-md)' }}>
                  Quick Stats
                </h3>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-md)' }}>
                  <div className="detail-item">
                    <div className="item-label">Total States/UTs</div>
                    <div className="item-value">{stateData.length}</div>
                  </div>
                  <div className="detail-item">
                    <div className="item-label">Total Schools</div>
                    <div className="item-value">{stateData.reduce((s, d) => s + d.count, 0).toLocaleString()}</div>
                  </div>
                  <div className="detail-item">
                    <div className="item-label">Largest</div>
                    <div className="item-value" style={{ fontSize: '0.85rem' }}>{stateData[0]?._id || '—'}</div>
                  </div>
                  <div className="detail-item">
                    <div className="item-label">Smallest</div>
                    <div className="item-value" style={{ fontSize: '0.85rem' }}>{stateData[stateData.length - 1]?._id || '—'}</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
