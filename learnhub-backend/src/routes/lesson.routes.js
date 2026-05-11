const express = require('express');
const router  = express.Router();
const {
  createLesson, getLessonsByCourse, getLesson,
  updateLesson, deleteLesson, reorderLessons,
  markProgress, getCourseProgress,
} = require('../controllers/lesson.controller');
const { authenticate }  = require('../middleware/auth.middleware');
const { authorize }     = require('../middleware/role.middleware');

// Public (free preview lessons show limited content)
router.get('/course/:course_id', getLessonsByCourse);
router.get('/:id',               getLesson);

// Instructor only
router.post('/',                 authenticate, authorize('instructor', 'admin'), createLesson);
router.put('/reorder',           authenticate, authorize('instructor', 'admin'), reorderLessons);
router.put('/:id',               authenticate, authorize('instructor', 'admin'), updateLesson);
router.delete('/:id',            authenticate, authorize('instructor', 'admin'), deleteLesson);

// Student only
router.post('/:id/progress',                    authenticate, authorize('student'), markProgress);
router.get('/progress/:course_id',              authenticate, authorize('student'), getCourseProgress);

module.exports = router;