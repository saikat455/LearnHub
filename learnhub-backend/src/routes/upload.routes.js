const express = require('express');
const router  = express.Router();
const { uploadCourseThumbnail, uploadLessonVideo, uploadAvatar } = require('../controllers/upload.controller');
const { authenticate } = require('../middleware/auth.middleware');
const { authorize }    = require('../middleware/role.middleware');
const upload           = require('../middleware/upload.middleware');

router.post(
  '/thumbnail/:course_id',
  authenticate,
  authorize('instructor', 'admin'),
  upload.single('thumbnail'),
  uploadCourseThumbnail
);

router.post(
  '/video/:lesson_id',
  authenticate,
  authorize('instructor', 'admin'),
  upload.single('video'),
  uploadLessonVideo
);

router.post(
  '/avatar',
  authenticate,
  upload.single('avatar'),
  uploadAvatar
);

module.exports = router;