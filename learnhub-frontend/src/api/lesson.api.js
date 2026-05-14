import api from './axios';

export const getLessonsApi       = (courseId)  => api.get(`/lessons/course/${courseId}`);
export const createLessonApi     = (data)      => api.post('/lessons', data);
export const updateLessonApi     = (id, data)  => api.put(`/lessons/${id}`, data);
export const deleteLessonApi     = (id)        => api.delete(`/lessons/${id}`);
export const reorderLessonsApi   = (data)      => api.put('/lessons/reorder', data);
export const markProgressApi     = (id, data)  => api.post(`/lessons/${id}/progress`, data);
export const getCourseProgressApi = (courseId) => api.get(`/lessons/progress/${courseId}`);
// export const uploadVideoApi      = (lessonId, formData) =>
//   api.post(`/upload/video/${lessonId}`, formData, { headers: { 'Content-Type': 'multipart/form-data' } });