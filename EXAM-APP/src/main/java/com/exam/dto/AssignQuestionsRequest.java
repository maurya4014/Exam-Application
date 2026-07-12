package com.exam.dto;

import jakarta.validation.constraints.NotEmpty;
import lombok.Data;

import java.util.List;

@Data
public class AssignQuestionsRequest {

    @NotEmpty(message = "At least one question id is required")
    private List<Long> questionIds;
}