import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  LayoutDashboard, Package, BarChart3, LogOut,
  Store, ShieldCheck, ChevronRight,
} from 'lucide-react';

const ownerLinks = [
  { to: '/dashboard',   icon: LayoutDashboard, label: 'Bosh sahifa',  color: '#A855F7' },
  { to: '/products',    icon: Package,          label: 'Mahsulotlar',  color: '#06B6D4' },
  { to: '/statistics',  icon: BarChart3,        label: 'Statistika',   color: '#10B981' },
];

export default function Sidebar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate(user?.role === 'admin' ? '/admin/login' : '/login');
  }

  const daysLeft = user?.license_expires_at
    ? Math.max(0, Math.ceil((new Date(user.license_expires_at) - new Date()) / 86400000))
    : null;

  return (
    <aside
      className="w-64 flex flex-col h-screen sticky top-0 shrink-0"
      style={{
        background: 'rgba(10, 8, 25, 0.95)',
        borderRight: '1px solid rgba(255,255,255,0.06)',
        backdropFilter: 'blur(20px)',
      }}
    >
      {/* Brand */}
      <div className="p-5 pb-4" style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
        <div className="flex items-center gap-3">
          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
            style={{
              background: 'linear-gradient(135deg, #7C3AED, #06B6D4)',
              boxShadow: '0 4px 15px rgba(124,58,237,0.4)',
            }}
          >
            {user?.role === 'admin'
              ? <ShieldCheck size={18} className="text-white" />
              : <Store size={18} className="text-white" />
            }
          </div>
          <div className="min-w-0">
            <p className="text-sm font-bold text-white truncate leading-tight">
              {user?.role === 'admin' ? 'Admin Panel' : user?.store_name}
            </p>
            <p className="text-xs text-slate-500 truncate mt-0.5">@{user?.username}</p>
          </div>
        </div>
      </div>

      {/* Nav links */}
      <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
        {user?.role === 'admin' ? (
          <SideLink
            to="/admin"
            icon={LayoutDashboard}
            label="Magazin Egalari"
            color="#A855F7"
          />
        ) : (
          ownerLinks.map(link => (
            <SideLink key={link.to} {...link} />
          ))
        )}
      </nav>

      {/* License badge */}
      {user?.role === 'owner' && daysLeft !== null && (
        <div className="mx-3 mb-2 p-3 rounded-xl" style={{
          background: daysLeft <= 7
            ? 'rgba(239,68,68,0.1)'
            : 'rgba(255,255,255,0.03)',
          border: `1px solid ${daysLeft <= 7 ? 'rgba(239,68,68,0.25)' : 'rgba(255,255,255,0.06)'}`,
        }}>
          <p className="text-xs text-slate-500 mb-0.5">Litsenziya</p>
          <p className={`text-sm font-bold ${daysLeft <= 7 ? 'text-red-400' : daysLeft <= 30 ? 'text-amber-400' : 'text-emerald-400'}`}>
            {daysLeft} kun qoldi
          </p>
          <div className="mt-2 h-1 rounded-full" style={{ background: 'rgba(255,255,255,0.07)' }}>
            <div
              className="h-1 rounded-full transition-all"
              style={{
                width: `${Math.min(100, (daysLeft / (user.license_duration_days || 30)) * 100)}%`,
                background: daysLeft <= 7
                  ? 'linear-gradient(90deg,#EF4444,#F87171)'
                  : 'linear-gradient(90deg,#7C3AED,#06B6D4)',
              }}
            />
          </div>
        </div>
      )}

      {/* Logout */}
      <div className="p-3" style={{ borderTop: '1px solid rgba(255,255,255,0.06)' }}>
        <button
          onClick={handleLogout}
          className="flex items-center gap-3 w-full px-3 py-2.5 rounded-xl text-sm
                     text-slate-400 transition-all duration-200 group"
          style={{ background: 'transparent' }}
          onMouseEnter={e => {
            e.currentTarget.style.background = 'rgba(239,68,68,0.1)';
            e.currentTarget.style.color = '#FCA5A5';
          }}
          onMouseLeave={e => {
            e.currentTarget.style.background = 'transparent';
            e.currentTarget.style.color = '';
          }}
        >
          <LogOut size={16} />
          <span className="font-medium">Chiqish</span>
        </button>
      </div>
    </aside>
  );
}

function SideLink({ to, icon: Icon, label, color }) {
  return (
    <NavLink
      to={to}
      end={to === '/admin'}
      className="block"
    >
      {({ isActive }) => (
        <div
          className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium
                     transition-all duration-200 group relative"
          style={{
            background: isActive ? `${color}18` : 'transparent',
            color: isActive ? color : '#64748B',
            border: isActive ? `1px solid ${color}28` : '1px solid transparent',
          }}
        >
          {isActive && (
            <div
              className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-5 rounded-r-full"
              style={{ background: color }}
            />
          )}
          <Icon size={17} style={{ color: isActive ? color : undefined }} />
          <span>{label}</span>
          {isActive && (
            <ChevronRight size={13} className="ml-auto opacity-50" style={{ color }} />
          )}
        </div>
      )}
    </NavLink>
  );
}
