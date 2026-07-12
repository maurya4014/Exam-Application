package com.exam.service;

import com.exam.dto.*;
import com.exam.entity.*;
import com.exam.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional
public class ExamAttemptServiceImpl implements ExamAttemptService {

    private final ExamRepository examRepository;
    private final ExamAttemptRepository examAttemptRepository;
    private final ExamQuestionRepository examQuestionRepository;
    private final SubmittedAnswerRepository submittedAnswerRepository;
    private final UserRepository userRepository;
    private final QuestionRepository questionRepository;
    private final EvaluationService evaluationService;

    @Override
    public StartAttemptResponse startAttempt(Long examId, String studentEmail) {
        User student = userRepository.findByEmail(studentEmail)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));

        Exam exam = examRepository.findById(examId)
                .orElseThrow(() -> new IllegalArgumentException("Exam not found with id: " + examId));

        if (exam.getStatus() != Exam.Status.PUBLISHED) {
            throw new IllegalArgumentException("Exam is not published yet");
        }

        examAttemptRepository.findByStudentIdAndExamIdAndStatus(student.getId(), examId, ExamAttempt.Status.IN_PROGRESS)
                .ifPresent(a -> {
                    throw new IllegalArgumentException("You already have an in-progress attempt for this exam");
                });

        LocalDateTime startTime = LocalDateTime.now();
        LocalDateTime endTime = startTime.plusMinutes(exam.getDurationMinutes());

        ExamAttempt attempt = ExamAttempt.builder()
                .student(student)
                .exam(exam)
                .startTime(startTime)
                .endTime(endTime)
                .status(ExamAttempt.Status.IN_PROGRESS)
                .build();

        examAttemptRepository.save(attempt);

        List<QuestionForStudentResponse> questions = examQuestionRepository.findByExamId(examId).stream()
                .map(eq -> {
                    Question q = eq.getQuestion();
                    return QuestionForStudentResponse.builder()
                            .id(q.getId())
                            .questionText(q.getQuestionText())
                            .optionA(q.getOptionA())
                            .optionB(q.getOptionB())
                            .optionC(q.getOptionC())
                            .optionD(q.getOptionD())
                            .build();
                })
                .toList();

        return StartAttemptResponse.builder()
                .attemptId(attempt.getId())
                .examId(exam.getId())
                .examTitle(exam.getTitle())
                .startTime(startTime)
                .endTime(endTime)
                .questions(questions)
                .build();
    }

    @Override
    public AttemptResultResponse submitAttempt(Long attemptId, SubmitAttemptRequest request, String studentEmail) {
        ExamAttempt attempt = examAttemptRepository.findById(attemptId)
                .orElseThrow(() -> new IllegalArgumentException("Attempt not found with id: " + attemptId));

        if (!attempt.getStudent().getEmail().equals(studentEmail)) {
            throw new IllegalArgumentException("This attempt does not belong to you");
        }

        if (attempt.getStatus() == ExamAttempt.Status.SUBMITTED) {
            throw new IllegalArgumentException("This attempt has already been submitted");
        }

        if (LocalDateTime.now().isAfter(attempt.getEndTime())) {
            attempt.setStatus(ExamAttempt.Status.SUBMITTED);
            examAttemptRepository.save(attempt);
            throw new IllegalArgumentException("Time is up. This attempt has been auto-submitted with no answers recorded.");
        }

        List<ExamQuestion> validQuestions = examQuestionRepository.findByExamId(attempt.getExam().getId());
        Set<Long> validQuestionIds = validQuestions.stream()
                .map(eq -> eq.getQuestion().getId())
                .collect(Collectors.toSet());

        List<SubmittedAnswer> submittedAnswers = request.getAnswers().stream()
                .map(ans -> {
                    if (!validQuestionIds.contains(ans.getQuestionId())) {
                        throw new IllegalArgumentException("Question " + ans.getQuestionId() + " does not belong to this exam");
                    }
                    Question question = questionRepository.findById(ans.getQuestionId())
                            .orElseThrow(() -> new IllegalArgumentException("Question not found with id: " + ans.getQuestionId()));

                    return SubmittedAnswer.builder()
                            .attempt(attempt)
                            .question(question)
                            .selectedOption(ans.getSelectedOption().toUpperCase())
                            .build();
                })
                .toList();

        submittedAnswerRepository.saveAll(submittedAnswers);

        int score = evaluationService.evaluate(submittedAnswers);

        attempt.setScore(score);
        attempt.setStatus(ExamAttempt.Status.SUBMITTED);
        examAttemptRepository.save(attempt);

        int totalMarks = validQuestions.stream()
                .mapToInt(eq -> eq.getQuestion().getMarks())
                .sum();

        return AttemptResultResponse.builder()
                .attemptId(attempt.getId())
                .score(score)
                .totalMarks(totalMarks)
                .status(attempt.getStatus().name())
                .build();
    }
}