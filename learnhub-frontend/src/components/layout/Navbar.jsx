import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { LogOut, BookOpen, LayoutDashboard, User, Menu, X, GraduationCap } from 'lucide-react';
import useAuthStore from '../../store/authStore';

export default function Navbar() {
  const { user, logout } = useAuthStore();
  const navigate  = useNavigate();
  const location  = useLocation();
  const [open, setOpen] = useState(false);

  const handleLogout = () => { logout(); navigate('/login'); };

  const isActive = (path) => location.pathname === path;

  return (
    <nav style={{ background: 'rgba(10,15,30,0.85)', borderBottom: '1px solid #1E2A42', backdropFilter: 'blur(20px)' }}
      className="sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">

          {/* Logo */}
          <Link to="/" className="flex items-center gap-2.5 group">
            <div className="w-8 h-8 rounded-lg flex items-center justify-center transition-all duration-300 group-hover:scale-110"
              style={{ background: 'linear-gradient(135deg, #C9A84C, #E8C97A)' }}>
              <GraduationCap size={16} color="#0A0F1E" strokeWidth={2.5} />
            </div>
            <span className="font-display font-700 text-lg tracking-tight" style={{ color: '#EEF2FF' }}>
              Learn<span className="gold-text">Hub</span>
            </span>
          </Link>

          {/* Desktop nav */}
          <div className="hidden md:flex items-center gap-1">
            <Link to="/courses" className={`nav-link ${isActive('/courses') ? 'active' : ''}`}>Browse</Link>

            {user?.role === 'instructor' && (
              <Link to="/instructor/dashboard" className={`nav-link flex items-center gap-1.5 ${isActive('/instructor/dashboard') ? 'active' : ''}`}>
                <LayoutDashboard size={14} /> Dashboard
              </Link>
            )}
            {user?.role === 'student' && (
              <Link to="/student/dashboard" className={`nav-link flex items-center gap-1.5 ${isActive('/student/dashboard') ? 'active' : ''}`}>
                <BookOpen size={14} /> My Learning
              </Link>
            )}
          </div>

          {/* Right side */}
          <div className="hidden md:flex items-center gap-3">
            {user ? (
              <>
                <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid #1E2A42' }}>
                  <div className="w-6 h-6 rounded-lg flex items-center justify-center text-xs font-semibold"
                    style={{ background: 'linear-gradient(135deg, #C9A84C, #E8C97A)', color: '#0A0F1E' }}>
                    {user.name?.[0]?.toUpperCase()}
                  </div>
                  <span className="text-sm" style={{ color: '#EEF2FF' }}>{user.name?.split(' ')[0]}</span>
                  <span className="badge text-xs">{user.role}</span>
                </div>
                <button onClick={handleLogout} className="btn-ghost text-sm flex items-center gap-1.5" style={{ color: '#8B9BB4' }}>
                  <LogOut size={14} /> Logout
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="btn-ghost">Sign in</Link>
                <Link to="/register" className="btn-primary">Get Started</Link>
              </>
            )}
          </div>

          {/* Mobile toggle */}
          <button onClick={() => setOpen(!open)} className="md:hidden btn-ghost p-2">
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>

        {/* Mobile menu */}
        {open && (
          <div className="md:hidden pb-4 pt-2 space-y-1 animate-fade-in">
            <Link to="/courses" onClick={() => setOpen(false)} className="nav-link block">Browse Courses</Link>
            {user?.role === 'instructor' && <Link to="/instructor/dashboard" onClick={() => setOpen(false)} className="nav-link block">Dashboard</Link>}
            {user?.role === 'student'    && <Link to="/student/dashboard"    onClick={() => setOpen(false)} className="nav-link block">My Learning</Link>}
            {user ? (
              <button onClick={handleLogout} className="nav-link w-full text-left flex items-center gap-2">
                <LogOut size={14} /> Logout
              </button>
            ) : (
              <div className="flex gap-2 pt-2">
                <Link to="/login"    onClick={() => setOpen(false)} className="btn-secondary flex-1 justify-center">Sign in</Link>
                <Link to="/register" onClick={() => setOpen(false)} className="btn-primary flex-1 justify-center">Get Started</Link>
              </div>
            )}
          </div>
        )}
      </div>
    </nav>
  );
}