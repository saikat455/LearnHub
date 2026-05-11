const express = require('express');
const router  = express.Router();
const { createOrUpdateReview, getCourseReviews, deleteReview } = require('../controllers/review.controller');
const { authenticate } = require('../middleware/auth.middleware');
const { authorize }    = require('../middleware/role.middleware');

router.get('/:course_id',    getCourseReviews);
router.post('/:course_id',   authenticate, authorize('student'), createOrUpdateReview);
router.delete('/:course_id', authenticate, authorize('student'), deleteReview);

module.exports = router;