import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api';
import { useAuth } from '../context/AuthContext';

const today = new Date().toLocaleDateString('en-US', { weekday: 'long' });

export default function Dashboard() {
  const { user } = useAuth();

  const [classes, setClasses] = useState([]);
  const [notices, setNotices] = useState([]);
  const [pending, setPending] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([
      api.get('/timetable'),
      api.get('/notices?limit=3'),
      api.get('/complaints/mine'),
    ])
      .then(([timetable, noticeList, complaints]) => {
        setClasses(timetable.data.filter((c) => c.day === today));
        setNotices(noticeList.data);
        setPending(complaints.data.filter((c) => c.status === 'pending').length);
      })
      .catch(() => setError('Could not load your dashboard. Is the backend running?'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <p className="text-slate-500">Loading your dashboard...</p>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">Hi, {user.name} 👋</h1>
        <p className="text-slate-500">
          {today}, {new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'long' })}
        </p>
      </div>

      {error && (
        <div className="rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm p-3">
          {error}
        </div>
      )}

      {/* Quick numbers */}
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-white rounded-2xl shadow-sm p-4">
          <p className="text-3xl font-bold text-indigo-600">{classes.length}</p>
          <p className="text-sm text-slate-500">Classes today</p>
        </div>
        <Link to="/complaints" className="bg-white rounded-2xl shadow-sm p-4 hover:shadow-md">
          <p className="text-3xl font-bold text-amber-500">{pending}</p>
          <p className="text-sm text-slate-500">Pending complaints</p>
        </Link>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Today's classes */}
        <section className="bg-white rounded-2xl shadow-sm p-5">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-semibold text-slate-800">Today's classes</h2>
            <Link to="/timetable" className="text-sm text-indigo-600 hover:underline">
              Full timetable
            </Link>
          </div>

          {classes.length === 0 ? (
            <p className="text-sm text-slate-500">No classes today. Enjoy! 🎉</p>
          ) : (
            <ul className="space-y-3">
              {classes.map((c) => (
                <li key={c._id} className="flex gap-3">
                  <div className="text-sm font-medium text-indigo-600 w-24 shrink-0">
                    {c.startTime} - {c.endTime}
                  </div>
                  <div>
                    <p className="font-medium text-slate-800">{c.subject}</p>
                    <p className="text-xs text-slate-500">
                      {[c.room, c.teacher].filter(Boolean).join(' · ')}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* Latest notices */}
        <section className="bg-white rounded-2xl shadow-sm p-5">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-semibold text-slate-800">Latest notices</h2>
            <Link to="/notices" className="text-sm text-indigo-600 hover:underline">
              See all
            </Link>
          </div>

          {notices.length === 0 ? (
            <p className="text-sm text-slate-500">No notices yet.</p>
          ) : (
            <ul className="space-y-3">
              {notices.map((n) => (
                <li key={n._id}>
                  <p className="font-medium text-slate-800">{n.title}</p>
                  <p className="text-sm text-slate-600 line-clamp-2">{n.body}</p>
                  <p className="text-xs text-slate-400 mt-1">
                    {new Date(n.createdAt).toLocaleDateString('en-IN')}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}