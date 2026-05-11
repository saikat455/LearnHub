const lessonModel  = require('../models/lesson.model');
const courseModel  = require('../models/course.model');
const progressModel = require('../models/progress.model');

const verifyCourseOwnership = async (course_id, instructor_id, userRole) => {
  const course = await courseModel.getCourseById(course_id);
  if (!course) {
    const err = new Error('Course not found'); err.statusCode = 404; throw err;
  }
  if (course.instructor_id !== instructor_id && userRole !== 'admin') {
    const err = new Error('Not authorized to modify this course'); err.statusCode = 403; throw err;
  }
  return course;
};

const createLesson = async (instructorId, userRole, body) => {
  const { course_id, title, description, type, video_url, content, duration, is_free_preview } = body;
  if (!course_id || !title) {
    const err = new Error('course_id and title are required'); err.statusCode = 400; throw err;
  }
  await verifyCourseOwnership(course_id, instructorId, userRole);
  const lastPos = await lessonModel.getLastPosition(course_id);
  const lesson  = await lessonModel.createLesson({
    course_id, title, description, type, video_url,
    content, duration, is_free_preview,
    position: lastPos + 1,
  });
  await lessonModel.updateCourseTotals(course_id);
  return lesson;
};

const getLessonsByCourse = async (course_id, user) => {
  const lessons = await lessonModel.getLessonsByCourse(course_id);
  // If not logged in or not enrolled/instructor, hide non-free lesson content
  if (!user || (user.role === 'student')) {
    return lessons.map(l => ({
      ...l,
      video_url: l.is_free_preview ? l.video_url : null,
      content:   l.is_free_preview ? l.content   : null,
    }));
  }
  return lessons;
};

const getLesson = async (id, user) => {
  const lesson = await lessonModel.getLessonById(id);
  if (!lesson) {
    const err = new Error('Lesson not found'); err.statusCode = 404; throw err;
  }
  if (!lesson.is_free_preview && (!user || user.role === 'student')) {
    const err = new Error('Enroll in this course to access this lesson'); err.statusCode = 403; throw err;
  }
  return lesson;
};

const updateLesson = async (lessonId, instructorId, userRole, body) => {
  const lesson = await lessonModel.getLessonById(lessonId);
  if (!lesson) {
    const err = new Error('Lesson not found'); err.statusCode = 404; throw err;
  }
  await verifyCourseOwnership(lesson.course_id, instructorId, userRole);
  const allowed = ['title','description','type','video_url','content','duration','is_free_preview','position'];
  const fields  = {};
  allowed.forEach(k => { if (body[k] !== undefined) fields[k] = body[k]; });
  const updated = await lessonModel.updateLesson(lessonId, fields);
  await lessonModel.updateCourseTotals(lesson.course_id);
  return updated;
};

const deleteLesson = async (lessonId, instructorId, userRole) => {
  const lesson = await lessonModel.getLessonById(lessonId);
  if (!lesson) {
    const err = new Error('Lesson not found'); err.statusCode = 404; throw err;
  }
  await verifyCourseOwnership(lesson.course_id, instructorId, userRole);
  await lessonModel.deleteLesson(lessonId);
  await lessonModel.updateCourseTotals(lesson.course_id);
};

const reorderLessons = async (instructorId, userRole, course_id, lessons) => {
  await verifyCourseOwnership(course_id, instructorId, userRole);
  if (!Array.isArray(lessons) || lessons.length === 0) {
    const err = new Error('lessons array is required'); err.statusCode = 400; throw err;
  }
  await lessonModel.reorderLessons(lessons);
  return lessonModel.getLessonsByCourse(course_id);
};

const markProgress = async (studentId, lessonId, completed) => {
  const lesson = await lessonModel.getLessonById(lessonId);
  if (!lesson) {
    const err = new Error('Lesson not found'); err.statusCode = 404; throw err;
  }
  if (completed) {
    await progressModel.markLessonComplete({ student_id: studentId, lesson_id: lessonId, course_id: lesson.course_id });
  } else {
    await progressModel.markLessonIncomplete({ student_id: studentId, lesson_id: lessonId });
  }
  return progressModel.getCourseCompletionPercent({ student_id: studentId, course_id: lesson.course_id });
};

const getCourseProgress = async (studentId, course_id) => {
  const progress = await progressModel.getProgressByCourse({ student_id: studentId, course_id });
  const summary  = await progressModel.getCourseCompletionPercent({ student_id: studentId, course_id });
  return { progress, summary };
};

module.exports = { createLesson, getLessonsByCourse, getLesson, updateLesson, deleteLesson, reorderLessons, markProgress, getCourseProgress };