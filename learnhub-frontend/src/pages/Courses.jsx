import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Search, SlidersHorizontal } from 'lucide-react';
import MainLayout from '../components/layout/MainLayout';
import CourseCard from '../components/course/CourseCard';
import Spinner from '../components/common/Spinner';
import { getCoursesApi } from '../api/course.api';

export default function Courses() {
  const [search, setSearch] = useState('');
  const [level,  setLevel]  = useState('');
  const [page,   setPage]   = useState(1);

  const { data, isLoading } = useQuery({
    queryKey: ['courses', search, level, page],
    queryFn:  () => getCoursesApi({ search, level, page, limit: 12 }).then(r => r.data.data),
    keepPreviousData: true,
  });

  const levels = ['All Levels', 'beginner', 'intermediate', 'advanced'];

  return (
    <MainLayout>
      {/* Header */}
      <div className="mb-10">
        <p className="section-label mb-2">Explore</p>
        <h1 className="font-display text-4xl font-bold mb-8" style={{ color: '#EEF2FF' }}>
          Browse Courses
        </h1>

        <div className="flex gap-3 flex-wrap">
          <div className="relative flex-1 min-w-64">
            <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2" style={{ color: '#8B9BB4' }} />
            <input
              type="text"
              placeholder="Search courses..."
              value={search}
              onChange={e => { setSearch(e.target.value); setPage(1); }}
              className="input-field pl-11"
            />
          </div>
          <div className="flex items-center gap-2 p-1 rounded-xl" style={{ background: '#141C2E', border: '1px solid #1E2A42' }}>
            <SlidersHorizontal size={14} className="ml-2" style={{ color: '#8B9BB4' }} />
            {levels.map(l => (
              <button
                key={l}
                onClick={() => { setLevel(l === 'All Levels' ? '' : l); setPage(1); }}
                className="px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 capitalize"
                style={
                  (l === 'All Levels' && !level) || l === level
                    ? { background: 'linear-gradient(135deg, #C9A84C, #E8C97A)', color: '#0A0F1E' }
                    : { color: '#8B9BB4' }
                }
              >
                {l}
              </button>
            ))}
          </div>
        </div>
      </div>

      {isLoading ? <Spinner /> : (
        <>
          {data?.total > 0 && (
            <p className="text-sm mb-6" style={{ color: '#8B9BB4' }}>
              Showing <span style={{ color: '#EEF2FF' }}>{data.total}</span> courses
            </p>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {data?.courses?.map((course, i) => (
              <div key={course.id} className="animate-fade-up" style={{ animationDelay: `${i * 0.05}s`, opacity: 0 }}>
                <CourseCard course={course} />
              </div>
            ))}
          </div>

          {data?.courses?.length === 0 && (
            <div className="text-center py-24">
              <div className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4"
                style={{ background: '#141C2E', border: '1px solid #1E2A42' }}>
                <Search size={24} style={{ color: '#8B9BB4' }} />
              </div>
              <p className="font-display text-lg font-semibold mb-2" style={{ color: '#EEF2FF' }}>No courses found</p>
              <p className="text-sm" style={{ color: '#8B9BB4' }}>Try a different keyword or filter</p>
            </div>
          )}

          {data?.totalPages > 1 && (
            <div className="flex justify-center gap-2 mt-12">
              {Array.from({ length: data.totalPages }).map((_, i) => (
                <button key={i} onClick={() => setPage(i + 1)}
                  className="w-10 h-10 rounded-xl text-sm font-medium transition-all duration-200"
                  style={page === i + 1
                    ? { background: 'linear-gradient(135deg, #C9A84C, #E8C97A)', color: '#0A0F1E' }
                    : { background: '#141C2E', color: '#8B9BB4', border: '1px solid #1E2A42' }}>
                  {i + 1}
                </button>
              ))}
            </div>
          )}
        </>
      )}
    </MainLayout>
  );
}