const reviewService = require('../services/review.service');
const { success } = require('../utils/response.utils');

const createOrUpdateReview = async (req, res, next) => {
  try {
    const { rating, comment } = req.body;
    const review = await reviewService.createOrUpdateReview(req.user.id, req.params.course_id, { rating, comment });
    return success(res, review, 'Review submitted', 201);
  } catch (err) { next(err); }
};

const getCourseReviews = async (req, res, next) => {
  try {
    const data = await reviewService.getCourseReviews(req.params.course_id);
    return success(res, data, 'Reviews fetched');
  } catch (err) { next(err); }
};

const deleteReview = async (req, res, next) => {
  try {
    await reviewService.deleteReview(req.user.id, req.params.course_id, req.user.role);
    return success(res, null, 'Review deleted');
  } catch (err) { next(err); }
};

module.exports = { createOrUpdateReview, getCourseReviews, deleteReview };