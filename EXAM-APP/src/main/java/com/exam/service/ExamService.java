package com.exam.service;

import com.exam.dto.AssignQuestionsRequest;
import com.exam.dto.ExamRequest;
import com.exam.dto.ExamResponse;
import com.exam.dto.QuestionResponse;

import java.util.List;

public interface ExamService {
    ExamResponse create(ExamRequest request, String creatorEmail);
    List<ExamResponse> getAll();
    ExamResponse getById(Long id);
    ExamResponse update(Long id, ExamRequest request);
    void delete(Long id);
    ExamResponse publish(Long id);
    void assignQuestions(Long examId, AssignQuestionsRequest request);
    void removeQuestion(Long examId, Long questionId);
    List<QuestionResponse> getQuestionsForExam(Long examId);

    List<ExamResponse> getPublished();
}