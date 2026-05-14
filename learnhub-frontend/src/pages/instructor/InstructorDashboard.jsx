import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { Plus, BookOpen, Users, Star, Edit, TrendingUp, Eye } from 'lucide-react';
import MainLayout from '../../components/layout/MainLayout';
import Spinner from '../../components/common/Spinner';
import useAuthStore from '../../store/authStore';
import { getMyCoursesApi } from '../../api/course.api';

export default function InstructorDashboard() {
  const { user } = useAuthStore();
  const { data: courses = [], isLoading } = useQuery({
    queryKey: ['instructor-courses'],
    queryFn:  () => getMyCoursesApi().then(r => r.data.data),
  });

  const totalStudents = courses.reduce((a, c) => a + parseInt(c.enrollment_count || 0), 0);
  const avgRating     = courses.length
    ? (courses.reduce((a, c) => a + parseFloat(c.avg_rating || 0), 0) / courses.length).toFixed(1)
    : '—';

  const stats = [
    { icon: BookOpen,   label: 'Total Courses',  value: courses.length, color: '#C9A84C' },
    { icon: Users,      label: 'Total Students', value: totalStudents,   color: '#818cf8' },
    { icon: Star,       label: 'Avg Rating',     value: avgRating,       color: '#f472b6' },
    { icon: TrendingUp, label: 'Published',      value: courses.filter(c => c.status === 'published').length, color: '#4ade80' },
  ];

  const statusStyle = {
    published: { bg: 'rgba(74,222,128,0.1)', color: '#4ade80', border: 'rgba(74,222,128,0.2)' },
    draft:     { bg: 'rgba(201,168,76,0.1)', color: '#C9A84C', border: 'rgba(201,168,76,0.2)' },
    archived:  { bg: 'rgba(139,155,180,0.1)', color: '#8B9BB4', border: 'rgba(139,155,180,0.2)' },
  };

  return (
    <MainLayout>
      <div className="flex items-start justify-between mb-10 animate-fade-up">
        <div>
          <p className="section-label mb-2">Instructor Panel</p>
          <h1 className="font-display text-4xl font-bold" style={{ color: '#EEF2FF' }}>
            Hello, <span className="gold-text">{user?.name?.split(' ')[0]}</span>
          </h1>
          <p className="mt-2 text-sm" style={{ color: '#8B9BB4' }}>Manage your courses and track performance</p>
        </div>
        <Link to="/instructor/courses/create" className="btn-primary">
          <Plus size={16} /> New Course
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
        {stats.map(({ icon: Icon, label, value, color }, i) => (
          <div key={label} className="stat-card animate-fade-up" style={{ animationDelay: `${i * 0.08}s`, opacity: 0 }}>
            <div className="w-10 h-10 rounded-xl flex items-center justify-center mb-4"
              style={{ background: `${color}15`, border: `1px solid ${color}30` }}>
              <Icon size={18} style={{ color }} />
            </div>
            <div className="font-display text-3xl font-bold mb-1" style={{ color: '#EEF2FF' }}>{value}</div>
            <div className="text-xs" style={{ color: '#8B9BB4' }}>{label}</div>
          </div>
        ))}
      </div>

      {/* Courses table */}
      <div className="animate-fade-up stagger-2">
        <h2 className="font-display text-xl font-semibold mb-5" style={{ color: '#EEF2FF' }}>Your Courses</h2>
        {isLoading ? <Spinner /> : (
          <div className="card overflow-hidden">
            <table className="w-full">
              <thead>
                <tr style={{ borderBottom: '1px solid #1E2A42' }}>
                  {['Course','Status','Students','Rating','Price','Actions'].map(h => (
                    <th key={h} className="px-5 py-4 text-left text-xs font-medium uppercase tracking-wider" style={{ color: '#8B9BB4' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {courses.map((course, i) => {
                  const s = statusStyle[course.status] || statusStyle.draft;
                  return (
                    <tr key={course.id} className="transition-colors duration-150" style={{ borderBottom: '1px solid #1E2A42' }}
                      onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.02)'}
                      onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                      <td className="px-5 py-4">
                        <div className="font-medium text-sm max-w-xs truncate" style={{ color: '#EEF2FF' }}>{course.title}</div>
                        <div className="text-xs mt-0.5" style={{ color: '#8B9BB4' }}>{course.total_lessons} lessons</div>
                      </td>
                      <td className="px-5 py-4">
                        <span className="inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-medium capitalize"
                          style={{ background: s.bg, color: s.color, border: `1px solid ${s.border}` }}>
                          {course.status}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-sm" style={{ color: '#EEF2FF' }}>{course.enrollment_count}</td>
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-1 text-sm">
                          <Star size={13} className="text-yellow-400 fill-yellow-400" />
                          <span style={{ color: '#EEF2FF' }}>{parseFloat(course.avg_rating).toFixed(1)}</span>
                        </div>
                      </td>
                      <td className="px-5 py-4 text-sm font-medium gold-text">
                        {parseFloat(course.price) === 0 ? 'Free' : `$${parseFloat(course.price).toFixed(2)}`}
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2">
                          <Link to={`/instructor/courses/${course.id}/edit`}
                            className="flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-lg transition-all duration-200"
                            style={{ background: 'rgba(201,168,76,0.1)', color: '#C9A84C', border: '1px solid rgba(201,168,76,0.2)' }}>
                            <Edit size={12} /> Edit
                          </Link>
                          <Link to={`/courses/${course.slug}`}
                            className="flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-lg transition-all duration-200"
                            style={{ background: 'rgba(139,155,180,0.1)', color: '#8B9BB4', border: '1px solid rgba(139,155,180,0.2)' }}>
                            <Eye size={12} /> View
                          </Link>
                        </div>
                      </td>
                    </tr>
                  );
                })}
                {courses.length === 0 && (
                  <tr><td colSpan={6} className="px-5 py-16 text-center">
                    <div className="flex flex-col items-center gap-3">
                      <div className="w-12 h-12 rounded-xl flex items-center justify-center"
                        style={{ background: '#141C2E', border: '1px solid #1E2A42' }}>
                        <BookOpen size={20} style={{ color: '#8B9BB4' }} />
                      </div>
                      <p className="text-sm" style={{ color: '#8B9BB4' }}>No courses yet</p>
                      <Link to="/instructor/courses/create" className="btn-primary text-sm">Create your first course</Link>
                    </div>
                  </td></tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </MainLayout>
  );
}