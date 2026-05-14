import api from './axios';

export const getReviewsApi    = (courseId)        => api.get(`/reviews/${courseId}`);
export const submitReviewApi  = (courseId, data)  => api.post(`/reviews/${courseId}`, data);
export const deleteReviewApi  = (courseId)        => api.delete(`/reviews/${courseId}`);