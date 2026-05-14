import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { GraduationCap, Mail, Lock, ArrowRight } from 'lucide-react';
import { loginApi } from '../../api/auth.api';
import useAuthStore from '../../store/authStore';

export default function Login() {
  const { register, handleSubmit, formState: { errors } } = useForm();
  const [loading, setLoading] = useState(false);
  const { setAuth } = useAuthStore();
  const navigate = useNavigate();

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      const res = await loginApi(data);
      setAuth(res.data.data.user, res.data.data.token);
      toast.success('Welcome back!');
      navigate(res.data.data.user.role === 'instructor' ? '/instructor/dashboard' : '/student/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed');
    } finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen flex" style={{ background: '#0A0F1E' }}>
      {/* Left panel */}
      <div className="hidden lg:flex lg:w-1/2 relative flex-col justify-between p-12"
        style={{ background: 'linear-gradient(135deg, #0D1525 0%, #141C2E 100%)', borderRight: '1px solid #1E2A42' }}>
        <div className="absolute inset-0 pointer-events-none"
          style={{ background: 'radial-gradient(ellipse at 30% 50%, rgba(201,168,76,0.06) 0%, transparent 60%)' }} />
        <Link to="/" className="relative flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl flex items-center justify-center"
            style={{ background: 'linear-gradient(135deg, #C9A84C, #E8C97A)' }}>
            <GraduationCap size={18} color="#0A0F1E" strokeWidth={2.5} />
          </div>
          <span className="font-display font-bold text-xl" style={{ color: '#EEF2FF' }}>
            Learn<span className="gold-text">Hub</span>
          </span>
        </Link>

        <div className="relative">
          <h2 className="font-display text-4xl font-bold mb-4" style={{ color: '#EEF2FF' }}>
            Continue your<br /><span className="gold-text">learning journey</span>
          </h2>
          <p className="text-base leading-relaxed" style={{ color: '#8B9BB4' }}>
            Access your courses, track your progress, and connect with your learning community.
          </p>
        </div>

        <div className="relative grid grid-cols-2 gap-4">
          {[['10K+','Students'],['500+','Courses'],['4.9★','Rating'],['98%','Satisfaction']].map(([v,l]) => (
            <div key={l} className="rounded-xl p-4" style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid #1E2A42' }}>
              <div className="font-display text-xl font-bold gold-text">{v}</div>
              <div className="text-xs mt-0.5" style={{ color: '#8B9BB4' }}>{l}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Right panel */}
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="w-full max-w-md animate-fade-up">
          <div className="lg:hidden flex items-center gap-2 mb-10">
            <div className="w-8 h-8 rounded-lg flex items-center justify-center"
              style={{ background: 'linear-gradient(135deg, #C9A84C, #E8C97A)' }}>
              <GraduationCap size={15} color="#0A0F1E" />
            </div>
            <span className="font-display font-bold text-lg" style={{ color: '#EEF2FF' }}>
              Learn<span className="gold-text">Hub</span>
            </span>
          </div>

          <h1 className="font-display text-3xl font-bold mb-2" style={{ color: '#EEF2FF' }}>Welcome back</h1>
          <p className="text-sm mb-8" style={{ color: '#8B9BB4' }}>Sign in to continue learning</p>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1.5" style={{ color: '#8B9BB4' }}>Email</label>
              <div className="relative">
                <Mail size={15} className="absolute left-4 top-1/2 -translate-y-1/2" style={{ color: '#8B9BB4' }} />
                <input {...register('email', { required: 'Required' })} type="email" className="input-field pl-11" placeholder="you@example.com" />
              </div>
              {errors.email && <p className="text-red-400 text-xs mt-1">{errors.email.message}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium mb-1.5" style={{ color: '#8B9BB4' }}>Password</label>
              <div className="relative">
                <Lock size={15} className="absolute left-4 top-1/2 -translate-y-1/2" style={{ color: '#8B9BB4' }} />
                <input {...register('password', { required: 'Required' })} type="password" className="input-field pl-11" placeholder="••••••••" />
              </div>
              {errors.password && <p className="text-red-400 text-xs mt-1">{errors.password.message}</p>}
            </div>

            <button type="submit" disabled={loading} className="btn-primary w-full py-3 mt-2">
              {loading ? 'Signing in...' : <><span>Sign In</span><ArrowRight size={15} /></>}
            </button>
          </form>

          <p className="text-center text-sm mt-8" style={{ color: '#8B9BB4' }}>
            Don't have an account?{' '}
            <Link to="/register" className="font-medium hover:underline" style={{ color: '#C9A84C' }}>Create one free</Link>
          </p>
        </div>
      </div>
    </div>
  );
}