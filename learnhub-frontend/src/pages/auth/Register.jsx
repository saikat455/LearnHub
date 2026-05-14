import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { GraduationCap, Mail, Lock, User, ArrowRight, BookOpen, Mic } from 'lucide-react';
import { registerApi } from '../../api/auth.api';
import useAuthStore from '../../store/authStore';

export default function Register() {
  const { register, handleSubmit, formState: { errors } } = useForm();
  const [loading, setLoading] = useState(false);
  const [role, setRole] = useState('student');
  const { setAuth } = useAuthStore();
  const navigate = useNavigate();

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      const res = await registerApi({ ...data, role });
      setAuth(res.data.data.user, res.data.data.token);
      toast.success('Account created!');
      navigate(role === 'instructor' ? '/instructor/dashboard' : '/student/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    } finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-8" style={{ background: '#0A0F1E' }}>
      <div className="w-full max-w-md animate-fade-up">
        <Link to="/" className="flex items-center gap-2 mb-10">
          <div className="w-8 h-8 rounded-lg flex items-center justify-center"
            style={{ background: 'linear-gradient(135deg, #C9A84C, #E8C97A)' }}>
            <GraduationCap size={15} color="#0A0F1E" />
          </div>
          <span className="font-display font-bold text-lg" style={{ color: '#EEF2FF' }}>
            Learn<span className="gold-text">Hub</span>
          </span>
        </Link>

        <h1 className="font-display text-3xl font-bold mb-2" style={{ color: '#EEF2FF' }}>Create your account</h1>
        <p className="text-sm mb-8" style={{ color: '#8B9BB4' }}>Join thousands of learners and instructors</p>

        {/* Role toggle */}
        <div className="flex gap-3 mb-6 p-1 rounded-xl" style={{ background: '#141C2E', border: '1px solid #1E2A42' }}>
          {[
            { value: 'student',    label: 'I want to Learn',  icon: BookOpen },
            { value: 'instructor', label: 'I want to Teach',  icon: Mic },
          ].map(({ value, label, icon: Icon }) => (
            <button key={value} type="button" onClick={() => setRole(value)}
              className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-medium transition-all duration-200"
              style={role === value
                ? { background: 'linear-gradient(135deg, #C9A84C, #E8C97A)', color: '#0A0F1E' }
                : { color: '#8B9BB4' }}>
              <Icon size={14} /> {label}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1.5" style={{ color: '#8B9BB4' }}>Full Name</label>
            <div className="relative">
              <User size={15} className="absolute left-4 top-1/2 -translate-y-1/2" style={{ color: '#8B9BB4' }} />
              <input {...register('name', { required: 'Required' })} className="input-field pl-11" placeholder="John Doe" />
            </div>
            {errors.name && <p className="text-red-400 text-xs mt-1">{errors.name.message}</p>}
          </div>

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
              <input {...register('password', { required: 'Required', minLength: { value: 6, message: 'Min 6 characters' } })}
                type="password" className="input-field pl-11" placeholder="••••••••" />
            </div>
            {errors.password && <p className="text-red-400 text-xs mt-1">{errors.password.message}</p>}
          </div>

          <button type="submit" disabled={loading} className="btn-primary w-full py-3 mt-2">
            {loading ? 'Creating account...' : <><span>Create Account</span><ArrowRight size={15} /></>}
          </button>
        </form>

        <p className="text-center text-sm mt-8" style={{ color: '#8B9BB4' }}>
          Already have an account?{' '}
          <Link to="/login" className="font-medium hover:underline" style={{ color: '#C9A84C' }}>Sign in</Link>
        </p>
      </div>
    </div>
  );
}