import api from './axios';

export const enrollApi           = (courseId) => api.post(`/enrollments/${courseId}`);
export const unenrollApi         = (courseId) => api.delete(`/enrollments/${courseId}`);
export const getMyEnrollmentsApi = ()         => api.get('/enrollments/my/courses');
export const checkEnrollmentApi  = (courseId) => api.get(`/enrollments/${courseId}/check`);
export const getCourseStudentsApi = (courseId) => api.get(`/enrollments/${courseId}/students`);