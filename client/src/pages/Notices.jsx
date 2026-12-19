import { useEffect, useState } from 'react';
import api from '../api';

export default function Notices() {
  const [notices, setNotices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get('/notices')
      .then((res) => setNotices(res.data))
      .catch(() => setError('Could not load notices. Is the backend running?'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <p className="text-slate-500">Loading notices...</p>;

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-bold text-slate-800">📢 Notice Board</h1>

      {error && (
        <div className="rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm p-3">
          {error}
        </div>
      )}

      {notices.length === 0 && !error ? (
        <div className="bg-white rounded-2xl shadow-sm p-8 text-center text-slate-500">
          No notices yet. Check back later!
        </div>
      ) : (
        <ul className="space-y-4">
          {notices.map((n) => (
            <li key={n._id} className="bg-white rounded-2xl shadow-sm p-5">
              <h2 className="font-semibold text-slate-800">{n.title}</h2>
              <p className="text-sm text-slate-600 mt-2 whitespace-pre-line">{n.body}</p>
              <p className="text-xs text-slate-400 mt-3">
                Posted by {n.postedBy?.name || 'Admin'} ·{' '}
                {new Date(n.createdAt).toLocaleDateString('en-IN', {
                  day: 'numeric',
                  month: 'long',
                  year: 'numeric',
                })}
              </p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}