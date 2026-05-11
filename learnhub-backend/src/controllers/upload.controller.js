const uploadService  = require('../services/upload.service');
const courseModel    = require('../models/course.model');
const lessonModel    = require('../models/lesson.model');
const { success, error } = require('../utils/response.utils');

const uploadCourseThumbnail = async (req, res, next) => {
  try {
    if (!req.file) return error(res, 'No file uploaded', 400);

    const course = await courseModel.getCourseById(req.params.course_id);
    if (!course) return error(res, 'Course not found', 404);

    if (course.instructor_id !== req.user.id && req.user.role !== 'admin') {
      return error(res, 'Not authorized', 403);
    }

    // Delete old thumbnail if exists
    if (course.thumbnail) uploadService.deleteFile(course.thumbnail);

    // Optimize image to webp
    const optimizedPath = await uploadService.optimizeThumbnail(req.file.path);
    const fileUrl       = uploadService.getFileUrl(optimizedPath);

    const updated = await courseModel.updateCourse(req.params.course_id, { thumbnail: fileUrl });

    return success(res, { thumbnail: fileUrl, course: updated }, 'Thumbnail uploaded successfully');
  } catch (err) { next(err); }
};

const uploadLessonVideo = async (req, res, next) => {
  try {
    if (!req.file) return error(res, 'No file uploaded', 400);

    const lesson = await lessonModel.getLessonById(req.params.lesson_id);
    if (!lesson) return error(res, 'Lesson not found', 404);

    const course = await courseModel.getCourseById(lesson.course_id);
    if (course.instructor_id !== req.user.id && req.user.role !== 'admin') {
      uploadService.deleteFile(req.file.path);
      return error(res, 'Not authorized', 403);
    }

    // Delete old video if exists
    if (lesson.video_url) uploadService.deleteFile(lesson.video_url);

    const fileUrl = uploadService.getFileUrl(req.file.path);
    const updated = await lessonModel.updateLesson(req.params.lesson_id, { video_url: fileUrl });

    return success(res, { video_url: fileUrl, lesson: updated }, 'Video uploaded successfully');
  } catch (err) { next(err); }
};

const uploadAvatar = async (req, res, next) => {
  try {
    if (!req.file) return error(res, 'No file uploaded', 400);

    const optimizedPath = await uploadService.optimizeThumbnail(req.file.path);
    const fileUrl       = uploadService.getFileUrl(optimizedPath);

    const { updateUser } = require('../models/user.model');
    const updated = await updateUser(req.user.id, { avatar: fileUrl });

    return success(res, { avatar: fileUrl, user: updated }, 'Avatar uploaded successfully');
  } catch (err) { next(err); }
};

module.exports = { uploadCourseThumbnail, uploadLessonVideo, uploadAvatar };