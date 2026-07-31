import axiosClient from './axiosClient';

export const examApi = {
  getAllExams: () => axiosClient.get('/exams'),
  getPublishedExams: () => axiosClient.get('/exams/published'),
  getExamById: (id) => axiosClient.get(`/exams/${id}`),
  createExam: (data) => axiosClient.post('/exams', data),
  updateExam: (id, data) => axiosClient.put(`/exams/${id}`, data),
  deleteExam: (id) => axiosClient.delete(`/exams/${id}`),
  publishExam: (id) => axiosClient.put(`/exams/${id}/publish`),
  assignQuestions: (examId, questionIds) =>
    axiosClient.post(`/exams/${examId}/questions`, { questionIds }),
  getExamQuestions: (examId) => axiosClient.get(`/exams/${examId}/questions`),
  removeQuestionFromExam: (examId, questionId) =>
    axiosClient.delete(`/exams/${examId}/questions/${questionId}`),
};
