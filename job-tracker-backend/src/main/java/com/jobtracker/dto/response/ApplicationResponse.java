package com.jobtracker.dto.response;

import com.jobtracker.model.ApplicationStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ApplicationResponse {
    private UUID id;
    private String company;
    private String role;
    private ApplicationStatus status;
    private LocalDate appliedDate;
    private String notes;
    private String jobUrl;
    private String location;
    private Integer salaryMin;
    private Integer salaryMax;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
