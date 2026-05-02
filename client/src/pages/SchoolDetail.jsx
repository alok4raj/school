import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { schoolsAPI } from '../api';
import AIChatWidget from '../components/AI/AIChatWidget';
import AISummaryCard from '../components/AI/AISummaryCard';

export default function SchoolDetail() {
  const { id } = useParams();
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [school, setSchool] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    schoolsAPI.getById(id)
      .then(res => setSchool(res.data.data))
      .catch(() => navigate('/'))
      .finally(() => setLoading(false));
  }, [id, navigate]);

  if (loading) {
    return (
      <div className="page"><div className="container">
        <div className="loading-container"><div className="spinner" /><span>{t('common.loading')}</span></div>
      </div></div>
    );
  }

  if (!school) return null;

  const facilities = [
    { key: 'library', icon: '📚' },
    { key: 'computerLab', icon: '💻' },
    { key: 'playground', icon: '🏃' },
    { key: 'drinkingWater', icon: '💧' },
    { key: 'electricity', icon: '⚡' },
    { key: 'internet', icon: '🌐' },
    { key: 'toiletBoys', icon: '🚹' },
    { key: 'toiletGirls', icon: '🚺' },
    { key: 'ramp', icon: '♿' },
    { key: 'kitchen', icon: '🍳' },
  ];

  const hasFacilities = school.facilities && Object.values(school.facilities).some(v => v === true);

  return (
    <div className="page">
      <div className="container">
        <button className="btn btn-ghost" onClick={() => navigate(-1)} style={{ marginBottom: 'var(--space-lg)' }}>
          ← {t('common.back')}
        </button>

        <div className="page-header slide-up">
          <h1 className="page-title">{school.name}</h1>
          <div style={{ display: 'flex', gap: 'var(--space-sm)', flexWrap: 'wrap', marginTop: 'var(--space-sm)' }}>
            {school.category && <span className="badge badge-primary">{school.category}</span>}
            {school.management && <span className="badge badge-green">{school.management}</span>}
            {school.udiseCode && <span className="badge badge-blue">{school.udiseCode}</span>}
            {school.schoolStatus && school.schoolStatus !== 'Operational' && (
              <span className="badge" style={{ background: 'rgba(220,38,38,0.15)', color: '#EF4444' }}>{school.schoolStatus}</span>
            )}
          </div>
        </div>

        <div className="grid-2" style={{ alignItems: 'start' }}>
          <div>
            {/* Basic Info */}
            <div className="detail-section">
              <h2>{t('school.details')}</h2>
              <div className="detail-grid">
                <div className="detail-item">
                  <div className="item-label">{t('school.udiseCode')}</div>
                  <div className="item-value">{school.udiseCode}</div>
                </div>
                <div className="detail-item">
                  <div className="item-label">{t('school.category')}</div>
                  <div className="item-value">{school.category || '—'}</div>
                </div>
                <div className="detail-item">
                  <div className="item-label">{t('school.management')}</div>
                  <div className="item-value">{school.management || '—'}</div>
                </div>
                {school.schoolType && (
                  <div className="detail-item">
                    <div className="item-label">School Type</div>
                    <div className="item-value">{school.schoolType}</div>
                  </div>
                )}
                {school.schoolStatus && (
                  <div className="detail-item">
                    <div className="item-label">Status</div>
                    <div className="item-value">{school.schoolStatus}</div>
                  </div>
                )}
                {school.locationType && (
                  <div className="detail-item">
                    <div className="item-label">Area</div>
                    <div className="item-value">{school.locationType}</div>
                  </div>
                )}
                {school.totalStudents > 0 && (
                  <div className="detail-item">
                    <div className="item-label">{t('school.students')}</div>
                    <div className="item-value">{school.totalStudents}</div>
                  </div>
                )}
                {school.totalTeachers > 0 && (
                  <div className="detail-item">
                    <div className="item-label">{t('school.teachers')}</div>
                    <div className="item-value">{school.totalTeachers}</div>
                  </div>
                )}
                {school.medium?.length > 0 && (
                  <div className="detail-item">
                    <div className="item-label">{t('school.medium')}</div>
                    <div className="item-value">{school.medium.join(', ')}</div>
                  </div>
                )}
                {school.establishedYear && (
                  <div className="detail-item">
                    <div className="item-label">{t('school.established')}</div>
                    <div className="item-value">{school.establishedYear}</div>
                  </div>
                )}
                {school.pincode && (
                  <div className="detail-item">
                    <div className="item-label">{t('school.pincode')}</div>
                    <div className="item-value">{school.pincode}</div>
                  </div>
                )}
              </div>
            </div>

            {/* Location */}
            <div className="detail-section">
              <h2>{t('school.location')}</h2>
              <div className="detail-grid">
                {school.geo?.state && (
                  <div className="detail-item">
                    <div className="item-label">{t('school.state')}</div>
                    <div className="item-value">{school.geo.state}</div>
                  </div>
                )}
                {school.geo?.district && (
                  <div className="detail-item">
                    <div className="item-label">{t('school.district')}</div>
                    <div className="item-value">{school.geo.district}</div>
                  </div>
                )}
                {school.geo?.block && (
                  <div className="detail-item">
                    <div className="item-label">{t('school.block')}</div>
                    <div className="item-value">{school.geo.block}</div>
                  </div>
                )}
                {school.geo?.village && (
                  <div className="detail-item">
                    <div className="item-label">{t('school.village')}</div>
                    <div className="item-value">{school.geo.village}</div>
                  </div>
                )}
                {school.cluster && (
                  <div className="detail-item">
                    <div className="item-label">Cluster</div>
                    <div className="item-value">{school.cluster}</div>
                  </div>
                )}
              </div>
            </div>

            {/* Facilities */}
            {hasFacilities && (
              <div className="detail-section">
                <h2>{t('school.facilities')}</h2>
                <div className="facilities-grid">
                  {facilities.map(({ key, icon }) => {
                    const available = school.facilities?.[key];
                    return (
                      <div key={key} className={`facility-item ${available ? 'facility-available' : 'facility-unavailable'}`}>
                        <span className="facility-icon">{icon}</span>
                        <span>{t(`school.${key}`)}</span>
                        <span style={{ marginLeft: 'auto' }}>{available ? '✅' : '❌'}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Side panel — School Info Summary */}
          <div style={{ position: 'sticky', top: '80px' }}>
            <div className="card" style={{ padding: 'var(--space-xl)', textAlign: 'center' }}>
              <div style={{ fontSize: '4rem', marginBottom: 'var(--space-md)' }}>🏫</div>
              <h3 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.2rem', fontWeight: 700, marginBottom: 'var(--space-sm)' }}>
                {school.name}
              </h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: 'var(--space-lg)' }}>
                📍 {school.geo?.district}, {school.geo?.state}
              </p>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-md)', textAlign: 'center' }}>
                <div className="detail-item" style={{ textAlign: 'center' }}>
                  <div className="item-label">Category</div>
                  <div className="item-value" style={{ fontSize: '0.85rem' }}>{school.category || '—'}</div>
                </div>
                <div className="detail-item" style={{ textAlign: 'center' }}>
                  <div className="item-label">Management</div>
                  <div className="item-value" style={{ fontSize: '0.85rem' }}>{school.management || '—'}</div>
                </div>
                {school.schoolType && (
                  <div className="detail-item" style={{ textAlign: 'center' }}>
                    <div className="item-label">Type</div>
                    <div className="item-value" style={{ fontSize: '0.85rem' }}>{school.schoolType}</div>
                  </div>
                )}
                {school.locationType && (
                  <div className="detail-item" style={{ textAlign: 'center' }}>
                    <div className="item-label">Area</div>
                    <div className="item-value" style={{ fontSize: '0.85rem' }}>{school.locationType}</div>
                  </div>
                )}
              </div>

              <button
                className="btn btn-primary"
                style={{ marginTop: 'var(--space-xl)', width: '100%' }}
                onClick={() => navigate(`/?state=${encodeURIComponent(school.geo?.state || '')}`)}
              >
                View More Schools in {school.geo?.state} →
              </button>
            </div>

            {/* AI Summary */}
            <AISummaryCard schoolData={school} />
          </div>
        </div>

        {/* AI Chat Widget */}
        <AIChatWidget schoolData={school} />
      </div>
    </div>
  );
}
