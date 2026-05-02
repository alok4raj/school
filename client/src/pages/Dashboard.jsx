import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend
} from 'recharts';
import { schoolsAPI } from '../api';

const COLORS = ['#FF6B35', '#F7C948', '#22C55E', '#3B82F6', '#A855F7', '#EC4899', '#14B8A6', '#F97316'];

export default function Dashboard() {
  const { t } = useTranslation();
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    schoolsAPI.getAnalytics()
      .then(res => setAnalytics(res.data.data))
      .catch(err => console.error('Analytics error:', err))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="page"><div className="container">
        <div className="loading-container"><div className="spinner" /><span>{t('common.loading')}</span></div>
      </div></div>
    );
  }

  if (!analytics) return null;

  const stateData = analytics.byState.map(s => ({ name: s._id, count: s.count, students: s.students }));
  // Group small slices in Category
  let sortedCategory = [...analytics.byCategory].sort((a, b) => b.count - a.count);
  const topCategories = sortedCategory.slice(0, 5);
  const otherCategoryCount = sortedCategory.slice(5).reduce((sum, item) => sum + item.count, 0);
  if (otherCategoryCount > 0) topCategories.push({ _id: 'Other', count: otherCategoryCount });
  const categoryData = topCategories.map(c => ({ name: c._id, value: c.count }));

  // Group small slices in Management
  let sortedManagement = [...analytics.byManagement].sort((a, b) => b.count - a.count);
  const topManagement = sortedManagement.slice(0, 5);
  const otherManagementCount = sortedManagement.slice(5).reduce((sum, item) => sum + item.count, 0);
  if (otherManagementCount > 0) topManagement.push({ _id: 'Other', count: otherManagementCount });
  const managementData = topManagement.map(m => ({ name: m._id, value: m.count }));

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div style={{
          background: '#1F2937', border: '1px solid rgba(255,255,255,0.1)',
          padding: '10px 14px', borderRadius: '8px', fontSize: '0.85rem', zIndex: 1000
        }}>
          <p style={{ color: '#F9FAFB', fontWeight: 600, marginBottom: 4 }}>{label || payload[0].name}</p>
          {payload.map((p, i) => (
            <p key={i} style={{ color: p.color }}>{p.value.toLocaleString()} schools</p>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="page">
      <div className="container">
        <div className="page-header slide-up">
          <h1 className="page-title">{t('dashboard.title')}</h1>
        </div>

        {/* Stat Cards */}
        <div className="stats-row fade-in">
          <div className="card card-stat">
            <div className="stat-value">{analytics.totalSchools.toLocaleString()}</div>
            <div className="stat-label">{t('dashboard.totalSchools')}</div>
          </div>
          <div className="card card-stat">
            <div className="stat-value">{analytics.totalStudents.toLocaleString()}</div>
            <div className="stat-label">{t('dashboard.totalStudents')}</div>
          </div>
          <div className="card card-stat">
            <div className="stat-value">{analytics.totalTeachers.toLocaleString()}</div>
            <div className="stat-label">{t('dashboard.totalTeachers')}</div>
          </div>
        </div>

        {/* Charts Row */}
        <div className="grid-2" style={{ marginBottom: 'var(--space-2xl)' }}>
          {/* Schools by State - Bar Chart */}
          <div className="card chart-card">
            <h3>{t('dashboard.byState')}</h3>
            <ResponsiveContainer width="100%" height={350}>
              <BarChart data={stateData} margin={{ top: 5, right: 10, left: 0, bottom: 60 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="name" tick={{ fill: '#9CA3AF', fontSize: 10 }} angle={-45} textAnchor="end" height={80} interval={0} />
                <YAxis tick={{ fill: '#9CA3AF', fontSize: 11 }} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="count" name="Schools" fill="#FF6B35" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Schools by Category - Pie Chart */}
          <div className="card chart-card">
            <h3>{t('dashboard.byCategory')}</h3>
            <ResponsiveContainer width="100%" height={350}>
              <PieChart>
                <Pie
                  data={categoryData}
                  cx="50%"
                  cy="45%"
                  innerRadius={60}
                  outerRadius={110}
                  paddingAngle={3}
                  dataKey="value"
                  label={({ percent }) => percent > 0.05 ? `${(percent * 100).toFixed(0)}%` : ''}
                  labelLine={false}
                >
                  {categoryData.map((_, index) => (
                    <Cell key={`cat-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
                <Legend wrapperStyle={{ fontSize: '0.8rem', paddingTop: '20px' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Management Donut */}
        <div className="card chart-card" style={{ maxWidth: '800px', margin: '0 auto' }}>
          <h3>{t('dashboard.byManagement')}</h3>
          <ResponsiveContainer width="100%" height={400}>
            <PieChart>
              <Pie
                data={managementData}
                cx="50%"
                cy="45%"
                innerRadius={80}
                outerRadius={130}
                paddingAngle={4}
                dataKey="value"
                label={({ percent }) => percent > 0.05 ? `${(percent * 100).toFixed(0)}%` : ''}
                labelLine={false}
              >
                {managementData.map((_, index) => (
                  <Cell key={`mgmt-${index}`} fill={COLORS[(index + 4) % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
              <Legend wrapperStyle={{ fontSize: '0.85rem', paddingTop: '20px' }} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
