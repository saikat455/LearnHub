import api from './axios';

export const getCoursesApi = (params) => api.get('/courses', { params });
export const getCourseApi = (slug) => api.get(`/courses/${slug}`);
export const createCourseApi = (data) => api.post('/courses', data);
export const updateCourseApi = (id, data) => api.put(`/courses/${id}`, data);
export const deleteCourseApi = (id) => api.delete(`/courses/${id}`);
export const getMyCoursesApi = () => api.get('/courses/instructor/me');
export const getCourseByIdApi = (id) => api.get(`/courses/id/${id}`);
// export const uploadThumbnailApi     = (courseId, formData) =>
//   api.post(`/upload/thumbnail/${courseId}`, formData, { headers: { 'Content-Type': 'multipart/form-data' } });