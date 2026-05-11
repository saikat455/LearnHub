const reviewModel     = require('../models/review.model');
const enrollmentModel = require('../models/enrollment.model');

const createOrUpdateReview = async (student_id, course_id, { rating, comment }) => {
  if (!rating || rating < 1 || rating > 5) {
    const err = new Error('Rating must be between 1 and 5'); err.statusCode = 400; throw err;
  }
  const enrolled = await enrollmentModel.isEnrolled({ student_id, course_id });
  if (!enrolled) {
    const err = new Error('You must be enrolled to review this course'); err.statusCode = 403; throw err;
  }
  return reviewModel.createReview({ course_id, student_id, rating, comment });
};

const getCourseReviews = async (course_id) => {
  const reviews = await reviewModel.getReviewsByCourse(course_id);
  const summary = await reviewModel.getRatingSummary(course_id);
  return { reviews, summary };
};

const deleteReview = async (student_id, course_id, userRole) => {
  const review = await reviewModel.getReviewByStudent({ course_id, student_id });
  if (!review) {
    const err = new Error('Review not found'); err.statusCode = 404; throw err;
  }
  if (review.student_id !== student_id && userRole !== 'admin') {
    const err = new Error('Not authorized'); err.statusCode = 403; throw err;
  }
  await reviewModel.deleteReview({ course_id, student_id });
};

module.exports = { createOrUpdateReview, getCourseReviews, deleteReview };