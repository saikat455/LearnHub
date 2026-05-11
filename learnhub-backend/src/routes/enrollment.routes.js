const express = require('express');
const router  = express.Router();
const { enroll, unenroll, getMyEnrollments, getCourseStudents, checkEnrollment } = require('../controllers/enrollment.controller');
const { authenticate } = require('../middleware/auth.middleware');
const { authorize }    = require('../middleware/role.middleware');

router.post('/:course_id',         authenticate, authorize('student'), enroll);
router.delete('/:course_id',       authenticate, authorize('student'), unenroll);
router.get('/my/courses',          authenticate, authorize('student'), getMyEnrollments);
router.get('/:course_id/check',    authenticate, checkEnrollment);
router.get('/:course_id/students', authenticate, authorize('instructor', 'admin'), getCourseStudents);

module.exports = router;