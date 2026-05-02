import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { teachersAPI, schoolsAPI } from '../api';
import { useAuth } from '../context/AuthContext';

export default function TeachersPage() {
  const { t } = useTranslation();
  const { isAdmin } = useAuth();
  const [teachers, setTeachers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [meta, setMeta] = useState({ total: 0, pages: 0 });
  const [showModal, setShowModal] = useState(false);
  const [editingTeacher, setEditingTeacher] = useState(null);
  const [schools, setSchools] = useState([]);
  const [form, setForm] = useState({
    name: '', school: '', designation: 'Assistant Teacher', subject: '',
    qualification: 'B.Ed', gender: 'Male', email: '', contactNumber: ''
  });
  const [error, setError] = useState('');

  useEffect(() => {
    fetchTeachers();
    schoolsAPI.getAll({ limit: 100 }).then(res => setSchools(res.data.data)).catch(() => {});
  }, [page]);

  const fetchTeachers = async () => {
    setLoading(true);
    try {
      const res = await teachersAPI.getAll({ page, limit: 20 });
      setTeachers(res.data.data);
      setMeta({ total: res.data.total, pages: res.data.pages });
    } catch (err) { console.error(err); }
    setLoading(false);
  };

  const openCreate = () => {
    setEditingTeacher(null);
    setForm({ name: '', school: '', designation: 'Assistant Teacher', subject: '', qualification: 'B.Ed', gender: 'Male', email: '', contactNumber: '' });
    setError('');
    setShowModal(true);
  };

  const openEdit = (teacher) => {
    setEditingTeacher(teacher);
    setForm({
      name: teacher.name, school: teacher.school?._id || teacher.school,
      designation: teacher.designation, subject: teacher.subject || '',
      qualification: teacher.qualification || 'B.Ed',
      gender: teacher.gender, email: teacher.email || '', contactNumber: teacher.contactNumber || ''
    });
    setError('');
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      if (editingTeacher) {
        await teachersAPI.update(editingTeacher._id, form);
      } else {
        await teachersAPI.create(form);
      }
      setShowModal(false);
      fetchTeachers();
    } catch (err) {
      setError(err.response?.data?.message || 'Operation failed');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure?')) return;
    try {
      await teachersAPI.delete(id);
      fetchTeachers();
    } catch (err) { console.error(err); }
  };

  const designations = ['Principal','Vice Principal','PGT','TGT','PRT','Lecturer','Assistant Teacher','Guest Teacher'];
  const qualifications = ['PhD','M.Ed','B.Ed','D.El.Ed','M.A','B.A','M.Sc','B.Sc','Other'];

  return (
    <div className="page">
      <div className="container">
        <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h1 className="page-title">{t('nav.teachers')}</h1>
            <p className="page-subtitle">{meta.total} {t('search.results')}</p>
          </div>
          {isAdmin && (
            <button className="btn btn-primary" onClick={openCreate}>+ {t('common.create')}</button>
          )}
        </div>

        {loading ? (
          <div className="loading-container"><div className="spinner" /><span>{t('common.loading')}</span></div>
        ) : (
          <>
            <div style={{ overflowX: 'auto' }}>
              <table className="data-table">
                <thead>
                  <tr>
                    <th>{t('auth.name')}</th>
                    <th>School</th>
                    <th>Designation</th>
                    <th>Subject</th>
                    <th>Qualification</th>
                    <th>Gender</th>
                    {isAdmin && <th>{t('common.actions')}</th>}
                  </tr>
                </thead>
                <tbody>
                  {teachers.map(tc => (
                    <tr key={tc._id}>
                      <td style={{ fontWeight: 500 }}>{tc.name}</td>
                      <td>{tc.school?.name || '—'}</td>
                      <td><span className="badge badge-primary">{tc.designation}</span></td>
                      <td>{tc.subject || '—'}</td>
                      <td>{tc.qualification}</td>
                      <td>{tc.gender}</td>
                      {isAdmin && (
                        <td>
                          <button className="btn btn-ghost btn-sm" onClick={() => openEdit(tc)}>✏️</button>
                          <button className="btn btn-ghost btn-sm" onClick={() => handleDelete(tc._id)}>🗑️</button>
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {meta.pages > 1 && (
              <div className="pagination">
                <button className="btn btn-secondary btn-sm" onClick={() => setPage(p => p - 1)} disabled={page === 1}>{t('common.previous')}</button>
                <span className="page-info">{t('common.page')} {page} / {meta.pages}</span>
                <button className="btn btn-secondary btn-sm" onClick={() => setPage(p => p + 1)} disabled={page === meta.pages}>{t('common.next')}</button>
              </div>
            )}
          </>
        )}

        {/* Modal */}
        {showModal && (
          <div className="modal-overlay" onClick={() => setShowModal(false)}>
            <div className="modal" onClick={e => e.stopPropagation()}>
              <h2>{editingTeacher ? t('common.edit') : t('common.create')} Teacher</h2>
              {error && <div className="error-msg">{error}</div>}
              <form onSubmit={handleSubmit}>
                <div className="form-group">
                  <label className="form-label">{t('auth.name')}</label>
                  <input className="form-input" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} required />
                </div>
                <div className="form-group">
                  <label className="form-label">School</label>
                  <select className="form-select" value={form.school} onChange={e => setForm(f => ({ ...f, school: e.target.value }))} required>
                    <option value="">Select School</option>
                    {schools.map(s => <option key={s._id} value={s._id}>{s.name}</option>)}
                  </select>
                </div>
                <div className="grid-2">
                  <div className="form-group">
                    <label className="form-label">Designation</label>
                    <select className="form-select" value={form.designation} onChange={e => setForm(f => ({ ...f, designation: e.target.value }))}>
                      {designations.map(d => <option key={d} value={d}>{d}</option>)}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Subject</label>
                    <input className="form-input" value={form.subject} onChange={e => setForm(f => ({ ...f, subject: e.target.value }))} />
                  </div>
                </div>
                <div className="grid-2">
                  <div className="form-group">
                    <label className="form-label">Qualification</label>
                    <select className="form-select" value={form.qualification} onChange={e => setForm(f => ({ ...f, qualification: e.target.value }))}>
                      {qualifications.map(q => <option key={q} value={q}>{q}</option>)}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Gender</label>
                    <select className="form-select" value={form.gender} onChange={e => setForm(f => ({ ...f, gender: e.target.value }))}>
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">{t('auth.email')}</label>
                  <input type="email" className="form-input" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} />
                </div>
                <div className="modal-actions">
                  <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>{t('common.cancel')}</button>
                  <button type="submit" className="btn btn-primary">{t('common.save')}</button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
