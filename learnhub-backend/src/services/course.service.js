const courseModel = require('../models/course.model');
const pool = require('../config/db');

const slugify = (text) => {
  return text.toLowerCase().trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/--+/g, '-');
};

const makeUniqueSlug = async (title) => {
  let slug = slugify(title);
  const existing = await pool.query(`SELECT id FROM courses WHERE slug LIKE $1`, [`${slug}%`]);
  if (existing.rows.length > 0) {
    slug = `${slug}-${Date.now()}`;
  }
  return slug;
};

const createCourse = async (instructorId, body) => {
  const { title, description, category_id, price, level, language, requirements, what_you_learn } = body;
  if (!title) {
    const err = new Error('Course title is required');
    err.statusCode = 400;
    throw err;
  }
  const slug = await makeUniqueSlug(title);
  return courseModel.createCourse({
    instructor_id: instructorId,
    category_id: category_id || null,
    title, slug, description, price, level, language,
    requirements, what_you_learn,
  });
};

const getAllCourses = async (query) => {
  return courseModel.getAllCourses(query);
};

const getCourseBySlug = async (slug) => {
  const course = await courseModel.getCourseBySlug(slug);
  if (!course) {
    const err = new Error('Course not found');
    err.statusCode = 404;
    throw err;
  }
  return course;
};

const updateCourse = async (courseId, instructorId, body, userRole) => {
  const course = await courseModel.getCourseById(courseId);
  if (!course) {
    const err = new Error('Course not found');
    err.statusCode = 404;
    throw err;
  }
  if (course.instructor_id !== instructorId && userRole !== 'admin') {
    const err = new Error('You are not authorized to update this course');
    err.statusCode = 403;
    throw err;
  }
  const allowed = ['title','description','category_id','price','level','language','requirements','what_you_learn','status','thumbnail'];
  const fields = {};
  allowed.forEach(key => { if (body[key] !== undefined) fields[key] = body[key]; });
  if (body.title) fields.slug = await makeUniqueSlug(body.title);
  return courseModel.updateCourse(courseId, fields);
};

const deleteCourse = async (courseId, instructorId, userRole) => {
  const course = await courseModel.getCourseById(courseId);
  if (!course) {
    const err = new Error('Course not found');
    err.statusCode = 404;
    throw err;
  }
  if (course.instructor_id !== instructorId && userRole !== 'admin') {
    const err = new Error('You are not authorized to delete this course');
    err.statusCode = 403;
    throw err;
  }
  await courseModel.deleteCourse(courseId);
};

const getInstructorCourses = async (instructorId) => {
  return courseModel.getInstructorCourses(instructorId);
};

module.exports = { createCourse, getAllCourses, getCourseBySlug, updateCourse, deleteCourse, getInstructorCourses };