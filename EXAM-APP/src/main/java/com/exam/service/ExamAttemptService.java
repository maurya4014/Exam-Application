package com.exam.service;

import com.exam.dto.AttemptResultResponse;
import com.exam.dto.StartAttemptResponse;
import com.exam.dto.SubmitAttemptRequest;

public interface ExamAttemptService {
    StartAttemptResponse startAttempt(Long examId, String studentEmail);
    AttemptResultResponse submitAttempt(Long attemptId, SubmitAttemptRequest request, String studentEmail);
}