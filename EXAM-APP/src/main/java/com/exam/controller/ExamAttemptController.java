package com.exam.controller;

import com.exam.dto.AttemptResultResponse;
import com.exam.dto.StartAttemptResponse;
import com.exam.dto.SubmitAttemptRequest;
import com.exam.service.ExamAttemptService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/attempts")
@RequiredArgsConstructor
@PreAuthorize("hasRole('STUDENT')")
public class ExamAttemptController {

    private final ExamAttemptService examAttemptService;

    @PostMapping("/start/{examId}")
    public ResponseEntity<StartAttemptResponse> start(@PathVariable Long examId, Authentication authentication) {
        return ResponseEntity.ok(examAttemptService.startAttempt(examId, authentication.getName()));
    }

    @PostMapping("/submit/{attemptId}")
    public ResponseEntity<AttemptResultResponse> submit(@PathVariable Long attemptId,
                                                         @Valid @RequestBody SubmitAttemptRequest request,
                                                         Authentication authentication) {
        return ResponseEntity.ok(examAttemptService.submitAttempt(attemptId, request, authentication.getName()));
    }
}