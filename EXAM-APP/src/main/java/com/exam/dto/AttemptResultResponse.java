package com.exam.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class AttemptResultResponse {
    private Long attemptId;
    private Integer score;
    private Integer totalMarks;
    private String status;
}