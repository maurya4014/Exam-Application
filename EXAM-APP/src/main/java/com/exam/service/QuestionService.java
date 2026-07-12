package com.exam.service;

import com.exam.dto.QuestionRequest;
import com.exam.dto.QuestionResponse;

import java.util.List;

public interface QuestionService {
    QuestionResponse create(QuestionRequest request);
    List<QuestionResponse> getAll();
    QuestionResponse getById(Long id);
    QuestionResponse update(Long id, QuestionRequest request);
    void delete(Long id);
}