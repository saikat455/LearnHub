const express = require('express');
const router = express.Router();
const {
  createCourse, getAllCourses, getCourse,
  updateCourse, deleteCourse, getMyCoursesAsInstructor
} = require('../controllers/course.controller');
const { authenticate } = require('../middleware/auth.middleware');
const { authorize }    = require('../middleware/role.middleware');

// Public
router.get('/',              getAllCourses);
router.get('/:slug',         getCourse);

// Instructor only
router.post('/',             authenticate, authorize('instructor', 'admin'), createCourse);
router.get('/instructor/me', authenticate, authorize('instructor', 'admin'), getMyCoursesAsInstructor);
router.put('/:id',           authenticate, authorize('instructor', 'admin'), updateCourse);
router.delete('/:id',        authenticate, authorize('instructor', 'admin'), deleteCourse);

module.exports = router;