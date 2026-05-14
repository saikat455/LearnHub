import { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Clock, Users, Star, BookOpen, Lock, Play, ChevronDown, ChevronUp, ArrowLeft } from 'lucide-react';
import toast from 'react-hot-toast';
import MainLayout from '../components/layout/MainLayout';
import Spinner from '../components/common/Spinner';
import StarRating from '../components/common/StarRating';
import { getCourseApi } from '../api/course.api';
import { getLessonsApi } from '../api/lesson.api';
import { enrollApi, checkEnrollmentApi } from '../api/enrollment.api';
import { getReviewsApi } from '../api/review.api';
import useAuthStore from '../store/authStore';

export default function CourseDetail() {
  const { slug } = useParams();
  const { user }  = useAuthStore();
  const navigate  = useNavigate();
  const queryClient = useQueryClient();
  const [showAllLessons, setShowAllLessons] = useState(false);

  const { data: course, isLoading } = useQuery({
    queryKey: ['course', slug],
    queryFn:  () => getCourseApi(slug).then(r => r.data.data),
  });

  const { data: lessons = [] } = useQuery({
    queryKey: ['lessons', course?.id],
    queryFn:  () => getLessonsApi(course.id).then(r => r.data.data),
    enabled:  !!course?.id,
  });

  const { data: reviewData } = useQuery({
    queryKey: ['reviews', course?.id],
    queryFn:  () => getReviewsApi(course.id).then(r => r.data.data),
    enabled:  !!course?.id,
  });

  const { data: enrollmentStatus } = useQuery({
    queryKey: ['enrollment-check', course?.id],
    queryFn:  () => checkEnrollmentApi(course.id).then(r => r.data.data),
    enabled:  !!course?.id && !!user,
  });

  const enrollMutation = useMutation({
    mutationFn: () => enrollApi(course.id),
    onSuccess: () => {
      toast.success('Enrolled successfully!');
      queryClient.invalidateQueries(['enrollment-check', course.id]);
      navigate('/student/dashboard');
    },
    onError: (err) => toast.error(err.response?.data?.message || 'Enrollment failed'),
  });

  const handleEnroll = () => {
    if (!user) { navigate('/login'); return; }
    enrollMutation.mutate();
  };

  const visibleLessons = showAllLessons ? lessons : lessons.slice(0, 5);

  if (isLoading) return <MainLayout><Spinner /></MainLayout>;
  if (!course)   return (
    <MainLayout>
      <div className="text-center py-24">
        <p className="font-display text-xl font-semibold mb-2" style={{ color: '#EEF2FF' }}>Course not found</p>
        <Link to="/courses" className="btn-secondary mt-4 inline-flex">← Back to courses</Link>
      </div>
    </MainLayout>
  );

  const isEnrolled   = enrollmentStatus?.enrolled;
  const isInstructor = user?.id === course.instructor_id || user?.role === 'admin';

  const starCounts = {
    5: parseInt(reviewData?.summary?.five_star  || 0),
    4: parseInt(reviewData?.summary?.four_star  || 0),
    3: parseInt(reviewData?.summary?.three_star || 0),
    2: parseInt(reviewData?.summary?.two_star   || 0),
    1: parseInt(reviewData?.summary?.one_star   || 0),
  };

  return (
    <MainLayout>
      {/* Back */}
      <button onClick={() => navigate(-1)} className="btn-ghost flex items-center gap-2 mb-6 text-sm">
        <ArrowLeft size={15} /> Back
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

        {/* ── Left column ── */}
        <div className="lg:col-span-2 space-y-6">

          {/* Hero info */}
          <div className="animate-fade-up">
            <span className="badge mb-3 inline-flex">{course.level}</span>
            <h1 className="font-display text-3xl font-bold leading-tight mb-3" style={{ color: '#EEF2FF' }}>
              {course.title}
            </h1>
            <p className="text-sm leading-relaxed mb-5" style={{ color: '#8B9BB4' }}>{course.description}</p>

            <div className="flex flex-wrap items-center gap-5 text-sm mb-4" style={{ color: '#8B9BB4' }}>
              <span className="flex items-center gap-1.5">
                <Star size={15} className="text-yellow-400 fill-yellow-400" />
                <strong style={{ color: '#EEF2FF' }}>{parseFloat(course.avg_rating).toFixed(1)}</strong>
                <span>({course.review_count} reviews)</span>
              </span>
              <span className="flex items-center gap-1.5"><Users size={15} /> {course.enrollment_count} students</span>
              <span className="flex items-center gap-1.5"><BookOpen size={15} /> {course.total_lessons} lessons</span>
              <span className="flex items-center gap-1.5"><Clock size={15} /> {Math.round(course.total_duration / 60)}h total</span>
            </div>

            <p className="text-sm" style={{ color: '#8B9BB4' }}>
              By <span className="font-medium" style={{ color: '#C9A84C' }}>{course.instructor_name}</span>
            </p>
          </div>

          {/* What you'll learn */}
          {course.what_you_learn?.length > 0 && (
            <div className="card p-6 animate-fade-up stagger-1">
              <h2 className="font-display text-lg font-semibold mb-5" style={{ color: '#EEF2FF' }}>
                What you'll learn
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {course.what_you_learn.map((item, i) => (
                  <div key={i} className="flex items-start gap-2.5 text-sm" style={{ color: '#8B9BB4' }}>
                    <div className="w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5"
                      style={{ background: 'rgba(74,222,128,0.12)', border: '1px solid rgba(74,222,128,0.2)' }}>
                      <span style={{ color: '#4ade80', fontSize: 10 }}>✓</span>
                    </div>
                    <span style={{ color: '#CBD5E1' }}>{item}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Lessons */}
          <div className="card p-6 animate-fade-up stagger-2">
            <h2 className="font-display text-lg font-semibold mb-5" style={{ color: '#EEF2FF' }}>
              Course Content
              <span className="ml-3 text-sm font-normal" style={{ color: '#8B9BB4' }}>
                {lessons.length} lessons · {Math.round(course.total_duration / 60)}h
              </span>
            </h2>
            <div className="space-y-2">
              {visibleLessons.map((lesson, i) => (
                <div key={lesson.id} className="flex items-center justify-between p-3.5 rounded-xl transition-colors duration-150"
                  style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid #1E2A42' }}
                  onMouseEnter={e => e.currentTarget.style.borderColor = 'rgba(201,168,76,0.2)'}
                  onMouseLeave={e => e.currentTarget.style.borderColor = '#1E2A42'}>
                  <div className="flex items-center gap-3">
                    <span className="text-xs w-5 text-right font-mono" style={{ color: '#8B9BB4' }}>{i + 1}</span>
                    <div className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0"
                      style={{
                        background: lesson.is_free_preview || isEnrolled || isInstructor
                          ? 'rgba(201,168,76,0.12)' : 'rgba(139,155,180,0.08)',
                        border: lesson.is_free_preview || isEnrolled || isInstructor
                          ? '1px solid rgba(201,168,76,0.2)' : '1px solid #1E2A42',
                      }}>
                      {lesson.is_free_preview || isEnrolled || isInstructor
                        ? <Play size={12} style={{ color: '#C9A84C' }} />
                        : <Lock size={12} style={{ color: '#8B9BB4' }} />}
                    </div>
                    <span className="text-sm" style={{ color: '#CBD5E1' }}>{lesson.title}</span>
                    {lesson.is_free_preview && (
                      <span className="badge-green text-xs">Free</span>
                    )}
                  </div>
                  <span className="text-xs font-mono" style={{ color: '#8B9BB4' }}>
                    {Math.round(lesson.duration / 60)}m
                  </span>
                </div>
              ))}
            </div>
            {lessons.length > 5 && (
              <button
                onClick={() => setShowAllLessons(!showAllLessons)}
                className="mt-4 flex items-center gap-1.5 text-sm font-medium transition-colors duration-200"
                style={{ color: '#C9A84C' }}
                onMouseEnter={e => e.currentTarget.style.color = '#E8C97A'}
                onMouseLeave={e => e.currentTarget.style.color = '#C9A84C'}>
                {showAllLessons
                  ? <><ChevronUp size={15} /> Show less</>
                  : <><ChevronDown size={15} /> Show all {lessons.length} lessons</>}
              </button>
            )}
          </div>

          {/* Requirements */}
          {course.requirements?.length > 0 && (
            <div className="card p-6 animate-fade-up stagger-3">
              <h2 className="font-display text-lg font-semibold mb-4" style={{ color: '#EEF2FF' }}>Requirements</h2>
              <ul className="space-y-2">
                {course.requirements.map((req, i) => (
                  <li key={i} className="flex items-start gap-2.5 text-sm" style={{ color: '#8B9BB4' }}>
                    <span className="mt-1.5 w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: '#C9A84C' }} />
                    <span style={{ color: '#CBD5E1' }}>{req}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Reviews */}
          <div className="card p-6 animate-fade-up stagger-4">
            <h2 className="font-display text-lg font-semibold mb-6" style={{ color: '#EEF2FF' }}>
              Student Reviews
            </h2>

            {reviewData?.summary && parseInt(reviewData.summary.total_reviews) > 0 && (
              <div className="flex items-center gap-8 mb-8 p-5 rounded-2xl"
                style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid #1E2A42' }}>
                <div className="text-center flex-shrink-0">
                  <div className="font-display text-5xl font-bold gold-text mb-1">
                    {parseFloat(reviewData.summary.avg_rating).toFixed(1)}
                  </div>
                  <StarRating rating={reviewData.summary.avg_rating} size={14} />
                  <div className="text-xs mt-2" style={{ color: '#8B9BB4' }}>
                    {reviewData.summary.total_reviews} reviews
                  </div>
                </div>
                <div className="flex-1 space-y-2">
                  {[5,4,3,2,1].map(star => {
                    const count = starCounts[star] || 0;
                    const total = parseInt(reviewData.summary.total_reviews) || 1;
                    const pct   = (count / total) * 100;
                    return (
                      <div key={star} className="flex items-center gap-3">
                        <div className="flex items-center gap-1 w-8 flex-shrink-0">
                          <span className="text-xs" style={{ color: '#8B9BB4' }}>{star}</span>
                          <Star size={10} className="text-yellow-400 fill-yellow-400" />
                        </div>
                        <div className="flex-1 rounded-full h-1.5 overflow-hidden" style={{ background: '#1E2A42' }}>
                          <div className="h-full rounded-full transition-all duration-700"
                            style={{ width: `${pct}%`, background: 'linear-gradient(90deg, #9A7A2E, #E8C97A)' }} />
                        </div>
                        <span className="text-xs w-4 text-right" style={{ color: '#8B9BB4' }}>{count}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="space-y-5">
              {reviewData?.reviews?.slice(0, 5).map(review => (
                <div key={review.id} className="pb-5" style={{ borderBottom: '1px solid #1E2A42' }}>
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-9 h-9 rounded-xl flex items-center justify-center font-semibold text-sm flex-shrink-0"
                      style={{ background: 'linear-gradient(135deg, #C9A84C, #E8C97A)', color: '#0A0F1E' }}>
                      {review.student_name?.[0]?.toUpperCase()}
                    </div>
                    <div>
                      <div className="text-sm font-medium" style={{ color: '#EEF2FF' }}>{review.student_name}</div>
                      <StarRating rating={review.rating} size={11} />
                    </div>
                  </div>
                  <p className="text-sm leading-relaxed" style={{ color: '#8B9BB4' }}>{review.comment}</p>
                </div>
              ))}
              {(!reviewData?.reviews || reviewData.reviews.length === 0) && (
                <div className="text-center py-8">
                  <Star size={28} className="mx-auto mb-3" style={{ color: '#2A3550' }} />
                  <p className="text-sm" style={{ color: '#8B9BB4' }}>No reviews yet. Be the first to review!</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* ── Right column — sticky enroll card ── */}
        <div className="lg:col-span-1">
          <div className="card p-6 sticky top-24 animate-fade-up">
            {/* Thumbnail — image hosting coming soon */}
<div className="aspect-video rounded-xl overflow-hidden mb-5 flex items-center justify-center"
  style={{ background: 'linear-gradient(135deg, #0D1525 0%, #141C2E 100%)', border: '1px solid #1E2A42' }}>
  <div className="text-center">
    <BookOpen size={32} className="mx-auto mb-2" style={{ color: '#2A3550' }} />
    <p className="text-xs" style={{ color: '#2A3550' }}>Preview will be available soon</p>
  </div>
</div>

            {/* Price */}
            <div className="font-display text-3xl font-bold mb-5 gold-text">
              {parseFloat(course.price) === 0 ? 'Free' : `$${parseFloat(course.price).toFixed(2)}`}
            </div>

            {/* CTA */}
            {isInstructor ? (
              <Link to={`/instructor/courses/${course.id}/edit`} className="btn-primary w-full py-3 mb-4">
                Edit Course
              </Link>
            ) : isEnrolled ? (
              <Link to={`/learn/${course.id}`} className="btn-primary w-full py-3 mb-4">
                Continue Learning →
              </Link>
            ) : (
              <button onClick={handleEnroll} disabled={enrollMutation.isPending} className="btn-primary w-full py-3 mb-4">
                {enrollMutation.isPending ? 'Enrolling...' : 'Enroll Now'}
              </button>
            )}

            {/* Course meta */}
            <div className="space-y-3 pt-4" style={{ borderTop: '1px solid #1E2A42' }}>
              {[
                { icon: BookOpen, text: `${course.total_lessons} lessons` },
                { icon: Clock,    text: `${Math.round(course.total_duration / 60)} hours of content` },
                { icon: Users,    text: `${course.enrollment_count} students enrolled` },
              ].map(({ icon: Icon, text }) => (
                <div key={text} className="flex items-center gap-3 text-sm" style={{ color: '#8B9BB4' }}>
                  <div className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0"
                    style={{ background: 'rgba(201,168,76,0.08)', border: '1px solid rgba(201,168,76,0.15)' }}>
                    <Icon size={13} style={{ color: '#C9A84C' }} />
                  </div>
                  <span style={{ color: '#CBD5E1' }}>{text}</span>
                </div>
              ))}
            </div>

            {/* Instructor */}
            <div className="mt-5 pt-4" style={{ borderTop: '1px solid #1E2A42' }}>
              <p className="text-xs mb-2" style={{ color: '#8B9BB4' }}>Instructor</p>
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg flex items-center justify-center font-semibold text-sm"
                  style={{ background: 'linear-gradient(135deg, #C9A84C, #E8C97A)', color: '#0A0F1E' }}>
                  {course.instructor_name?.[0]?.toUpperCase()}
                </div>
                <div>
                  <div className="text-sm font-medium" style={{ color: '#EEF2FF' }}>{course.instructor_name}</div>
                  {course.instructor_bio && (
                    <div className="text-xs mt-0.5 line-clamp-1" style={{ color: '#8B9BB4' }}>{course.instructor_bio}</div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </MainLayout>
  );
}