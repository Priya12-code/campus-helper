import { useEffect, useState } from 'react';
import api from '../api';

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const todayName = new Date().toLocaleDateString('en-US', { weekday: 'long' });

const EMPTY = { day: '', subject: '', startTime: '', endTime: '', room: '', teacher: '' };

const inputStyle =
  'w-full rounded-lg border border-slate-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-400';

export default function Timetable() {
  const [classes, setClasses] = useState([]);
  const [activeDay, setActiveDay] = useState(DAYS.includes(todayName) ? todayName : 'Monday');
  const [form, setForm] = useState(EMPTY);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const loadClasses = async () => {
    try {
      const res = await api.get('/timetable');
      setClasses(res.data);
    } catch {
      setError('Could not load your timetable. Is the backend running?');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadClasses();
  }, []);

  const openAdd = () => {
    setForm({ ...EMPTY, day: activeDay });
    setEditingId(null);
    setError('');
    setShowForm(true);
  };

  const openEdit = (c) => {
    setForm({
      day: c.day,
      subject: c.subject,
      startTime: c.startTime,
      endTime: c.endTime,
      room: c.room || '',
      teacher: c.teacher || '',
    });
    setEditingId(c._id);
    setError('');
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingId(null);
    setForm(EMPTY);
  };

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (form.endTime <= form.startTime) {
      setError('End time must be after the start time.');
      return;
    }

    setSaving(true);
    try {
      if (editingId) {
        await api.put(`/timetable/${editingId}`, form);
      } else {
        await api.post('/timetable', form);
      }
      await loadClasses();
      setActiveDay(form.day);
      closeForm();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not save the class.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this class?')) return;

    try {
      await api.delete(`/timetable/${id}`);
      setClasses((prev) => prev.filter((c) => c._id !== id));
    } catch {
      setError('Could not delete the class.');
    }
  };

  const countFor = (day) => classes.filter((c) => c.day === day).length;

  const dayClasses = classes
    .filter((c) => c.day === activeDay)
    .sort((a, b) => a.startTime.localeCompare(b.startTime));

  if (loading) return <p className="text-slate-500">Loading your timetable...</p>;

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-slate-800">My Timetable</h1>
        {!showForm && (
          <button
            onClick={openAdd}
            className="rounded-lg bg-indigo-600 text-white text-sm font-medium px-4 py-2 hover:bg-indigo-700"
          >
            + Add class
          </button>
        )}
      </div>

      {error && (
        <div className="rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm p-3">
          {error}
        </div>
      )}

      {/* Add / Edit form */}
      {showForm && (
        <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow-sm p-5 space-y-4">
          <h2 className="font-semibold text-slate-800">
            {editingId ? 'Edit class' : 'Add a class'}
          </h2>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Day</label>
              <select name="day" value={form.day} onChange={handleChange} className={inputStyle}>
                {DAYS.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Subject</label>
              <input
                name="subject"
                value={form.subject}
                onChange={handleChange}
                required
                placeholder="e.g. Data Structures"
                className={inputStyle}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Start time</label>
              <input
                type="time"
                name="startTime"
                value={form.startTime}
                onChange={handleChange}
                required
                className={inputStyle}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">End time</label>
              <input
                type="time"
                name="endTime"
                value={form.endTime}
                onChange={handleChange}
                required
                className={inputStyle}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Room (optional)</label>
              <input
                name="room"
                value={form.room}
                onChange={handleChange}
                placeholder="e.g. Room 301"
                className={inputStyle}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Teacher (optional)</label>
              <input
                name="teacher"
                value={form.teacher}
                onChange={handleChange}
                placeholder="e.g. Prof. Sharma"
                className={inputStyle}
              />
            </div>
          </div>

          <div className="flex gap-3">
            <button
              type="submit"
              disabled={saving}
              className="rounded-lg bg-indigo-600 text-white text-sm font-medium px-5 py-2 hover:bg-indigo-700 disabled:opacity-60"
            >
              {saving ? 'Saving...' : editingId ? 'Save changes' : 'Add class'}
            </button>
            <button
              type="button"
              onClick={closeForm}
              className="rounded-lg border border-slate-300 text-slate-700 text-sm px-5 py-2 hover:bg-slate-50"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {/* Day tabs */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {DAYS.map((d) => (
          <button
            key={d}
            onClick={() => setActiveDay(d)}
            className={`shrink-0 rounded-full px-4 py-2 text-sm font-medium ${
              activeDay === d
                ? 'bg-indigo-600 text-white'
                : 'bg-white text-slate-600 hover:bg-slate-50 shadow-sm'
            }`}
          >
            {d.slice(0, 3)}
            {countFor(d) > 0 && (
              <span
                className={`ml-2 rounded-full px-2 py-0.5 text-xs ${
                  activeDay === d ? 'bg-indigo-500' : 'bg-slate-100 text-slate-600'
                }`}
              >
                {countFor(d)}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Classes for the chosen day */}
      {dayClasses.length === 0 ? (
        <div className="bg-white rounded-2xl shadow-sm p-8 text-center text-slate-500">
          No classes on {activeDay}. Tap "+ Add class" to add one.
        </div>
      ) : (
        <ul className="space-y-3">
          {dayClasses.map((c) => (
            <li
              key={c._id}
              className="bg-white rounded-2xl shadow-sm p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
            >
              <div className="flex gap-4">
                <div className="text-sm font-semibold text-indigo-600 w-28 shrink-0">
                  {c.startTime} - {c.endTime}
                </div>
                <div>
                  <p className="font-semibold text-slate-800">{c.subject}</p>
                  <p className="text-sm text-slate-500">
                    {[c.room, c.teacher].filter(Boolean).join(' · ') || 'No room or teacher added'}
                  </p>
                </div>
              </div>

              <div className="flex gap-2">
                <button
                  onClick={() => openEdit(c)}
                  className="rounded-lg border border-slate-300 text-slate-700 text-sm px-3 py-1.5 hover:bg-slate-50"
                >
                  Edit
                </button>
                <button
                  onClick={() => handleDelete(c._id)}
                  className="rounded-lg border border-red-200 text-red-600 text-sm px-3 py-1.5 hover:bg-red-50"
                >
                  Delete
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}