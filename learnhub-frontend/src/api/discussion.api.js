import api from './axios';

export const getDiscussionsApi  = (lessonId)      => api.get(`/discussions/lesson/${lessonId}`);
export const createPostApi      = (data)          => api.post('/discussions', data);
export const updatePostApi      = (id, data)      => api.put(`/discussions/${id}`, data);
export const deletePostApi      = (id)            => api.delete(`/discussions/${id}`);