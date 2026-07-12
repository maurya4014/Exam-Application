package com.exam.service;

import com.exam.entity.ExamAttempt;
import com.exam.repository.ExamAttemptRepository;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class ExamScheduler {

    private final ExamAttemptRepository examAttemptRepository;

    @Scheduled(fixedRate = 60000)
    @Transactional
    public void autoSubmitExpiredAttempts() {

        List<ExamAttempt> expiredAttempts =
                examAttemptRepository.findByStatusAndEndTimeBefore(
                        ExamAttempt.Status.IN_PROGRESS,
                        LocalDateTime.now()
                );

        expiredAttempts.forEach(
                attempt -> attempt.setStatus(ExamAttempt.Status.SUBMITTED)
        );

        examAttemptRepository.saveAll(expiredAttempts);
    }
}
