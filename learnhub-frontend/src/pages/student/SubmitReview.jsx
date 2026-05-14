// import { useState } from 'react';
// import { useParams, useNavigate } from 'react-router-dom';
// import { useQuery, useMutation } from '@tanstack/react-query';
// import { Star } from 'lucide-react';
// import toast from 'react-hot-toast';
// import MainLayout from '../../components/layout/MainLayout';
// import { getCourseApi } from '../../api/course.api';
// import { submitReviewApi, getReviewsApi } from '../../api/review.api';

// export default function SubmitReview() {
//   const { courseId } = useParams();
//   const navigate     = useNavigate();
//   const [rating,   setRating]   = useState(0);
//   const [hovered,  setHovered]  = useState(0);
//   const [comment,  setComment]  = useState('');

//   const { data: course } = useQuery({
//     queryKey: ['course-review', courseId],
//     queryFn:  () => getCourseApi(courseId).then(r => r.data.data),
//   });

//   const { data: reviewData } = useQuery({
//     queryKey: ['my-review', courseId],
//     queryFn:  () => getReviewsApi(courseId).then(r => r.data.data),
//     onSuccess: (data) => {
//       const mine = data?.reviews?.find(r => r.student_id);
//       if (mine) { setRating(mine.rating); setComment(mine.comment || ''); }
//     },
//   });

//   const mutation = useMutation({
//     mutationFn: () => submitReviewApi(courseId, { rating, comment }),
//     onSuccess: () => {
//       toast.success('Review submitted!');
//       navigate(`/courses/${course?.slug}`);
//     },
//     onError: (err) => toast.error(err.response?.data?.message || 'Failed to submit review'),
//   });

//   return (
//     <MainLayout>
//       <div className="max-w-lg mx-auto">
//         <div className="card p-8">
//           <h1 className="text-2xl font-bold text-gray-900 mb-2">Rate this course</h1>
//           {course && <p className="text-gray-500 text-sm mb-8">{course.title}</p>}

//           {/* Star selector */}
//           <div className="flex items-center justify-center gap-2 mb-8">
//             {[1,2,3,4,5].map(star => (
//               <button
//                 key={star}
//                 onClick={() => setRating(star)}
//                 onMouseEnter={() => setHovered(star)}
//                 onMouseLeave={() => setHovered(0)}
//                 className="transition-transform hover:scale-110"
//               >
//                 <Star
//                   size={40}
//                   className={`transition-colors ${
//                     star <= (hovered || rating)
//                       ? 'text-yellow-400 fill-yellow-400'
//                       : 'text-gray-300'
//                   }`}
//                 />
//               </button>
//             ))}
//           </div>

//           {rating > 0 && (
//             <p className="text-center text-sm font-medium text-gray-600 mb-6">
//               {['','Poor','Fair','Good','Very Good','Excellent'][rating]}
//             </p>
//           )}

//           <div className="mb-6">
//             <label className="block text-sm font-medium text-gray-700 mb-2">
//               Your review <span className="text-gray-400">(optional)</span>
//             </label>
//             <textarea
//               value={comment}
//               onChange={e => setComment(e.target.value)}
//               rows={5}
//               className="input-field resize-none"
//               placeholder="Share your experience with this course..."
//             />
//           </div>

//           <div className="flex gap-3">
//             <button
//               onClick={() => mutation.mutate()}
//               disabled={rating === 0 || mutation.isPending}
//               className="btn-primary flex-1 py-3"
//             >
//               {mutation.isPending ? 'Submitting...' : 'Submit Review'}
//             </button>
//             <button
//               onClick={() => navigate(-1)}
//               className="btn-secondary px-6"
//             >
//               Cancel
//             </button>
//           </div>
//         </div>
//       </div>
//     </MainLayout>
//   );
// }

import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation } from '@tanstack/react-query';
import { Star } from 'lucide-react';
import toast from 'react-hot-toast';
import MainLayout from '../../components/layout/MainLayout';
import { submitReviewApi } from '../../api/review.api';
import { getMyEnrollmentsApi } from '../../api/enrollment.api';

export default function SubmitReview() {
  const { courseId } = useParams();
  const navigate     = useNavigate();
  const [rating,  setRating]  = useState(0);
  const [hovered, setHovered] = useState(0);
  const [comment, setComment] = useState('');

  // Get course info from enrollments (has slug + title)
  const { data: enrollments = [] } = useQuery({
    queryKey: ['my-enrollments-review'],
    queryFn:  () => getMyEnrollmentsApi().then(r => r.data.data),
  });

  const course = enrollments.find(e => e.course_id === courseId);

  const mutation = useMutation({
    mutationFn: () => submitReviewApi(courseId, { rating, comment }),
    onSuccess: () => {
      toast.success('Review submitted!');
      navigate('/student/dashboard');
    },
    onError: (err) => toast.error(err.response?.data?.message || 'Failed to submit review'),
  });

  return (
    <MainLayout>
      <div className="max-w-lg mx-auto">
        <div className="card p-8">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Rate this course</h1>
          {course && <p className="text-gray-500 text-sm mb-8">{course.title}</p>}

          <div className="flex items-center justify-center gap-2 mb-8">
            {[1,2,3,4,5].map(star => (
              <button
                key={star}
                onClick={() => setRating(star)}
                onMouseEnter={() => setHovered(star)}
                onMouseLeave={() => setHovered(0)}
                className="transition-transform hover:scale-110"
              >
                <Star
                  size={40}
                  className={`transition-colors ${
                    star <= (hovered || rating)
                      ? 'text-yellow-400 fill-yellow-400'
                      : 'text-gray-300'
                  }`}
                />
              </button>
            ))}
          </div>

          {rating > 0 && (
            <p className="text-center text-sm font-medium text-gray-600 mb-6">
              {['','Poor','Fair','Good','Very Good','Excellent'][rating]}
            </p>
          )}

          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Your review <span className="text-gray-400">(optional)</span>
            </label>
            <textarea
              value={comment}
              onChange={e => setComment(e.target.value)}
              rows={5}
              className="input-field resize-none"
              placeholder="Share your experience with this course..."
            />
          </div>

          <div className="flex gap-3">
            <button
              onClick={() => mutation.mutate()}
              disabled={rating === 0 || mutation.isPending}
              className="btn-primary flex-1 py-3"
            >
              {mutation.isPending ? 'Submitting...' : 'Submit Review'}
            </button>
            <button onClick={() => navigate(-1)} className="btn-secondary px-6">
              Cancel
            </button>
          </div>
        </div>
      </div>
    </MainLayout>
  );
}