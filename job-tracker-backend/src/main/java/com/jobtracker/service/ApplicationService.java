package com.jobtracker.service;

import java.util.Arrays;
import java.util.EnumMap;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import com.jobtracker.dto.request.ApplicationRequest;
import com.jobtracker.dto.response.ApplicationResponse;
import com.jobtracker.dto.response.ApplicationStatsResponse;
import com.jobtracker.exception.ResourceNotFoundException;
import com.jobtracker.model.Application;
import com.jobtracker.model.ApplicationStatus;
import com.jobtracker.model.User;
import com.jobtracker.repository.ApplicationRepository;
import com.jobtracker.repository.ApplicationSpecification;
import com.jobtracker.repository.UserRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class ApplicationService {

    private final ApplicationRepository applicationRepository;
    private final UserRepository userRepository;


    public Page<ApplicationResponse> findAll(
            String email,
            ApplicationStatus status,
            String company,
            Pageable pageable
    ) {
        UUID userId = getUserId(email);
        Specification<Application> spec = ApplicationSpecification.buildFilter(userId, status, company);
        return applicationRepository.findAll(spec, pageable).map(this::toResponse);
    }

    public ApplicationResponse create(String email, ApplicationRequest request) {
        User user = getUser(email);
        Application application = Application.builder()
                .user(user)
                .company(request.getCompany())
                .role(request.getRole())
                .status(request.getStatus())
                .appliedDate(request.getAppliedDate())
                .notes(request.getNotes())
                .jobUrl(request.getJobUrl())
                .location(request.getLocation())
                .salaryMin(request.getSalaryMin())
                .salaryMax(request.getSalaryMax())
                .build();
        return toResponse(applicationRepository.save(application));
    }

    public ApplicationResponse findById(String email, UUID id) {
        return toResponse(getOwnedApplication(email, id));
    }

    public ApplicationResponse update(String email, UUID id, ApplicationRequest request) {
        Application application = getOwnedApplication(email, id);
        application.setCompany(request.getCompany());
        application.setRole(request.getRole());
        application.setStatus(request.getStatus());
        application.setAppliedDate(request.getAppliedDate());
        application.setNotes(request.getNotes());
        application.setJobUrl(request.getJobUrl());
        application.setLocation(request.getLocation());
        application.setSalaryMin(request.getSalaryMin());
        application.setSalaryMax(request.getSalaryMax());
        return toResponse(applicationRepository.save(application));
    }

    public void delete(String email, UUID id) {
        Application application = getOwnedApplication(email, id);
        applicationRepository.delete(application);
    }

    public ApplicationStatsResponse getStats(String email) {
        UUID userId = getUserId(email);
        long total = applicationRepository.countByUserId(userId);

        Map<ApplicationStatus, Long> byStatus = Arrays.stream(ApplicationStatus.values())
                .collect(Collectors.toMap(s -> s, s -> 0L, (a, b) -> a, () -> new EnumMap<>(ApplicationStatus.class)));

        applicationRepository.countByStatusForUser(userId).forEach(row -> {
            ApplicationStatus status = (ApplicationStatus) row[0];
            Long count = (Long) row[1];
            byStatus.put(status, count);
        });

        return ApplicationStatsResponse.builder()
                .total(total)
                .byStatus(byStatus)
                .build();
    }

    private Application getOwnedApplication(String email, UUID id) {
        UUID userId = getUserId(email);
        Application application = applicationRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Application not found with id: " + id));

        if (!application.getUser().getId().equals(userId)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Access denied");
        }
        return application;
    }

    private User getUser(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + email));
    }

    private UUID getUserId(String email) {
        return getUser(email).getId();
    }

    private ApplicationResponse toResponse(Application a) {
        return ApplicationResponse.builder()
                .id(a.getId())
                .company(a.getCompany())
                .role(a.getRole())
                .status(a.getStatus())
                .appliedDate(a.getAppliedDate())
                .notes(a.getNotes())
                .jobUrl(a.getJobUrl())
                .location(a.getLocation())
                .salaryMin(a.getSalaryMin())
                .salaryMax(a.getSalaryMax())
                .createdAt(a.getCreatedAt())
                .updatedAt(a.getUpdatedAt())
                .build();
    }
}
