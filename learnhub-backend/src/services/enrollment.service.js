const enrollmentModel = require('../models/enrollment.model');
const courseModel     = require('../models/course.model');

const enroll = async (student_id, course_id) => {
  const course = await courseModel.getCourseById(course_id);
  if (!course) {
    const err = new Error('Course not found'); err.statusCode = 404; throw err;
  }
  if (course.status !== 'published') {
    const err = new Error('Cannot enroll in an unpublished course'); err.statusCode = 400; throw err;
  }
  const already = await enrollmentModel.isEnrolled({ student_id, course_id });
  if (already) {
    const err = new Error('You are already enrolled in this course'); err.statusCode = 409; throw err;
  }
  return enrollmentModel.enrollStudent({ student_id, course_id });
};

const unenroll = async (student_id, course_id) => {
  const already = await enrollmentModel.isEnrolled({ student_id, course_id });
  if (!already) {
    const err = new Error('You are not enrolled in this course'); err.statusCode = 400; throw err;
  }
  await enrollmentModel.unenrollStudent({ student_id, course_id });
};

const getMyEnrollments = async (student_id) => {
  return enrollmentModel.getStudentEnrollments(student_id);
};

const getCourseStudents = async (course_id, instructor_id, userRole) => {
  const course = await courseModel.getCourseById(course_id);
  if (!course) {
    const err = new Error('Course not found'); err.statusCode = 404; throw err;
  }
  if (course.instructor_id !== instructor_id && userRole !== 'admin') {
    const err = new Error('Not authorized'); err.statusCode = 403; throw err;
  }
  return enrollmentModel.getCourseEnrollments(course_id);
};

const checkEnrollment = async (student_id, course_id) => {
  return enrollmentModel.isEnrolled({ student_id, course_id });
};

module.exports = { enroll, unenroll, getMyEnrollments, getCourseStudents, checkEnrollment };