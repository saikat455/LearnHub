const courseService = require('../services/course.service');
const courseModel = require('../models/course.model');
const { success, error } = require('../utils/response.utils');

const createCourse = async (req, res, next) => {
  try {
    const course = await courseService.createCourse(req.user.id, req.body);
    return success(res, course, 'Course created successfully', 201);
  } catch (err) { next(err); }
};

const getAllCourses = async (req, res, next) => {
  try {
    const { category_id, level, search, page, limit } = req.query;
    const data = await courseService.getAllCourses({ category_id, level, search, page, limit });
    return success(res, data, 'Courses fetched');
  } catch (err) { next(err); }
};

const getCourse = async (req, res, next) => {
  try {
    const course = await courseService.getCourseBySlug(req.params.slug);
    return success(res, course, 'Course fetched');
  } catch (err) { next(err); }
};

const getCourseById = async (req, res, next) => {
  try {
    const course = await courseModel.getCourseById(req.params.id);
    if (!course) return error(res, 'Course not found', 404);
    return success(res, course, 'Course fetched');
  } catch (err) { next(err); }
};

const updateCourse = async (req, res, next) => {
  try {
    const course = await courseService.updateCourse(req.params.id, req.user.id, req.body, req.user.role);
    return success(res, course, 'Course updated');
  } catch (err) { next(err); }
};

const deleteCourse = async (req, res, next) => {
  try {
    await courseService.deleteCourse(req.params.id, req.user.id, req.user.role);
    return success(res, null, 'Course deleted');
  } catch (err) { next(err); }
};

const getMyCoursesAsInstructor = async (req, res, next) => {
  try {
    const courses = await courseService.getInstructorCourses(req.user.id);
    return success(res, courses, 'Your courses fetched');
  } catch (err) { next(err); }
};

module.exports = {
  createCourse, getAllCourses, getCourse, getCourseById,
  updateCourse, deleteCourse, getMyCoursesAsInstructor
};