package com.exam.service;

import com.exam.entity.SubmittedAnswer;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class EvaluationServiceImpl implements EvaluationService {

    @Override
    public int evaluate(List<SubmittedAnswer> submittedAnswers) {
        int score = 0;
        for (SubmittedAnswer answer : submittedAnswers) {
            boolean isCorrect = answer.getSelectedOption()
                    .equalsIgnoreCase(answer.getQuestion().getCorrectOption());
            if (isCorrect) {
                score += answer.getQuestion().getMarks();
            }
        }
        return score;
    }
}