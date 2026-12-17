import { useEffect, useState } from 'react';
import api from './api';

export default function App() {
  const [status, setStatus] = useState('Checking server...');

  useEffect(() => {
    api
      .get('/notices')
      .then(() => setStatus('Connected to backend ✅'))
      .catch((err) =>
        setStatus(
          err.response
            ? 'Backend reachable ✅ (it asked for login, which is expected)'
            : 'Cannot reach backend ❌ - is the server running?'
        )
      );
  }, []);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-slate-100 p-6">
      <h1 className="text-3xl font-bold text-indigo-600">🏫 Campus Helper</h1>
      <p className="mt-4 text-slate-700">{status}</p>
    </div>
  );
}