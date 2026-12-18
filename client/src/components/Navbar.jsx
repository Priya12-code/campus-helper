import { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const LINKS = [
  { to: '/', label: 'Home', end: true },
  { to: '/timetable', label: 'Timetable' },
  { to: '/notes', label: 'Notes' },
  { to: '/complaints', label: 'Complaints' },
  { to: '/notices', label: 'Notices' },
];

export default function Navbar() {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);

  const links = user?.role === 'admin' ? [...LINKS, { to: '/admin', label: 'Admin' }] : LINKS;

  const linkStyle = ({ isActive }) =>
    `block px-3 py-2 rounded-lg text-sm font-medium ${
      isActive ? 'bg-indigo-100 text-indigo-700' : 'text-slate-600 hover:bg-slate-100'
    }`;

  return (
    <nav className="bg-white shadow-sm sticky top-0 z-10">
      <div className="max-w-5xl mx-auto px-4 h-14 flex items-center justify-between">
        <span className="font-bold text-indigo-600">🏫 Campus Helper</span>

        {/* Desktop links */}
        <div className="hidden md:flex items-center gap-1">
          {links.map((l) => (
            <NavLink key={l.to} to={l.to} end={l.end} className={linkStyle}>
              {l.label}
            </NavLink>
          ))}
        </div>

        <div className="hidden md:flex items-center gap-3">
          <span className="text-sm text-slate-500">{user?.name}</span>
          <button
            onClick={logout}
            className="text-sm rounded-lg bg-slate-800 text-white px-3 py-1.5 hover:bg-slate-900"
          >
            Log out
          </button>
        </div>

        {/* Phone menu button */}
        <button
          onClick={() => setOpen(!open)}
          className="md:hidden text-2xl text-slate-700"
          aria-label="Menu"
        >
          {open ? '✕' : '☰'}
        </button>
      </div>

      {/* Phone menu */}
      {open && (
        <div className="md:hidden border-t border-slate-200 px-4 py-3 space-y-1">
          {links.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              end={l.end}
              className={linkStyle}
              onClick={() => setOpen(false)}
            >
              {l.label}
            </NavLink>
          ))}
          <div className="pt-2 flex items-center justify-between">
            <span className="text-sm text-slate-500">{user?.name}</span>
            <button
              onClick={logout}
              className="text-sm rounded-lg bg-slate-800 text-white px-3 py-1.5"
            >
              Log out
            </button>
          </div>
        </div>
      )}
    </nav>
  );
}