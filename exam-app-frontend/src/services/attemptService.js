// src/services/attemptService.js
import api from './api';

export const startAttempt = (examId) => api.post(`/attempts/start/${examId}`);
export const submitAttempt = (attemptId, answers) =>
  api.post(`/attempts/submit/${attemptId}`, { answers });