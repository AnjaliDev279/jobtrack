package com.jobtracker.dto.request;

import com.jobtracker.model.ApplicationStatus;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Data;

import java.time.LocalDate;

@Data
public class ApplicationRequest {

    @NotBlank(message = "Company is required")
    @Size(max = 255, message = "Company must be at most 255 characters")
    private String company;

    @NotBlank(message = "Role is required")
    @Size(max = 255, message = "Role must be at most 255 characters")
    private String role;

    @NotNull(message = "Status is required")
    private ApplicationStatus status;

    @NotNull(message = "Applied date is required")
    private LocalDate appliedDate;

    private String notes;

    @Size(max = 500, message = "Job URL must be at most 500 characters")
    private String jobUrl;

    @Size(max = 255, message = "Location must be at most 255 characters")
    private String location;

    private Integer salaryMin;
    private Integer salaryMax;
}
