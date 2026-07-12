package com.exam.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.exam.entity.Exam;

public interface ExamRepository extends JpaRepository<Exam, Long> {
	
	List<Exam> findByStatus(Exam.Status status);
}