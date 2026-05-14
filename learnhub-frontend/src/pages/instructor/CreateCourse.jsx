import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { useMutation } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { Plus, X, ArrowLeft } from 'lucide-react';
import MainLayout from '../../components/layout/MainLayout';
import { createCourseApi } from '../../api/course.api';

export default function CreateCourse() {
  const navigate = useNavigate();
  const { register, handleSubmit, formState: { errors } } = useForm();
  const [requirements, setRequirements] = useState(['']);
  const [whatYouLearn, setWhatYouLearn] = useState(['']);

  const addItem    = (setter, arr) => setter([...arr, '']);
  const removeItem = (setter, arr, i) => setter(arr.filter((_, idx) => idx !== i));
  const updateItem = (setter, arr, i, val) => { const c = [...arr]; c[i] = val; setter(c); };

  const mutation = useMutation({
    mutationFn: createCourseApi,
    onSuccess: (res) => {
      toast.success('Course created!');
      navigate(`/instructor/courses/${res.data.data.id}/edit`);
    },
    onError: (err) => toast.error(err.response?.data?.message || 'Failed to create course'),
  });

  const onSubmit = (data) => {
    mutation.mutate({
      ...data,
      price:          parseFloat(data.price) || 0,
      requirements:   requirements.filter(Boolean),
      what_you_learn: whatYouLearn.filter(Boolean),
    });
  };

  return (
    <MainLayout>
      <div className="max-w-2xl mx-auto animate-fade-up">

        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <button onClick={() => navigate('/instructor/dashboard')}
            className="w-9 h-9 rounded-xl flex items-center justify-center transition-all duration-200"
            style={{ background: '#141C2E', border: '1px solid #1E2A42', color: '#8B9BB4' }}
            onMouseEnter={e => { e.currentTarget.style.borderColor = '#C9A84C'; e.currentTarget.style.color = '#C9A84C'; }}
            onMouseLeave={e => { e.currentTarget.style.borderColor = '#1E2A42'; e.currentTarget.style.color = '#8B9BB4'; }}>
            <ArrowLeft size={16} />
          </button>
          <div>
            <p className="section-label mb-0.5">Instructor</p>
            <h1 className="font-display text-2xl font-bold" style={{ color: '#EEF2FF' }}>
              Create New Course
            </h1>
          </div>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">

          {/* Basic Info */}
          <div className="card p-6 space-y-5">
            <h2 className="font-display font-semibold text-base" style={{ color: '#EEF2FF' }}>
              Basic Info
            </h2>

            <div>
              <label className="block text-sm font-medium mb-1.5" style={{ color: '#8B9BB4' }}>
                Course Title <span style={{ color: '#C9A84C' }}>*</span>
              </label>
              <input
                {...register('title', { required: 'Title is required' })}
                className="input-field"
                placeholder="e.g. Complete React Course 2025"
              />
              {errors.title && <p className="text-red-400 text-xs mt-1.5">{errors.title.message}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium mb-1.5" style={{ color: '#8B9BB4' }}>Description</label>
              <textarea
                {...register('description')}
                rows={4}
                className="input-field resize-none"
                placeholder="What will students learn in this course?"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1.5" style={{ color: '#8B9BB4' }}>Price ($)</label>
                <input
                  {...register('price')}
                  type="number" min="0" step="0.01"
                  className="input-field"
                  placeholder="0 for free"
                />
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

            <div>
              <label className="block text-sm font-medium mb-1.5" style={{ color: '#8B9BB4' }}>Language</label>
              <input
                {...register('language')}
                className="input-field"
                placeholder="English"
                defaultValue="English"
              />
            </div>
          </div>

          {/* Requirements */}
          <div className="card p-6 space-y-3">
            <div className="flex items-center justify-between mb-1">
              <h2 className="font-display font-semibold text-base" style={{ color: '#EEF2FF' }}>Requirements</h2>
              <span className="text-xs" style={{ color: '#8B9BB4' }}>{requirements.filter(Boolean).length} added</span>
            </div>
            {requirements.map((req, i) => (
              <div key={i} className="flex gap-2">
                <input
                  value={req}
                  onChange={e => updateItem(setRequirements, requirements, i, e.target.value)}
                  className="input-field"
                  placeholder={`e.g. Basic JavaScript knowledge`}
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
              className="flex items-center gap-1.5 text-sm font-medium transition-colors duration-200"
              style={{ color: '#C9A84C' }}>
              <Plus size={14} /> Add requirement
            </button>
          </div>

          {/* What you'll learn */}
          <div className="card p-6 space-y-3">
            <div className="flex items-center justify-between mb-1">
              <h2 className="font-display font-semibold text-base" style={{ color: '#EEF2FF' }}>What students will learn</h2>
              <span className="text-xs" style={{ color: '#8B9BB4' }}>{whatYouLearn.filter(Boolean).length} added</span>
            </div>
            {whatYouLearn.map((item, i) => (
              <div key={i} className="flex gap-2">
                <input
                  value={item}
                  onChange={e => updateItem(setWhatYouLearn, whatYouLearn, i, e.target.value)}
                  className="input-field"
                  placeholder={`e.g. Build real-world React applications`}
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
              className="flex items-center gap-1.5 text-sm font-medium transition-colors duration-200"
              style={{ color: '#C9A84C' }}>
              <Plus size={14} /> Add outcome
            </button>
          </div>

          <button type="submit" disabled={mutation.isPending} className="btn-primary w-full py-3.5 text-base">
            {mutation.isPending ? 'Creating course...' : 'Create Course →'}
          </button>
        </form>
      </div>
    </MainLayout>
  );
}