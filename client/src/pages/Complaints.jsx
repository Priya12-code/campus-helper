import { useEffect, useState } from 'react';
import api from '../api';

const CATEGORIES = [
  { value: 'wifi', label: 'Wi-Fi', icon: '📶' },
  { value: 'lab', label: 'Lab', icon: '🖥️' },
  { value: 'canteen', label: 'Canteen', icon: '🍽️' },
  { value: 'other', label: 'Other', icon: '📌' },
];

const STATUS_STYLES = {
  pending: { label: 'Pending', style: 'bg-amber-100 text-amber-700' },
  'in-progress': { label: 'In progress', style: 'bg-blue-100 text-blue-700' },
  solved: { label: 'Solved', style: 'bg-green-100 text-green-700' },
};

const FILTERS = [
  { value: 'all', label: 'All' },
  { value: 'pending', label: 'Pending' },
  { value: 'in-progress', label: 'In progress' },
  { value: 'solved', label: 'Solved' },
];

const EMPTY = { title: '', description: '', category: 'wifi' };

const inputStyle =
  'w-full rounded-lg border border-slate-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-400';

export default function Complaints() {
  const [complaints, setComplaints] = useState([]);
  const [filter, setFilter] = useState('all');
  const [form, setForm] = useState(EMPTY);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [formError, setFormError] = useState('');

  const loadComplaints = async () => {
    try {
      const res = await api.get('/complaints/mine');
      setComplaints(res.data);
      setError('');
    } catch {
      setError('Could not load your complaints. Is the backend running?');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadComplaints();
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    setSaving(true);

    try {
      await api.post('/complaints', form);
      setForm(EMPTY);
      setShowForm(false);
      setFilter('all');
      await loadComplaints();
    } catch (err) {
      setFormError(err.response?.data?.message || 'Could not raise the complaint.');
    } finally {
      setSaving(false);
    }
  };

  const countFor = (status) =>
    status === 'all' ? complaints.length : complaints.filter((c) => c.status === status).length;

  const shown = filter === 'all' ? complaints : complaints.filter((c) => c.status === filter);

  const categoryOf = (value) => CATEGORIES.find((c) => c.value === value) || CATEGORIES[3];

  if (loading) return <p className="text-slate-500">Loading your complaints...</p>;

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-slate-800">My Complaints</h1>
        {!showForm && (
          <button
            onClick={() => {
              setFormError('');
              setShowForm(true);
            }}
            className="rounded-lg bg-indigo-600 text-white text-sm font-medium px-4 py-2 hover:bg-indigo-700"
          >
            + Raise complaint
          </button>
        )}
      </div>

      {error && (
        <div className="rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm p-3">
          {error}
        </div>
      )}

      {/* Raise form */}
      {showForm && (
        <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow-sm p-5 space-y-4">
          <h2 className="font-semibold text-slate-800">Raise a complaint</h2>

          {formError && (
            <div className="rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm p-3">
              {formError}
            </div>
          )}

          <div className="grid sm:grid-cols-3 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-sm font-medium text-slate-700 mb-1">Title</label>
              <input
                name="title"
                value={form.title}
                onChange={handleChange}
                required
                placeholder="e.g. Wi-Fi not working in Lab 2"
                className={inputStyle}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Category</label>
              <select
                name="category"
                value={form.category}
                onChange={handleChange}
                className={inputStyle}
              >
                {CATEGORIES.map((c) => (
                  <option key={c.value} value={c.value}>
                    {c.icon} {c.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Describe the problem</label>
            <textarea
              name="description"
              value={form.description}
              onChange={handleChange}
              required
              rows={3}
              placeholder="Where is the problem and since when?"
              className={inputStyle}
            />
          </div>

          <div className="flex gap-3">
            <button
              type="submit"
              disabled={saving}
              className="rounded-lg bg-indigo-600 text-white text-sm font-medium px-5 py-2 hover:bg-indigo-700 disabled:opacity-60"
            >
              {saving ? 'Submitting...' : 'Submit complaint'}
            </button>
            <button
              type="button"
              onClick={() => {
                setShowForm(false);
                setForm(EMPTY);
              }}
              className="rounded-lg border border-slate-300 text-slate-700 text-sm px-5 py-2 hover:bg-slate-50"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {/* Status filter chips */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {FILTERS.map((f) => (
          <button
            key={f.value}
            onClick={() => setFilter(f.value)}
            className={`shrink-0 rounded-full px-4 py-2 text-sm font-medium ${
              filter === f.value
                ? 'bg-indigo-600 text-white'
                : 'bg-white text-slate-600 hover:bg-slate-50 shadow-sm'
            }`}
          >
            {f.label}
            <span
              className={`ml-2 rounded-full px-2 py-0.5 text-xs ${
                filter === f.value ? 'bg-indigo-500' : 'bg-slate-100 text-slate-600'
              }`}
            >
              {countFor(f.value)}
            </span>
          </button>
        ))}
      </div>

      {/* Complaints list */}
      {shown.length === 0 ? (
        <div className="bg-white rounded-2xl shadow-sm p-8 text-center text-slate-500">
          {complaints.length === 0
            ? 'You have not raised any complaints yet.'
            : 'No complaints with this status.'}
        </div>
      ) : (
        <ul className="space-y-3">
          {shown.map((c) => {
            const cat = categoryOf(c.category);
            const status = STATUS_STYLES[c.status] || STATUS_STYLES.pending;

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
                  {cat.icon} {cat.label} · Raised on{' '}
                  {new Date(c.createdAt).toLocaleDateString('en-IN')}
                </p>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
