import api from './api';

export const getAllExams = () => api.get('/exams');
export const getExamById = (id) => api.get(`/exams/${id}`);
export const createExam = (data) => api.post('/exams', data);
export const updateExam = (id, data) => api.put(`/exams/${id}`, data);
export const deleteExam = (id) => api.delete(`/exams/${id}`);
export const publishExam = (id) => api.put(`/exams/${id}/publish`);
export const assignQuestions = (examId, questionIds) =>
  api.post(`/exams/${examId}/questions`, { questionIds });
export const getExamQuestions = (examId) => api.get(`/exams/${examId}/questions`);
export const removeQuestionFromExam = (examId, questionId) =>
  api.delete(`/exams/${examId}/questions/${questionId}`);