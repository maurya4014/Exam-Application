import axiosClient from './axiosClient';

export const attemptApi = {
  startAttempt: (examId) => axiosClient.post(`/attempts/start/${examId}`),
  submitAttempt: (attemptId, answers) =>
    axiosClient.post(`/attempts/submit/${attemptId}`, { answers }),
};
