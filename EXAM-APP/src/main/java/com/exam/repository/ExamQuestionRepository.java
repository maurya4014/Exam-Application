package com.exam.repository;

import com.exam.entity.ExamQuestion;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ExamQuestionRepository extends JpaRepository<ExamQuestion, Long> {
    List<ExamQuestion> findByExamId(Long examId);
    boolean existsByExamIdAndQuestionId(Long examId, Long questionId);
    void deleteByExamIdAndQuestionId(Long examId, Long questionId);
}