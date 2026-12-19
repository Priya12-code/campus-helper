import { useEffect, useState } from 'react';
import api from '../api';
import { useAuth } from '../context/AuthContext';

const EMPTY = { title: '', subject: '', description: '', link: '' };

const inputStyle =
  'w-full rounded-lg border border-slate-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-400';

export default function Notes() {
  const { user } = useAuth();
  const myId = user.id || user._id; // after login it's "id", after a refresh it's "_id"
  const isAdmin = user.role === 'admin';

  const [notes, setNotes] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [subject, setSubject] = useState('');
  const [search, setSearch] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  const [form, setForm] = useState(EMPTY);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [formError, setFormError] = useState('');

  const loadSubjects = async () => {
    try {
      const res = await api.get('/notes/subjects');
      setSubjects(res.data);
    } catch {
      // the dropdown simply stays empty
    }
  };

  useEffect(() => {
    loadSubjects();
  }, []);

  // Load notes whenever the filter or search changes (waits 300ms while you type)
  useEffect(() => {
    const timer = setTimeout(async () => {
      try {
        const params = {};
        if (subject) params.subject = subject;
        if (search.trim()) params.search = search.trim();

        const res = await api.get('/notes', { params });
        setNotes(res.data);
        setError('');
      } catch {
        setError('Could not load notes. Is the backend running?');
      } finally {
        setLoading(false);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [subject, search, reloadKey]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    setSaving(true);

    try {
      await api.post('/notes', form);
      setForm(EMPTY);
      setShowForm(false);
      setSubject('');
      setSearch('');
      setReloadKey((k) => k + 1);
      loadSubjects();
    } catch (err) {
      setFormError(err.response?.data?.message || 'Could not share the note.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this note?')) return;

    try {
      await api.delete(`/notes/${id}`);
      setReloadKey((k) => k + 1);
      loadSubjects();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not delete the note.');
    }
  };

  if (loading) return <p className="text-slate-500">Loading notes...</p>;

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-slate-800">Shared Notes</h1>
        {!showForm && (
          <button
            onClick={() => {
              setFormError('');
              setShowForm(true);
            }}
            className="rounded-lg bg-indigo-600 text-white text-sm font-medium px-4 py-2 hover:bg-indigo-700"
          >
            + Share a note
          </button>
        )}
      </div>

      {error && (
        <div className="rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm p-3">
          {error}
        </div>
      )}

      {/* Share form */}
      {showForm && (
        <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow-sm p-5 space-y-4">
          <h2 className="font-semibold text-slate-800">Share a note</h2>

          {formError && (
            <div className="rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm p-3">
              {formError}
            </div>
          )}

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Title</label>
              <input
                name="title"
                value={form.title}
                onChange={handleChange}
                required
                placeholder="e.g. DBMS Unit 1 Notes"
                className={inputStyle}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Subject</label>
              <input
                name="subject"
                value={form.subject}
                onChange={handleChange}
                required
                list="subject-list"
                placeholder="e.g. DBMS"
                className={inputStyle}
              />
              <datalist id="subject-list">
                {subjects.map((s) => (
                  <option key={s} value={s} />
                ))}
              </datalist>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Description (optional)
            </label>
            <textarea
              name="description"
              value={form.description}
              onChange={handleChange}
              rows={2}
              placeholder="What's inside these notes?"
              className={inputStyle}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Link (Google Drive, PDF, etc.)
            </label>
            <input
              type="url"
              name="link"
              value={form.link}
              onChange={handleChange}
              required
              placeholder="https://drive.google.com/..."
              className={inputStyle}
            />
          </div>

          <div className="flex gap-3">
            <button
              type="submit"
              disabled={saving}
              className="rounded-lg bg-indigo-600 text-white text-sm font-medium px-5 py-2 hover:bg-indigo-700 disabled:opacity-60"
            >
              {saving ? 'Sharing...' : 'Share note'}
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

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <select
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 sm:w-56"
        >
          <option value="">All subjects</option>
          {subjects.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>

        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by title..."
          className="flex-1 rounded-lg border border-slate-300 bg-white px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-400"
        />
      </div>

      {/* Notes list */}
      {notes.length === 0 ? (
        <div className="bg-white rounded-2xl shadow-sm p-8 text-center text-slate-500">
          No notes found. Be the first to share one!
        </div>
      ) : (
        <ul className="grid md:grid-cols-2 gap-4">
          {notes.map((n) => {
            const canDelete = isAdmin || n.uploadedBy?._id === myId;

            return (
              <li key={n._id} className="bg-white rounded-2xl shadow-sm p-5 flex flex-col">
                <div className="flex items-start justify-between gap-3">
                  <h3 className="font-semibold text-slate-800">{n.title}</h3>
                  <span className="shrink-0 rounded-full bg-indigo-50 text-indigo-700 text-xs font-medium px-2.5 py-1">
                    {n.subject}
                  </span>
                </div>

                {n.description && <p className="text-sm text-slate-600 mt-2">{n.description}</p>}

                <p className="text-xs text-slate-400 mt-3">
                  by {n.uploadedBy?.name || 'Unknown'} ·{' '}
                  {new Date(n.createdAt).toLocaleDateString('en-IN')}
                </p>

                <div className="flex gap-2 mt-4">
                  <a
                    href={n.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-lg bg-indigo-600 text-white text-sm px-4 py-1.5 hover:bg-indigo-700"
                  >
                    Open link
                  </a>
                  {canDelete && (
                    <button
                      onClick={() => handleDelete(n._id)}
                      className="rounded-lg border border-red-200 text-red-600 text-sm px-3 py-1.5 hover:bg-red-50"
                    >
                      Delete
                    </button>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}