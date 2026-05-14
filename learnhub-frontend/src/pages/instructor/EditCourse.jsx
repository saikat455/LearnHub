import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { Plus, X, Trash2, ArrowLeft, BookOpen, Video, FileText } from 'lucide-react';
import MainLayout from '../../components/layout/MainLayout';
import Spinner from '../../components/common/Spinner';
import { getCourseApi, updateCourseApi } from '../../api/course.api';
import { getLessonsApi, createLessonApi, deleteLessonApi } from '../../api/lesson.api';

export default function EditCourse() {
  const { id } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { register, handleSubmit, reset } = useForm();
  const [requirements,  setRequirements]  = useState(['']);
  const [whatYouLearn,  setWhatYouLearn]  = useState(['']);
  const [thumbFile,     setThumbFile]     = useState(null);
  const [thumbPreview,  setThumbPreview]  = useState(null);
  const [showAddLesson, setShowAddLesson] = useState(false);
  const [newLesson,     setNewLesson]     = useState({ title: '', type: 'video', duration: 0, is_free_preview: false });

  const { data: course, isLoading } = useQuery({
    queryKey: ['course-edit', id],
    queryFn:  () => getCourseApi(id).then(r => r.data.data),
  });

  const { data: lessons = [], refetch: refetchLessons } = useQuery({
    queryKey: ['lessons-edit', id],
    queryFn:  () => getLessonsApi(id).then(r => r.data.data),
    enabled:  !!id,
  });

  useEffect(() => {
    if (course) {
      reset({
        title:       course.title,
        description: course.description,
        price:       course.price,
        level:       course.level,
        language:    course.language,
        status:      course.status,
      });
      setRequirements(course.requirements?.length   ? course.requirements   : ['']);
      setWhatYouLearn(course.what_you_learn?.length ? course.what_you_learn : ['']);
    }
  }, [course]);

  const addItem    = (setter, arr) => setter([...arr, '']);
  const removeItem = (setter, arr, i) => setter(arr.filter((_, idx) => idx !== i));
  const updateItem = (setter, arr, i, val) => { const c = [...arr]; c[i] = val; setter(c); };

  const updateMutation = useMutation({
    mutationFn: (data) => updateCourseApi(id, data),
    onSuccess: () => {
      toast.success('Course updated!');
      queryClient.invalidateQueries(['course-edit', id]);
    },
    onError: (err) => toast.error(err.response?.data?.message || 'Update failed'),
  });

  const thumbMutation = useMutation({
    mutationFn: (formData) => uploadThumbnailApi(id, formData),
    onSuccess: () => {
      toast.success('Thumbnail uploaded!');
      queryClient.invalidateQueries(['course-edit', id]);
      setThumbFile(null);
    },
    onError: () => toast.error('Thumbnail upload failed'),
  });

  const addLessonMutation = useMutation({
    mutationFn: createLessonApi,
    onSuccess: () => {
      toast.success('Lesson added!');
      refetchLessons();
      setShowAddLesson(false);
      setNewLesson({ title: '', type: 'video', duration: 0, is_free_preview: false });
    },
    onError: (err) => toast.error(err.response?.data?.message || 'Failed to add lesson'),
  });

  const deleteLessonMutation = useMutation({
    mutationFn: deleteLessonApi,
    onSuccess: () => { toast.success('Lesson deleted'); refetchLessons(); },
    onError:   () => toast.error('Failed to delete lesson'),
  });

  const onSubmit = (data) => {
    updateMutation.mutate({
      ...data,
      price:          parseFloat(data.price) || 0,
      requirements:   requirements.filter(Boolean),
      what_you_learn: whatYouLearn.filter(Boolean),
    });
  };

  const handleThumbChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setThumbFile(file);
    setThumbPreview(URL.createObjectURL(file));
  };

  const handleThumbUpload = () => {
    if (!thumbFile) return;
    const fd = new FormData();
    fd.append('thumbnail', thumbFile);
    thumbMutation.mutate(fd);
  };

  const lessonTypeIcon = { video: Video, text: FileText, quiz: BookOpen };

  if (isLoading) return <MainLayout><Spinner /></MainLayout>;

  return (
    <MainLayout>
      <div className="max-w-2xl mx-auto animate-fade-up space-y-5">

        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <button onClick={() => navigate('/instructor/dashboard')}
              className="w-9 h-9 rounded-xl flex items-center justify-center transition-all duration-200"
              style={{ background: '#141C2E', border: '1px solid #1E2A42', color: '#8B9BB4' }}
              onMouseEnter={e => { e.currentTarget.style.borderColor = '#C9A84C'; e.currentTarget.style.color = '#C9A84C'; }}
              onMouseLeave={e => { e.currentTarget.style.borderColor = '#1E2A42'; e.currentTarget.style.color = '#8B9BB4'; }}>
              <ArrowLeft size={16} />
            </button>
            <div>
              <p className="section-label mb-0.5">Instructor</p>
              <h1 className="font-display text-2xl font-bold" style={{ color: '#EEF2FF' }}>Edit Course</h1>
            </div>
          </div>
        </div>

        {/* ── Thumbnail ── */}
<div className="card p-6">
  <div className="flex items-center justify-between mb-4">
    <h2 className="font-display font-semibold text-base" style={{ color: '#EEF2FF' }}>
      Course Thumbnail
    </h2>
    <span className="text-xs px-2.5 py-1 rounded-lg" style={{ background: 'rgba(201,168,76,0.08)', color: '#C9A84C', border: '1px solid rgba(201,168,76,0.15)' }}>
      Optional — coming soon
    </span>
  </div>
  <div className="rounded-xl p-4 flex items-center gap-3" style={{ background: 'rgba(255,255,255,0.02)', border: '1px dashed #1E2A42' }}>
    <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: '#0D1525', border: '1px solid #1E2A42' }}>
      <Upload size={16} style={{ color: '#8B9BB4' }} />
    </div>
    <div>
      <p className="text-sm font-medium" style={{ color: '#8B9BB4' }}>Thumbnail upload will be available soon</p>
      <p className="text-xs mt-0.5" style={{ color: '#2A3550' }}>Image hosting will be configured when going live</p>
    </div>
  </div>
</div>

        {/* ── Course details form ── */}
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          <div className="card p-6 space-y-5">
            <h2 className="font-display font-semibold text-base" style={{ color: '#EEF2FF' }}>Course Details</h2>

            <div>
              <label className="block text-sm font-medium mb-1.5" style={{ color: '#8B9BB4' }}>Title</label>
              <input {...register('title')} className="input-field" />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1.5" style={{ color: '#8B9BB4' }}>Description</label>
              <textarea {...register('description')} rows={4} className="input-field resize-none" />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1.5" style={{ color: '#8B9BB4' }}>Price ($)</label>
                <input {...register('price')} type="number" min="0" step="0.01" className="input-field" />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1.5" style={{ color: '#8B9BB4' }}>Level</label>
                <select {...register('level')} className="input-field" style={{ color: '#EEF2FF' }}>
                  <option value="beginner"     style={{ background: '#141C2E' }}>Beginner</option>
                  <option value="intermediate" style={{ background: '#141C2E' }}>Intermediate</option>
                  <option value="advanced"     style={{ background: '#141C2E' }}>Advanced</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1.5" style={{ color: '#8B9BB4' }}>Language</label>
                <input {...register('language')} className="input-field" />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1.5" style={{ color: '#8B9BB4' }}>Status</label>
                <select {...register('status')} className="input-field" style={{ color: '#EEF2FF' }}>
                  <option value="draft"     style={{ background: '#141C2E' }}>Draft</option>
                  <option value="published" style={{ background: '#141C2E' }}>Published</option>
                  <option value="archived"  style={{ background: '#141C2E' }}>Archived</option>
                </select>
              </div>
            </div>
          </div>

          {/* Requirements */}
          <div className="card p-6 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-display font-semibold text-base" style={{ color: '#EEF2FF' }}>Requirements</h2>
              <span className="text-xs" style={{ color: '#8B9BB4' }}>{requirements.filter(Boolean).length} added</span>
            </div>
            {requirements.map((req, i) => (
              <div key={i} className="flex gap-2">
                <input
                  value={req}
                  onChange={e => updateItem(setRequirements, requirements, i, e.target.value)}
                  className="input-field"
                  placeholder={`e.g. Basic HTML knowledge`}
                />
                {requirements.length > 1 && (
                  <button type="button" onClick={() => removeItem(setRequirements, requirements, i)}
                    className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 transition-all duration-200"
                    style={{ background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.15)', color: '#f87171' }}>
                    <X size={15} />
                  </button>
                )}
              </div>
            ))}
            <button type="button" onClick={() => addItem(setRequirements, requirements)}
              className="flex items-center gap-1.5 text-sm font-medium"
              style={{ color: '#C9A84C' }}>
              <Plus size={14} /> Add requirement
            </button>
          </div>

          {/* What you'll learn */}
          <div className="card p-6 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-display font-semibold text-base" style={{ color: '#EEF2FF' }}>What students will learn</h2>
              <span className="text-xs" style={{ color: '#8B9BB4' }}>{whatYouLearn.filter(Boolean).length} added</span>
            </div>
            {whatYouLearn.map((item, i) => (
              <div key={i} className="flex gap-2">
                <input
                  value={item}
                  onChange={e => updateItem(setWhatYouLearn, whatYouLearn, i, e.target.value)}
                  className="input-field"
                  placeholder={`e.g. Build full-stack React apps`}
                />
                {whatYouLearn.length > 1 && (
                  <button type="button" onClick={() => removeItem(setWhatYouLearn, whatYouLearn, i)}
                    className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 transition-all duration-200"
                    style={{ background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.15)', color: '#f87171' }}>
                    <X size={15} />
                  </button>
                )}
              </div>
            ))}
            <button type="button" onClick={() => addItem(setWhatYouLearn, whatYouLearn)}
              className="flex items-center gap-1.5 text-sm font-medium"
              style={{ color: '#C9A84C' }}>
              <Plus size={14} /> Add outcome
            </button>
          </div>

          <button type="submit" disabled={updateMutation.isPending} className="btn-primary w-full py-3.5 text-base">
            {updateMutation.isPending ? 'Saving changes...' : 'Save Changes →'}
          </button>
        </form>

        {/* ── Lessons manager ── */}
        <div className="card p-6">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="font-display font-semibold text-base" style={{ color: '#EEF2FF' }}>
                Lessons
              </h2>
              <p className="text-xs mt-0.5" style={{ color: '#8B9BB4' }}>{lessons.length} lesson{lessons.length !== 1 ? 's' : ''} total</p>
            </div>
            <button onClick={() => setShowAddLesson(!showAddLesson)} className="btn-primary text-sm">
              <Plus size={14} /> Add Lesson
            </button>
          </div>

          {/* Add lesson form */}
          {showAddLesson && (
            <div className="rounded-xl p-5 mb-5 space-y-4"
              style={{ background: 'rgba(201,168,76,0.04)', border: '1px solid rgba(201,168,76,0.2)' }}>
              <h3 className="font-display font-semibold text-sm" style={{ color: '#EEF2FF' }}>
                New Lesson
              </h3>

              <div>
                <label className="block text-xs font-medium mb-1.5" style={{ color: '#8B9BB4' }}>Lesson Title</label>
                <input
                  value={newLesson.title}
                  onChange={e => setNewLesson({ ...newLesson, title: e.target.value })}
                  className="input-field"
                  placeholder="e.g. Introduction to React Hooks"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium mb-1.5" style={{ color: '#8B9BB4' }}>Type</label>
                  <select
                    value={newLesson.type}
                    onChange={e => setNewLesson({ ...newLesson, type: e.target.value })}
                    className="input-field"
                    style={{ color: '#EEF2FF' }}>
                    <option value="video" style={{ background: '#141C2E' }}>Video</option>
                    <option value="text"  style={{ background: '#141C2E' }}>Text</option>
                    <option value="quiz"  style={{ background: '#141C2E' }}>Quiz</option>
                  </select>
                </div>
                <div>
<label className="block text-xs font-medium mb-1.5" style={{ color: '#8B9BB4' }}>
  Duration (seconds)
  <span className="ml-1.5 text-xs" style={{ color: '#2A3550' }}>— video upload coming soon</span>
</label>                  <input
                    value={newLesson.duration}
                    onChange={e => setNewLesson({ ...newLesson, duration: parseInt(e.target.value) || 0 })}
                    type="number"
                    className="input-field"
                    placeholder="e.g. 600 = 10 mins"
                  />
                </div>
              </div>

              <label className="flex items-center gap-2.5 cursor-pointer group">
                <div className="relative">
                  <input
                    type="checkbox"
                    checked={newLesson.is_free_preview}
                    onChange={e => setNewLesson({ ...newLesson, is_free_preview: e.target.checked })}
                    className="sr-only"
                  />
                  <div className="w-10 h-5 rounded-full transition-all duration-200"
                    style={{ background: newLesson.is_free_preview ? 'linear-gradient(135deg, #C9A84C, #E8C97A)' : '#1E2A42' }}>
                    <div className="w-4 h-4 rounded-full absolute top-0.5 transition-all duration-200"
                      style={{
                        background: '#EEF2FF',
                        left: newLesson.is_free_preview ? '22px' : '2px',
                      }} />
                  </div>
                </div>
                <span className="text-sm" style={{ color: '#8B9BB4' }}>
                  Free preview <span className="text-xs" style={{ color: '#C9A84C' }}>(visible without enrollment)</span>
                </span>
              </label>

              <div className="flex gap-2 pt-1">
                <button
                  onClick={() => addLessonMutation.mutate({ ...newLesson, course_id: id })}
                  disabled={!newLesson.title || addLessonMutation.isPending}
                  className="btn-primary text-sm">
                  {addLessonMutation.isPending ? 'Adding...' : 'Add Lesson'}
                </button>
                <button onClick={() => setShowAddLesson(false)} className="btn-secondary text-sm">
                  Cancel
                </button>
              </div>
            </div>
          )}

          {/* Lessons list */}
          <div className="space-y-2">
            {lessons.map((lesson, i) => {
              const TypeIcon = lessonTypeIcon[lesson.type] || Video;
              return (
                <div key={lesson.id}
                  className="flex items-center justify-between p-4 rounded-xl transition-all duration-150"
                  style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid #1E2A42' }}
                  onMouseEnter={e => e.currentTarget.style.borderColor = 'rgba(201,168,76,0.2)'}
                  onMouseLeave={e => e.currentTarget.style.borderColor = '#1E2A42'}>
                  <div className="flex items-center gap-3">
                    <div className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0 font-mono text-xs"
                      style={{ background: '#0D1525', border: '1px solid #1E2A42', color: '#8B9BB4' }}>
                      {i + 1}
                    </div>
                    <div className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0"
                      style={{ background: 'rgba(201,168,76,0.08)', border: '1px solid rgba(201,168,76,0.15)' }}>
                      <TypeIcon size={13} style={{ color: '#C9A84C' }} />
                    </div>
                    <div>
                      <div className="text-sm font-medium" style={{ color: '#EEF2FF' }}>{lesson.title}</div>
                      <div className="flex items-center gap-2 text-xs mt-0.5" style={{ color: '#8B9BB4' }}>
                        <span className="capitalize">{lesson.type}</span>
                        <span>·</span>
                        <span>{Math.round(lesson.duration / 60)}m</span>
                        {lesson.is_free_preview && (
                          <>
                            <span>·</span>
                            <span style={{ color: '#4ade80' }}>Free preview</span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={() => { if (window.confirm('Delete this lesson?')) deleteLessonMutation.mutate(lesson.id); }}
                    className="w-8 h-8 rounded-lg flex items-center justify-center transition-all duration-200 flex-shrink-0"
                    style={{ background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.12)', color: '#f87171' }}
                    onMouseEnter={e => { e.currentTarget.style.background = 'rgba(239,68,68,0.15)'; }}
                    onMouseLeave={e => { e.currentTarget.style.background = 'rgba(239,68,68,0.08)'; }}>
                    <Trash2 size={13} />
                  </button>
                </div>
              );
            })}

            {lessons.length === 0 && (
              <div className="text-center py-10 rounded-xl" style={{ border: '1px dashed #1E2A42' }}>
                <BookOpen size={28} className="mx-auto mb-3" style={{ color: '#2A3550' }} />
                <p className="text-sm font-medium mb-1" style={{ color: '#8B9BB4' }}>No lessons yet</p>
                <p className="text-xs" style={{ color: '#2A3550' }}>Click "Add Lesson" above to get started</p>
              </div>
            )}
          </div>
        </div>

      </div>
    </MainLayout>
  );
}