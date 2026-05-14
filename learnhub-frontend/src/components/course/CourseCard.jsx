import { Link } from 'react-router-dom';
import { Users, Clock, Star, BookOpen } from 'lucide-react';

export default function CourseCard({ course }) {
  return (
    <Link to={`/courses/${course.slug}`} className="card-hover block group">
      <div className="aspect-video rounded-t-2xl overflow-hidden relative" style={{ background: '#141C2E' }}>
        {course.thumbnail ? (
  <img src={`http://localhost:5000/${course.thumbnail}`} alt={course.title}
    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
) : (
  <div className="w-full h-full flex flex-col items-center justify-center gap-2"
    style={{ background: 'linear-gradient(135deg, #0D1525, #141C2E)' }}>
    <BookOpen size={28} style={{ color: '#2A3550' }} />
    <span className="text-xs" style={{ color: '#2A3550' }}>No preview</span>
  </div>
)}
        <div className="absolute top-3 left-3">
          <span className="badge text-xs">{course.level}</span>
        </div>
      </div>

      <div className="p-5">
        <h3 className="font-display font-semibold text-sm leading-snug line-clamp-2 mb-1" style={{ color: '#EEF2FF' }}>
          {course.title}
        </h3>
        <p className="text-xs mb-3" style={{ color: '#8B9BB4' }}>{course.instructor_name}</p>

        <div className="flex items-center gap-3 text-xs mb-4" style={{ color: '#8B9BB4' }}>
          <span className="flex items-center gap-1">
            <Star size={11} className="text-yellow-400 fill-yellow-400" />
            <span style={{ color: '#EEF2FF' }}>{parseFloat(course.avg_rating).toFixed(1)}</span>
            <span>({course.review_count})</span>
          </span>
          <span className="flex items-center gap-1"><Users size={11} />{course.enrollment_count}</span>
          <span className="flex items-center gap-1"><Clock size={11} />{Math.round(course.total_duration / 60)}h</span>
        </div>

        <div className="flex items-center justify-between pt-3" style={{ borderTop: '1px solid #1E2A42' }}>
          <span className="font-display font-bold text-base gold-text">
            {parseFloat(course.price) === 0 ? 'Free' : `$${parseFloat(course.price).toFixed(2)}`}
          </span>
          <span className="text-xs transition-all duration-200 group-hover:translate-x-1" style={{ color: '#C9A84C' }}>
            View →
          </span>
        </div>
      </div>
    </Link>
  );
}