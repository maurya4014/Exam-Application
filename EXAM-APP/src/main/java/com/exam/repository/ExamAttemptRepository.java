package com.exam.repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.exam.entity.ExamAttempt;

public interface ExamAttemptRepository extends JpaRepository<ExamAttempt, Long> {
    Optional<ExamAttempt> findByStudentIdAndExamIdAndStatus(Long studentId, Long examId, ExamAttempt.Status status);
    
    List<ExamAttempt> findByStatusAndEndTimeBefore(
            ExamAttempt.Status status,
            LocalDateTime endTime
    );
}