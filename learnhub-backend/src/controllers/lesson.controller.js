const lessonService = require('../services/lesson.service');
const { success } = require('../utils/response.utils');

const createLesson = async (req, res, next) => {
  try {
    const lesson = await lessonService.createLesson(req.user.id, req.user.role, req.body);
    return success(res, lesson, 'Lesson created', 201);
  } catch (err) { next(err); }
};

const getLessonsByCourse = async (req, res, next) => {
  try {
    const lessons = await lessonService.getLessonsByCourse(req.params.course_id, req.user || null);
    return success(res, lessons, 'Lessons fetched');
  } catch (err) { next(err); }
};

const getLesson = async (req, res, next) => {
  try {
    const lesson = await lessonService.getLesson(req.params.id, req.user || null);
    return success(res, lesson, 'Lesson fetched');
  } catch (err) { next(err); }
};

const updateLesson = async (req, res, next) => {
  try {
    const lesson = await lessonService.updateLesson(req.params.id, req.user.id, req.user.role, req.body);
    return success(res, lesson, 'Lesson updated');
  } catch (err) { next(err); }
};

const deleteLesson = async (req, res, next) => {
  try {
    await lessonService.deleteLesson(req.params.id, req.user.id, req.user.role);
    return success(res, null, 'Lesson deleted');
  } catch (err) { next(err); }
};

const reorderLessons = async (req, res, next) => {
  try {
    const { course_id, lessons } = req.body;
    const updated = await lessonService.reorderLessons(req.user.id, req.user.role, course_id, lessons);
    return success(res, updated, 'Lessons reordered');
  } catch (err) { next(err); }
};

const markProgress = async (req, res, next) => {
  try {
    const { completed } = req.body;
    const result = await lessonService.markProgress(req.user.id, req.params.id, completed);
    return success(res, result, 'Progress updated');
  } catch (err) { next(err); }
};

const getCourseProgress = async (req, res, next) => {
  try {
    const data = await lessonService.getCourseProgress(req.user.id, req.params.course_id);
    return success(res, data, 'Progress fetched');
  } catch (err) { next(err); }
};

module.exports = { createLesson, getLessonsByCourse, getLesson, updateLesson, deleteLesson, reorderLessons, markProgress, getCourseProgress };