package com.exam.service;

import com.exam.dto.AssignQuestionsRequest;
import com.exam.dto.ExamRequest;
import com.exam.dto.ExamResponse;
import com.exam.dto.QuestionResponse;
import com.exam.entity.Exam;
import com.exam.entity.ExamQuestion;
import com.exam.entity.Question;
import com.exam.entity.User;
import com.exam.repository.ExamQuestionRepository;
import com.exam.repository.ExamRepository;
import com.exam.repository.QuestionRepository;
import com.exam.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional
public class ExamServiceImpl implements ExamService {

    private final ExamRepository examRepository;
    private final ExamQuestionRepository examQuestionRepository;
    private final QuestionRepository questionRepository;
    private final UserRepository userRepository;

    @Override
    public ExamResponse create(ExamRequest request, String creatorEmail) {
        User creator = userRepository.findByEmail(creatorEmail)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));

        Exam exam = Exam.builder()
                .title(request.getTitle())
                .durationMinutes(request.getDurationMinutes())
                .status(Exam.Status.DRAFT)
                .createdBy(creator)
                .build();

        return toResponse(examRepository.save(exam));
    }

    @Override
    public List<ExamResponse> getAll() {
        return examRepository.findAll().stream()
                .map(this::toResponse)
                .toList();
    }

    @Override
    public ExamResponse getById(Long id) {
        return toResponse(findExamOrThrow(id));
    }

    @Override
    public ExamResponse update(Long id, ExamRequest request) {
        Exam exam = findExamOrThrow(id);
        exam.setTitle(request.getTitle());
        exam.setDurationMinutes(request.getDurationMinutes());
        return toResponse(examRepository.save(exam));
    }

    @Override
    public void delete(Long id) {
        if (!examRepository.existsById(id)) {
            throw new IllegalArgumentException("Exam not found with id: " + id);
        }
        examRepository.deleteById(id);
    }

    @Override
    public ExamResponse publish(Long id) {
        Exam exam = findExamOrThrow(id);

        if (examQuestionRepository.findByExamId(id).isEmpty()) {
            throw new IllegalArgumentException("Cannot publish an exam with no questions assigned");
        }

        exam.setStatus(Exam.Status.PUBLISHED);
        return toResponse(examRepository.save(exam));
    }

    @Override
    public void assignQuestions(Long examId, AssignQuestionsRequest request) {
        Exam exam = findExamOrThrow(examId);

        for (Long questionId : request.getQuestionIds()) {
            if (examQuestionRepository.existsByExamIdAndQuestionId(examId, questionId)) {
                continue;
            }
            Question question = questionRepository.findById(questionId)
                    .orElseThrow(() -> new IllegalArgumentException("Question not found with id: " + questionId));

            ExamQuestion examQuestion = ExamQuestion.builder()
                    .exam(exam)
                    .question(question)
                    .build();
            examQuestionRepository.save(examQuestion);
        }
    }

    @Override
    public void removeQuestion(Long examId, Long questionId) {
        examQuestionRepository.deleteByExamIdAndQuestionId(examId, questionId);
    }

    @Override
    public List<QuestionResponse> getQuestionsForExam(Long examId) {
        return examQuestionRepository.findByExamId(examId).stream()
                .map(eq -> {
                    Question q = eq.getQuestion();
                    return QuestionResponse.builder()
                            .id(q.getId())
                            .questionText(q.getQuestionText())
                            .optionA(q.getOptionA())
                            .optionB(q.getOptionB())
                            .optionC(q.getOptionC())
                            .optionD(q.getOptionD())
                            .correctOption(q.getCorrectOption())
                            .marks(q.getMarks())
                            .build();
                })
                .toList();
    }

    private Exam findExamOrThrow(Long id) {
        return examRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Exam not found with id: " + id));
    }

    private ExamResponse toResponse(Exam exam) {
        return ExamResponse.builder()
                .id(exam.getId())
                .title(exam.getTitle())
                .durationMinutes(exam.getDurationMinutes())
                .status(exam.getStatus().name())
                .createdByName(exam.getCreatedBy().getName())
                .build();
    }

	@Override
		    public List<ExamResponse> getPublished() {
		        return examRepository.findByStatus(Exam.Status.PUBLISHED).stream()
		                .map(this::toResponse)
		                .toList();
		        
		        
	}

   
}