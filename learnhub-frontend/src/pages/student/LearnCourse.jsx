import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useParams, Navigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
// import { CheckCircle, Circle, ChevronLeft, ChevronRight, MessageSquare, Send } from 'lucide-react';
import toast from 'react-hot-toast';
import Spinner from '../../components/common/Spinner';
import { getLessonsApi, markProgressApi, getCourseProgressApi } from '../../api/lesson.api';
import { checkEnrollmentApi } from '../../api/enrollment.api';
import { getDiscussionsApi, createPostApi } from '../../api/discussion.api';
import { getCourseApi } from '../../api/course.api';
import useAuthStore from '../../store/authStore';
import { CheckCircle, Circle, ChevronLeft, ChevronRight, MessageSquare, Send, Star } from 'lucide-react';

export default function LearnCourse() {
  const { courseId }    = useParams();
  const { user }        = useAuthStore();
  const navigate        = useNavigate();
  const queryClient     = useQueryClient();
  const [activeLesson,  setActiveLesson]  = useState(null);
  const [showDiscussion,setShowDiscussion]= useState(false);
  const [postBody,      setPostBody]      = useState('');
  const [replyTo,       setReplyTo]       = useState(null);

  const { data: enrollment, isLoading: checkingEnroll } = useQuery({
    queryKey: ['enrollment-check', courseId],
    queryFn:  () => checkEnrollmentApi(courseId).then(r => r.data.data),
  });

  const { data: course } = useQuery({
    queryKey: ['course-learn', courseId],
    queryFn:  () => getCourseApi(courseId).then(r => r.data.data),
  });

  const { data: lessons = [], isLoading: loadingLessons } = useQuery({
    queryKey: ['lessons-learn', courseId],
    queryFn:  () => getLessonsApi(courseId).then(r => r.data.data),
    onSuccess: (data) => { if (data.length > 0 && !activeLesson) setActiveLesson(data[0]); },
  });

  const { data: progressData } = useQuery({
    queryKey: ['progress', courseId],
    queryFn:  () => getCourseProgressApi(courseId).then(r => r.data.data),
  });

  const { data: discussions = [] } = useQuery({
    queryKey: ['discussions', activeLesson?.id],
    queryFn:  () => getDiscussionsApi(activeLesson.id).then(r => r.data.data),
    enabled:  !!activeLesson?.id && showDiscussion,
  });

  const progressMutation = useMutation({
    mutationFn: ({ id, completed }) => markProgressApi(id, { completed }),
    onSuccess: () => queryClient.invalidateQueries(['progress', courseId]),
    onError:   () => toast.error('Failed to update progress'),
  });

  const postMutation = useMutation({
    mutationFn: createPostApi,
    onSuccess: () => {
      setPostBody('');
      setReplyTo(null);
      queryClient.invalidateQueries(['discussions', activeLesson?.id]);
    },
    onError: () => toast.error('Failed to post'),
  });

  if (checkingEnroll) return <div className="flex items-center justify-center h-screen"><Spinner /></div>;
  if (!enrollment?.enrolled) return <Navigate to={`/courses/${courseId}`} replace />;
  if (loadingLessons) return <div className="flex items-center justify-center h-screen"><Spinner /></div>;

  const completedIds  = new Set(progressData?.progress?.filter(p => p.is_completed).map(p => p.lesson_id) || []);
  const currentIndex  = lessons.findIndex(l => l.id === activeLesson?.id);
  const prevLesson    = currentIndex > 0 ? lessons[currentIndex - 1] : null;
  const nextLesson    = currentIndex < lessons.length - 1 ? lessons[currentIndex + 1] : null;
  const isCompleted   = activeLesson ? completedIds.has(activeLesson.id) : false;

  const handlePost = () => {
    if (!postBody.trim()) return;
    postMutation.mutate({ lesson_id: activeLesson.id, body: postBody, parent_id: replyTo?.id || null });
  };

  return (
    <div className="flex h-screen bg-gray-900 overflow-hidden">

      {/* Sidebar */}
      <div className="w-80 bg-gray-800 flex flex-col overflow-hidden flex-shrink-0">
        <div className="p-4 border-b border-gray-700">
          <h2 className="text-white font-semibold text-sm truncate">{course?.title}</h2>
          <div className="mt-2">
            <div className="flex justify-between text-xs text-gray-400 mb-1">
              <span>Progress</span>
              <span>{progressData?.summary?.percent || 0}%</span>
            </div>
            <div className="w-full bg-gray-700 rounded-full h-1.5">
              <div className="bg-indigo-500 h-1.5 rounded-full transition-all" style={{ width: `${progressData?.summary?.percent || 0}%` }} />
            </div>
          </div>
        </div>
        <div className="flex-1 overflow-y-auto">
          {lessons.map((lesson, i) => {
            const done    = completedIds.has(lesson.id);
            const active  = activeLesson?.id === lesson.id;
            return (
              <button
                key={lesson.id}
                onClick={() => { setActiveLesson(lesson); setShowDiscussion(false); }}
                className={`w-full text-left px-4 py-3 flex items-start gap-3 border-b border-gray-700 hover:bg-gray-700 transition-colors ${active ? 'bg-gray-700 border-l-2 border-l-indigo-500' : ''}`}
              >
                <div className="mt-0.5 flex-shrink-0">
                  {done ? <CheckCircle size={16} className="text-green-400" /> : <Circle size={16} className="text-gray-500" />}
                </div>
                <div>
                  <div className="text-xs text-gray-400 mb-0.5">{i + 1}</div>
                  <div className={`text-sm ${active ? 'text-white font-medium' : 'text-gray-300'}`}>{lesson.title}</div>
                  <div className="text-xs text-gray-500 mt-0.5">{Math.round(lesson.duration / 60)}m</div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {activeLesson ? (
          <>
            {/* Video area */}
            <div className="flex-1 overflow-y-auto">
              {activeLesson.video_url ? (
  <div className="aspect-video w-full" style={{ background: '#000' }}>
    <video
      key={activeLesson.id}
      src={`http://localhost:5000/${activeLesson.video_url}`}
      controls
      className="w-full h-full"
      onEnded={() => !isCompleted && progressMutation.mutate({ id: activeLesson.id, completed: true })}
    />
  </div>
) : (
  <div className="aspect-video w-full flex flex-col items-center justify-center gap-3"
    style={{ background: 'linear-gradient(135deg, #0D1525 0%, #141C2E 100%)', borderBottom: '1px solid #1E2A42' }}>
    <div className="w-14 h-14 rounded-2xl flex items-center justify-center"
      style={{ background: '#141C2E', border: '1px solid #1E2A42' }}>
      <svg width="24" height="24" fill="none" viewBox="0 0 24 24" stroke="#2A3550" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 10.5l4.72-4.72a.75.75 0 011.28.53v11.38a.75.75 0 01-1.28.53l-4.72-4.72M4.5 18.75h9a2.25 2.25 0 002.25-2.25v-9a2.25 2.25 0 00-2.25-2.25h-9A2.25 2.25 0 002.25 7.5v9a2.25 2.25 0 002.25 2.25z" />
      </svg>
    </div>
    <div className="text-center">
      <p className="text-sm font-medium mb-1" style={{ color: '#8B9BB4' }}>Video upload coming soon</p>
      <p className="text-xs" style={{ color: '#2A3550' }}>Video hosting will be configured soon</p>
    </div>
  </div>
)}

              <div className="p-6 max-w-4xl">
                <div className="flex items-start justify-between mb-4">
                  <h1 className="text-xl font-bold text-white">{activeLesson.title}</h1>
                  <button
                    onClick={() => progressMutation.mutate({ id: activeLesson.id, completed: !isCompleted })}
                    disabled={progressMutation.isPending}
                    className={`flex items-center gap-2 text-sm px-3 py-1.5 rounded-lg font-medium transition-colors ${isCompleted ? 'bg-green-600 text-white' : 'bg-gray-700 text-gray-300 hover:bg-gray-600'}`}
                  >
                    {isCompleted ? <><CheckCircle size={14} /> Completed</> : <><Circle size={14} /> Mark complete</>}
                  </button>
                </div>
                {activeLesson.description && <p className="text-gray-400 text-sm mb-4">{activeLesson.description}</p>}
                {activeLesson.content && <div className="text-gray-300 text-sm leading-relaxed whitespace-pre-wrap">{activeLesson.content}</div>}

                {/* Navigation */}
                {/* <div className="flex justify-between mt-8">
                  <button onClick={() => prevLesson && setActiveLesson(prevLesson)} disabled={!prevLesson} className="flex items-center gap-2 text-sm text-gray-400 hover:text-white disabled:opacity-30 transition-colors">
                    <ChevronLeft size={16} /> Previous
                  </button>
                  <button
                    onClick={() => setShowDiscussion(!showDiscussion)}
                    className="flex items-center gap-2 text-sm text-gray-400 hover:text-white transition-colors"
                  >
                    <MessageSquare size={16} /> Discussion ({discussions.length})
                  </button>
                  <button onClick={() => nextLesson && setActiveLesson(nextLesson)} disabled={!nextLesson} className="flex items-center gap-2 text-sm text-gray-400 hover:text-white disabled:opacity-30 transition-colors">
                    Next <ChevronRight size={16} />
                  </button>
                </div> */}

<div className="flex justify-between mt-8">
  <button
    onClick={() => prevLesson && setActiveLesson(prevLesson)}
    disabled={!prevLesson}
    className="flex items-center gap-2 text-sm text-gray-400 hover:text-white disabled:opacity-30 transition-colors"
  >
    <ChevronLeft size={16} /> Previous
  </button>

  <div className="flex items-center gap-4">
    <button
      onClick={() => setShowDiscussion(!showDiscussion)}
      className="flex items-center gap-2 text-sm text-gray-400 hover:text-white transition-colors"
    >
      <MessageSquare size={16} /> Discussion
    </button>
    {!nextLesson && (
      <button
        onClick={() => navigate(`/review/${courseId}`)}
        className="flex items-center gap-2 text-sm bg-yellow-500 hover:bg-yellow-600 text-white px-3 py-1.5 rounded-lg font-medium transition-colors"
      >
        <Star size={14} /> Leave Review
      </button>
    )}
  </div>

  <button
    onClick={() => nextLesson && setActiveLesson(nextLesson)}
    disabled={!nextLesson}
    className="flex items-center gap-2 text-sm text-gray-400 hover:text-white disabled:opacity-30 transition-colors"
  >
    Next <ChevronRight size={16} />
  </button>
</div>

                {/* Discussion */}
                {showDiscussion && (
                  <div className="mt-6 border-t border-gray-700 pt-6">
                    <h3 className="text-white font-semibold mb-4">Discussion</h3>

                    {/* New post */}
                    <div className="bg-gray-800 rounded-xl p-4 mb-6">
                      {replyTo && (
                        <div className="text-xs text-indigo-400 mb-2 flex items-center justify-between">
                          <span>Replying to: {replyTo.user_name}</span>
                          <button onClick={() => setReplyTo(null)} className="text-gray-500 hover:text-gray-300">✕</button>
                        </div>
                      )}
                      <textarea
                        value={postBody}
                        onChange={e => setPostBody(e.target.value)}
                        rows={3}
                        placeholder="Ask a question or share your thoughts..."
                        className="w-full bg-gray-700 text-gray-200 rounded-lg p-3 text-sm resize-none border border-gray-600 focus:outline-none focus:border-indigo-500"
                      />
                      <button onClick={handlePost} disabled={!postBody.trim() || postMutation.isPending} className="mt-2 flex items-center gap-2 btn-primary text-sm">
                        <Send size={14} /> Post
                      </button>
                    </div>

                    {/* Posts */}
                    <div className="space-y-4">
                      {discussions.map(post => (
                        <div key={post.id} className="bg-gray-800 rounded-xl p-4">
                          <div className="flex items-center gap-2 mb-2">
                            <div className="w-7 h-7 rounded-full bg-indigo-600 flex items-center justify-center text-white text-xs font-semibold">
                              {post.user_name?.[0]?.toUpperCase()}
                            </div>
                            <span className="text-sm font-medium text-white">{post.user_name}</span>
                            {post.user_role === 'instructor' && <span className="text-xs bg-indigo-900 text-indigo-300 px-1.5 py-0.5 rounded">Instructor</span>}
                          </div>
                          <p className="text-gray-300 text-sm">{post.body}</p>
                          <button onClick={() => setReplyTo(post)} className="text-xs text-indigo-400 mt-2 hover:underline">Reply</button>

                          {post.replies?.map(reply => (
                            <div key={reply.id} className="ml-6 mt-3 border-l-2 border-gray-600 pl-3">
                              <div className="flex items-center gap-2 mb-1">
                                <div className="w-5 h-5 rounded-full bg-gray-600 flex items-center justify-center text-white text-xs">
                                  {reply.user_name?.[0]?.toUpperCase()}
                                </div>
                                <span className="text-xs font-medium text-gray-300">{reply.user_name}</span>
                                {reply.user_role === 'instructor' && <span className="text-xs bg-indigo-900 text-indigo-300 px-1.5 py-0.5 rounded">Instructor</span>}
                              </div>
                              <p className="text-gray-400 text-xs">{reply.body}</p>
                            </div>
                          ))}
                        </div>
                      ))}
                      {discussions.length === 0 && <p className="text-gray-500 text-sm text-center py-4">No posts yet. Start the discussion!</p>}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center text-gray-400">Select a lesson to begin</div>
        )}
      </div>
    </div>
  );
}