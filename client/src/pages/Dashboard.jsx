import { useAuth } from '../context/AuthContext';

export default function Dashboard() {
  const { user, logout } = useAuth();

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-slate-100 p-6 text-center">
      <h1 className="text-3xl font-bold text-indigo-600">Hi, {user.name} 👋</h1>
      <p className="mt-2 text-slate-600">
        {user.email} · role: {user.role}
      </p>
      <button
        onClick={logout}
        className="mt-6 rounded-lg bg-slate-800 text-white px-5 py-2 hover:bg-slate-900"
      >
        Log out
      </button>
    </div>
  );
}