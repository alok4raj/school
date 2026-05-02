import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { studentsAPI, schoolsAPI } from '../api';
import { useAuth } from '../context/AuthContext';

export default function StudentsPage() {
  const { t } = useTranslation();
  const { isAdmin } = useAuth();
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [meta, setMeta] = useState({ total: 0, pages: 0 });
  const [showModal, setShowModal] = useState(false);
  const [editingStudent, setEditingStudent] = useState(null);
  const [schools, setSchools] = useState([]);
  const [form, setForm] = useState({
    name: '', school: '', class: '1', section: 'A', rollNumber: '',
    gender: 'Male', category: 'General', guardianName: '', contactNumber: ''
  });
  const [error, setError] = useState('');

  useEffect(() => {
    fetchStudents();
    schoolsAPI.getAll({ limit: 100 }).then(res => setSchools(res.data.data)).catch(() => {});
  }, [page]);

  const fetchStudents = async () => {
    setLoading(true);
    try {
      const res = await studentsAPI.getAll({ page, limit: 20 });
      setStudents(res.data.data);
      setMeta({ total: res.data.total, pages: res.data.pages });
    } catch (err) { console.error(err); }
    setLoading(false);
  };

  const openCreate = () => {
    setEditingStudent(null);
    setForm({ name: '', school: '', class: '1', section: 'A', rollNumber: '', gender: 'Male', category: 'General', guardianName: '', contactNumber: '' });
    setError('');
    setShowModal(true);
  };

  const openEdit = (student) => {
    setEditingStudent(student);
    setForm({
      name: student.name, school: student.school?._id || student.school,
      class: student.class, section: student.section || 'A', rollNumber: student.rollNumber || '',
      gender: student.gender, category: student.category || 'General',
      guardianName: student.guardianName || '', contactNumber: student.contactNumber || ''
    });
    setError('');
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      if (editingStudent) {
        await studentsAPI.update(editingStudent._id, form);
      } else {
        await studentsAPI.create(form);
      }
      setShowModal(false);
      fetchStudents();
    } catch (err) {
      setError(err.response?.data?.message || 'Operation failed');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure?')) return;
    try {
      await studentsAPI.delete(id);
      fetchStudents();
    } catch (err) { console.error(err); }
  };

  return (
    <div className="page">
      <div className="container">
        <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h1 className="page-title">{t('nav.students')}</h1>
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
                    <th>Class</th>
                    <th>Section</th>
                    <th>Gender</th>
                    <th>Category</th>
                    {isAdmin && <th>{t('common.actions')}</th>}
                  </tr>
                </thead>
                <tbody>
                  {students.map(s => (
                    <tr key={s._id}>
                      <td style={{ fontWeight: 500 }}>{s.name}</td>
                      <td>{s.school?.name || '—'}</td>
                      <td>{s.class}</td>
                      <td>{s.section}</td>
                      <td>{s.gender}</td>
                      <td><span className="badge badge-blue">{s.category}</span></td>
                      {isAdmin && (
                        <td>
                          <button className="btn btn-ghost btn-sm" onClick={() => openEdit(s)}>✏️</button>
                          <button className="btn btn-ghost btn-sm" onClick={() => handleDelete(s._id)}>🗑️</button>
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
              <h2>{editingStudent ? t('common.edit') : t('common.create')} Student</h2>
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
                    <label className="form-label">Class</label>
                    <select className="form-select" value={form.class} onChange={e => setForm(f => ({ ...f, class: e.target.value }))}>
                      {['1','2','3','4','5','6','7','8','9','10','11','12'].map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Section</label>
                    <input className="form-input" value={form.section} onChange={e => setForm(f => ({ ...f, section: e.target.value }))} />
                  </div>
                </div>
                <div className="grid-2">
                  <div className="form-group">
                    <label className="form-label">Gender</label>
                    <select className="form-select" value={form.gender} onChange={e => setForm(f => ({ ...f, gender: e.target.value }))}>
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Category</label>
                    <select className="form-select" value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))}>
                      {['General','OBC','SC','ST','EWS'].map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">Guardian Name</label>
                  <input className="form-input" value={form.guardianName} onChange={e => setForm(f => ({ ...f, guardianName: e.target.value }))} />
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
