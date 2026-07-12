package com.exam.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import lombok.Data;

@Data
public class AnswerSubmission {

    @NotNull(message = "Question id is required")
    private Long questionId;

    @NotNull(message = "Selected option is required")
    @Pattern(regexp = "[A-D]", message = "Selected option must be A, B, C, or D")
    private String selectedOption;
}