package com.exam.service;

import com.exam.entity.SubmittedAnswer;

import java.util.List;

public interface EvaluationService {
    int evaluate(List<SubmittedAnswer> submittedAnswers);
}