const enrollmentService = require('../services/enrollment.service');
const { success } = require('../utils/response.utils');

const enroll = async (req, res, next) => {
  try {
    const enrollment = await enrollmentService.enroll(req.user.id, req.params.course_id);
    return success(res, enrollment, 'Enrolled successfully', 201);
  } catch (err) { next(err); }
};

const unenroll = async (req, res, next) => {
  try {
    await enrollmentService.unenroll(req.user.id, req.params.course_id);
    return success(res, null, 'Unenrolled successfully');
  } catch (err) { next(err); }
};

const getMyEnrollments = async (req, res, next) => {
  try {
    const data = await enrollmentService.getMyEnrollments(req.user.id);
    return success(res, data, 'Enrollments fetched');
  } catch (err) { next(err); }
};

const getCourseStudents = async (req, res, next) => {
  try {
    const data = await enrollmentService.getCourseStudents(req.params.course_id, req.user.id, req.user.role);
    return success(res, data, 'Students fetched');
  } catch (err) { next(err); }
};

const checkEnrollment = async (req, res, next) => {
  try {
    const enrolled = await enrollmentService.checkEnrollment(req.user.id, req.params.course_id);
    return success(res, { enrolled }, 'Enrollment status');
  } catch (err) { next(err); }
};

module.exports = { enroll, unenroll, getMyEnrollments, getCourseStudents, checkEnrollment };