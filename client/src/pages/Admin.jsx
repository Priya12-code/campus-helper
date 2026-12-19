import { useEffect, useState } from 'react';
import api from '../api';

const STATUSES = [
  { value: 'pending', label: 'Pending', style: 'bg-amber-100 text-amber-700' },
  { value: 'in-progress', label: 'In progress', style: 'bg-blue-100 text-blue-700' },
  { value: 'solved', label: 'Solved', style: 'bg-green-100 text-green-700' },
];

const CATEGORY_ICONS = { wifi: '📶', lab: '🖥️', canteen: '🍽️', other: '📌' };

const FILTERS = [{ value: 'all', label: 'All' }, ...STATUSES];

const inputStyle =
  'w-full rounded-lg border border-slate-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-400';

export default function Admin() {
  const [tab, setTab] = useState('complaints');

  const [complaints, setComplaints] = useState([]);
  const [notices, setNotices] = useState([]);
  const [filter, setFilter] = useState('all');
  const [updatingId, setUpdatingId] = useState(null);

  const [noticeForm, setNoticeForm] = useState({ title: '', body: '' });
  const [posting, setPosting] = useState(false);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [formError, setFormError] = useState('');

  const loadAll = async () => {
    try {
      const [c, n] = await Promise.all([api.get('/complaints/all'), api.get('/notices')]);
      setComplaints(c.data);
      setNotices(n.data);
      setError('');
    } catch {
      setError('Could not load admin data. Are you logged in as an admin?');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const changeStatus = async (id, status) => {
    setUpdatingId(id);
    setError('');
    try {
      await api.put(`/complaints/${id}/status`, { status });
      setComplaints((prev) => prev.map((c) => (c._id === id ? { ...c, status } : c)));
    } catch (err) {
      setError(err.response?.data?.message || 'Could not change the status.');
    } finally {
      setUpdatingId(null);
    }
  };

  const postNotice = async (e) => {
    e.preventDefault();
    setFormError('');
    setPosting(true);

    try {
      await api.post('/notices', noticeForm);
      setNoticeForm({ title: '', body: '' });
      await loadAll();
    } catch (err) {
      setFormError(err.response?.data?.message || 'Could not post the notice.');
    } finally {
      setPosting(false);
    }
  };

  const deleteNotice = async (id) => {
    if (!window.confirm('Delete this notice?')) return;

    try {
      await api.delete(`/notices/${id}`);
      setNotices((prev) => prev.filter((n) => n._id !== id));
    } catch {
      setError('Could not delete the notice.');
    }
  };

  const countFor = (status) =>
    status === 'all' ? complaints.length : complaints.filter((c) => c.status === status).length;

  const shown = filter === 'all' ? complaints : complaints.filter((c) => c.status === filter);

  const statusOf = (value) => STATUSES.find((s) => s.value === value) || STATUSES[0];

  if (loading) return <p className="text-slate-500">Loading admin panel...</p>;

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-bold text-slate-800">🛠️ Admin Panel</h1>

      {error && (
        <div className="rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm p-3">
          {error}
        </div>
      )}

      {/* Main tabs */}
      <div className="flex gap-2">
        {[
          { value: 'complaints', label: `Complaints (${complaints.length})` },
          { value: 'notices', label: `Notices (${notices.length})` },
        ].map((t) => (
          <button
            key={t.value}
            onClick={() => setTab(t.value)}
            className={`rounded-full px-4 py-2 text-sm font-medium ${
              tab === t.value
                ? 'bg-indigo-600 text-white'
                : 'bg-white text-slate-600 hover:bg-slate-50 shadow-sm'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* ---------- COMPLAINTS TAB ---------- */}
      {tab === 'complaints' && (
        <div className="space-y-4">
          <div className="flex gap-2 overflow-x-auto pb-1">
            {FILTERS.map((f) => (
              <button
                key={f.value}
                onClick={() => setFilter(f.value)}
                className={`shrink-0 rounded-full px-4 py-2 text-sm font-medium ${
                  filter === f.value
                    ? 'bg-slate-800 text-white'
                    : 'bg-white text-slate-600 hover:bg-slate-50 shadow-sm'
                }`}
              >
                {f.label}
                <span
                  className={`ml-2 rounded-full px-2 py-0.5 text-xs ${
                    filter === f.value ? 'bg-slate-600' : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {countFor(f.value)}
                </span>
              </button>
            ))}
          </div>

          {shown.length === 0 ? (
            <div className="bg-white rounded-2xl shadow-sm p-8 text-center text-slate-500">
              No complaints here.
            </div>
          ) : (
            <ul className="space-y-3">
              {shown.map((c) => {
                const status = statusOf(c.status);

                return (
                  <li key={c._id} className="bg-white rounded-2xl shadow-sm p-5">
                    <div className="flex items-start justify-between gap-3">
                      <h3 className="font-semibold text-slate-800">{c.title}</h3>
                      <span
                        className={`shrink-0 rounded-full text-xs font-medium px-2.5 py-1 ${status.style}`}
                      >
                        {status.label}
                      </span>
                    </div>

                    <p className="text-sm text-slate-600 mt-2">{c.description}</p>

                    <p className="text-xs text-slate-400 mt-3">
                      {CATEGORY_ICONS[c.category] || '📌'} {c.category} · by{' '}
                      <span className="font-medium text-slate-500">
                        {c.raisedBy?.name || 'Unknown student'}
                      </span>
                      {c.raisedBy?.email && ` (${c.raisedBy.email})`}
                      {c.raisedBy?.branch && ` · ${c.raisedBy.branch}`}
                      {c.raisedBy?.year && ` · Year ${c.raisedBy.year}`} ·{' '}
                      {new Date(c.createdAt).toLocaleDateString('en-IN')}
                    </p>

                    <div className="mt-4 flex items-center gap-3">
                      <label className="text-sm text-slate-600">Change status:</label>
                      <select
                        value={c.status}
                        disabled={updatingId === c._id}
                        onChange={(e) => changeStatus(c._id, e.target.value)}
                        className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm disabled:opacity-60"
                      >
                        {STATUSES.map((s) => (
                          <option key={s.value} value={s.value}>
                            {s.label}
                          </option>
                        ))}
                      </select>
                      {updatingId === c._id && (
                        <span className="text-xs text-slate-400">Saving...</span>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      )}

      {/* ---------- NOTICES TAB ---------- */}
      {tab === 'notices' && (
        <div className="space-y-5">
          <form onSubmit={postNotice} className="bg-white rounded-2xl shadow-sm p-5 space-y-4">
            <h2 className="font-semibold text-slate-800">Post a new notice</h2>

            {formError && (
              <div className="rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm p-3">
                {formError}
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Title</label>
              <input
                value={noticeForm.title}
                onChange={(e) => setNoticeForm({ ...noticeForm, title: e.target.value })}
                required
                placeholder="e.g. Holiday on Friday"
                className={inputStyle}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Message</label>
              <textarea
                value={noticeForm.body}
                onChange={(e) => setNoticeForm({ ...noticeForm, body: e.target.value })}
                required
                rows={3}
                placeholder="Write the announcement here..."
                className={inputStyle}
              />
            </div>

            <button
              type="submit"
              disabled={posting}
              className="rounded-lg bg-indigo-600 text-white text-sm font-medium px-5 py-2 hover:bg-indigo-700 disabled:opacity-60"
            >
              {posting ? 'Posting...' : 'Post notice'}
            </button>
          </form>

          {notices.length === 0 ? (
            <div className="bg-white rounded-2xl shadow-sm p-8 text-center text-slate-500">
              No notices posted yet.
            </div>
          ) : (
            <ul className="space-y-3">
              {notices.map((n) => (
                <li
                  key={n._id}
                  className="bg-white rounded-2xl shadow-sm p-5 flex items-start justify-between gap-4"
                >
                  <div>
                    <h3 className="font-semibold text-slate-800">{n.title}</h3>
                    <p className="text-sm text-slate-600 mt-1 whitespace-pre-line">{n.body}</p>
                    <p className="text-xs text-slate-400 mt-2">
                      {new Date(n.createdAt).toLocaleDateString('en-IN')}
                    </p>
                  </div>
                  <button
                    onClick={() => deleteNotice(n._id)}
                    className="shrink-0 rounded-lg border border-red-200 text-red-600 text-sm px-3 py-1.5 hover:bg-red-50"
                  >
                    Delete
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}