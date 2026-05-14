import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { BookOpen, Clock, CheckCircle, ArrowRight, TrendingUp } from 'lucide-react';
import MainLayout from '../../components/layout/MainLayout';
import Spinner from '../../components/common/Spinner';
import useAuthStore from '../../store/authStore';
import { getMyEnrollmentsApi } from '../../api/enrollment.api';

export default function StudentDashboard() {
  const { user } = useAuthStore();
  const { data, isLoading } = useQuery({
    queryKey: ['my-enrollments'],
    queryFn:  () => getMyEnrollmentsApi().then(r => r.data.data),
  });

  const stats = [
    { icon: BookOpen,    label: 'Enrolled',    value: data?.length || 0, color: '#C9A84C' },
    { icon: TrendingUp,  label: 'In Progress',  value: data?.filter(e => !e.completed_at && parseFloat(e.progress_percent) > 0).length || 0, color: '#818cf8' },
    { icon: CheckCircle, label: 'Completed',   value: data?.filter(e => e.completed_at).length || 0, color: '#4ade80' },
    { icon: Clock,       label: 'Hours Spent', value: `${data?.reduce((a, e) => a + Math.round(e.total_duration / 3600), 0) || 0}h`, color: '#f472b6' },
  ];

  return (
    <MainLayout>
      {/* Header */}
      <div className="mb-10 animate-fade-up">
        <p className="section-label mb-2">Dashboard</p>
        <h1 className="font-display text-4xl font-bold" style={{ color: '#EEF2FF' }}>
          Welcome back, <span className="gold-text">{user?.name?.split(' ')[0]}</span> 👋
        </h1>
        <p className="mt-2 text-sm" style={{ color: '#8B9BB4' }}>Continue where you left off</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
        {stats.map(({ icon: Icon, label, value, color }, i) => (
          <div key={label} className="stat-card animate-fade-up" style={{ animationDelay: `${i * 0.08}s`, opacity: 0 }}>
            <div className="flex items-center justify-between mb-4">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center"
                style={{ background: `${color}15`, border: `1px solid ${color}30` }}>
                <Icon size={18} style={{ color }} />
              </div>
            </div>
            <div className="font-display text-3xl font-bold mb-1" style={{ color: '#EEF2FF' }}>{value}</div>
            <div className="text-xs" style={{ color: '#8B9BB4' }}>{label}</div>
          </div>
        ))}
      </div>

      {/* Courses */}
      <div className="flex items-center justify-between mb-6">
        <h2 className="font-display text-xl font-semibold" style={{ color: '#EEF2FF' }}>My Courses</h2>
        <Link to="/courses" className="btn-ghost text-sm flex items-center gap-1">
          Browse more <ArrowRight size={13} />
        </Link>
      </div>

      {isLoading ? <Spinner /> : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {data?.map((enrollment, i) => (
            <Link key={enrollment.id} to={`/learn/${enrollment.course_id}`}
              className="card-hover block group animate-fade-up"
              style={{ animationDelay: `${i * 0.07}s`, opacity: 0 }}>
              <div className="aspect-video rounded-t-2xl overflow-hidden relative" style={{ background: '#0D1525' }}>
                {enrollment.thumbnail ? (
  <img src={`http://localhost:5000/${enrollment.thumbnail}`} alt={enrollment.title}
    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
) : (
  <div className="w-full h-full flex flex-col items-center justify-center gap-1.5"
    style={{ background: 'linear-gradient(135deg, #0D1525, #141C2E)' }}>
    <BookOpen size={24} style={{ color: '#2A3550' }} />
    <span className="text-xs" style={{ color: '#2A3550' }}>No preview</span>
  </div>
)}
                <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                  style={{ background: 'rgba(10,15,30,0.7)' }}>
                  <div className="flex items-center gap-2 px-4 py-2 rounded-xl font-medium text-sm"
                    style={{ background: 'linear-gradient(135deg, #C9A84C, #E8C97A)', color: '#0A0F1E' }}>
                    Continue <ArrowRight size={13} />
                  </div>
                </div>
              </div>
              <div className="p-4">
                <h3 className="font-display font-semibold text-sm line-clamp-1 mb-1" style={{ color: '#EEF2FF' }}>{enrollment.title}</h3>
                <p className="text-xs mb-3" style={{ color: '#8B9BB4' }}>{enrollment.instructor_name}</p>
                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs" style={{ color: '#8B9BB4' }}>
                    <span>Progress</span>
                    <span style={{ color: '#C9A84C' }}>{enrollment.progress_percent}%</span>
                  </div>
                  <div className="progress-bar">
                    <div className="progress-fill" style={{ width: `${enrollment.progress_percent}%` }} />
                  </div>
                </div>
              </div>
            </Link>
          ))}

          {data?.length === 0 && (
            <div className="col-span-3 text-center py-20">
              <div className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4"
                style={{ background: '#141C2E', border: '1px solid #1E2A42' }}>
                <BookOpen size={26} style={{ color: '#8B9BB4' }} />
              </div>
              <p className="font-display text-lg font-semibold mb-2" style={{ color: '#EEF2FF' }}>No courses yet</p>
              <p className="text-sm mb-6" style={{ color: '#8B9BB4' }}>Browse our catalog and enroll in your first course</p>
              <Link to="/courses" className="btn-primary">Browse Courses</Link>
            </div>
          )}
        </div>
      )}
    </MainLayout>
  );
}