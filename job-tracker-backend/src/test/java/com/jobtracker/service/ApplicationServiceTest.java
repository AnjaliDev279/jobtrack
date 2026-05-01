package com.jobtracker.service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.Arrays;
import java.util.Collections;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import com.jobtracker.dto.request.ApplicationRequest;
import com.jobtracker.dto.response.ApplicationResponse;
import com.jobtracker.dto.response.ApplicationStatsResponse;
import com.jobtracker.exception.ResourceNotFoundException;
import com.jobtracker.model.Application;
import com.jobtracker.model.ApplicationStatus;
import com.jobtracker.model.User;
import com.jobtracker.repository.ApplicationRepository;
import com.jobtracker.repository.UserRepository;

@ExtendWith(MockitoExtension.class)
class ApplicationServiceTest {

    @Mock
    private ApplicationRepository applicationRepository;

    @Mock
    private UserRepository userRepository;

    @InjectMocks
    private ApplicationService applicationService;

    private User owner;
    private Application application;
    private UUID applicationId;

    @BeforeEach
    void setUp() {
        owner = User.builder()
                .id(UUID.randomUUID())
                .name("Alice")
                .email("alice@example.com")
                .password("encoded-pw")
                .createdAt(LocalDateTime.now())
                .build();

        applicationId = UUID.randomUUID();

        application = Application.builder()
                .id(applicationId)
                .user(owner)
                .company("Acme Corp")
                .role("Software Engineer")
                .status(ApplicationStatus.APPLIED)
                .appliedDate(LocalDate.of(2026, 1, 15))
                .notes("Great opportunity")
                .jobUrl("https://acme.example.com/jobs/1")
                .location("Remote")
                .salaryMin(100_000)
                .salaryMax(140_000)
                .createdAt(LocalDateTime.now())
                .updatedAt(LocalDateTime.now())
                .build();
    }

    // ---- create ----

    @Test
    void create_validRequest_savesAndReturnsResponse() {
        ApplicationRequest request = buildRequest("Acme Corp", "SWE", ApplicationStatus.APPLIED);

        when(userRepository.findByEmail("alice@example.com")).thenReturn(Optional.of(owner));
        when(applicationRepository.save(any(Application.class))).thenReturn(application);

        ApplicationResponse response = applicationService.create("alice@example.com", request);

        assertThat(response.getCompany()).isEqualTo("Acme Corp");
        assertThat(response.getRole()).isEqualTo("Software Engineer");
        assertThat(response.getStatus()).isEqualTo(ApplicationStatus.APPLIED);
        verify(applicationRepository).save(any(Application.class));
    }

    @Test
    void create_unknownUser_throwsResourceNotFoundException() {
        when(userRepository.findByEmail(anyString())).thenReturn(Optional.empty());

        assertThatThrownBy(() ->
                applicationService.create("nobody@example.com", buildRequest("X", "Y", ApplicationStatus.APPLIED))
        ).isInstanceOf(ResourceNotFoundException.class);
    }

    // ---- findAll ----

    @Test
    void findAll_returnsPageOfResponses() {
        when(userRepository.findByEmail("alice@example.com")).thenReturn(Optional.of(owner));
        Page<Application> page = new PageImpl<>(List.of(application));
        when(applicationRepository.findAll(any(Specification.class), any(Pageable.class))).thenReturn(page);

        Page<ApplicationResponse> result = applicationService.findAll(
                "alice@example.com", null, null, PageRequest.of(0, 10));

        assertThat(result.getContent()).hasSize(1);
        assertThat(result.getContent().get(0).getCompany()).isEqualTo("Acme Corp");
    }

    @Test
    void findAll_noResults_returnsEmptyPage() {
        when(userRepository.findByEmail("alice@example.com")).thenReturn(Optional.of(owner));
        when(applicationRepository.findAll(any(Specification.class), any(Pageable.class)))
                .thenReturn(Page.empty());

        Page<ApplicationResponse> result = applicationService.findAll(
                "alice@example.com", null, null, PageRequest.of(0, 10));

        assertThat(result.getContent()).isEmpty();
    }

    // ---- findById ----

    @Test
    void findById_ownedApplication_returnsResponse() {
        when(userRepository.findByEmail("alice@example.com")).thenReturn(Optional.of(owner));
        when(applicationRepository.findById(applicationId)).thenReturn(Optional.of(application));

        ApplicationResponse response = applicationService.findById("alice@example.com", applicationId);

        assertThat(response.getId()).isEqualTo(applicationId);
        assertThat(response.getCompany()).isEqualTo("Acme Corp");
    }

    @Test
    void findById_notFound_throwsResourceNotFoundException() {
        when(userRepository.findByEmail("alice@example.com")).thenReturn(Optional.of(owner));
        when(applicationRepository.findById(applicationId)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> applicationService.findById("alice@example.com", applicationId))
                .isInstanceOf(ResourceNotFoundException.class)
                .hasMessageContaining(applicationId.toString());
    }

    @Test
    void findById_otherOwnersApplication_throwsForbidden() {
        User otherUser = User.builder()
                .id(UUID.randomUUID())
                .name("Bob")
                .email("bob@example.com")
                .password("encoded-pw")
                .createdAt(LocalDateTime.now())
                .build();

        when(userRepository.findByEmail("bob@example.com")).thenReturn(Optional.of(otherUser));
        when(applicationRepository.findById(applicationId)).thenReturn(Optional.of(application));

        assertThatThrownBy(() -> applicationService.findById("bob@example.com", applicationId))
                .isInstanceOf(ResponseStatusException.class)
                .satisfies(ex -> assertThat(((ResponseStatusException) ex).getStatusCode().value())
                        .isEqualTo(HttpStatus.FORBIDDEN.value()));
    }

    // ---- update ----

    @Test
    void update_ownedApplication_updatesFieldsAndReturnsResponse() {
        ApplicationRequest request = buildRequest("Updated Corp", "Updated Role", ApplicationStatus.TECHNICAL);
        request.setNotes("Updated notes");

        when(userRepository.findByEmail("alice@example.com")).thenReturn(Optional.of(owner));
        when(applicationRepository.findById(applicationId)).thenReturn(Optional.of(application));
        when(applicationRepository.save(application)).thenReturn(application);

        ApplicationResponse response = applicationService.update("alice@example.com", applicationId, request);

        assertThat(response.getCompany()).isEqualTo("Updated Corp");
        assertThat(response.getRole()).isEqualTo("Updated Role");
        assertThat(response.getStatus()).isEqualTo(ApplicationStatus.TECHNICAL);
        verify(applicationRepository).save(application);
    }

    // ---- delete ----

    @Test
    void delete_ownedApplication_deletesFromRepository() {
        when(userRepository.findByEmail("alice@example.com")).thenReturn(Optional.of(owner));
        when(applicationRepository.findById(applicationId)).thenReturn(Optional.of(application));

        applicationService.delete("alice@example.com", applicationId);

        verify(applicationRepository).delete(application);
    }

    @Test
    void delete_notFound_throwsResourceNotFoundException() {
        when(userRepository.findByEmail("alice@example.com")).thenReturn(Optional.of(owner));
        when(applicationRepository.findById(applicationId)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> applicationService.delete("alice@example.com", applicationId))
                .isInstanceOf(ResourceNotFoundException.class);

        verify(applicationRepository, never()).delete(any(Application.class));
    }

    // ---- getStats ----

    @Test
    void getStats_returnsCorrectTotalAndByStatus() {
        when(userRepository.findByEmail("alice@example.com")).thenReturn(Optional.of(owner));
        when(applicationRepository.countByUserId(owner.getId())).thenReturn(3L);

        // Simulate repository returning counts for APPLIED=2 and REJECTED=1
        Object[] row1 = new Object[]{ApplicationStatus.APPLIED, 2L};
        Object[] row2 = new Object[]{ApplicationStatus.REJECTED, 1L};
        when(applicationRepository.countByStatusForUser(owner.getId()))
                .thenReturn(List.of(row1, row2));

        ApplicationStatsResponse stats = applicationService.getStats("alice@example.com");

        assertThat(stats.getTotal()).isEqualTo(3L);
        assertThat(stats.getByStatus().get(ApplicationStatus.APPLIED)).isEqualTo(2L);
        assertThat(stats.getByStatus().get(ApplicationStatus.REJECTED)).isEqualTo(1L);
        // All other statuses should default to 0
        assertThat(stats.getByStatus().get(ApplicationStatus.OFFER)).isEqualTo(0L);
    }

    @Test
    void getStats_noApplications_allStatusesZero() {
        when(userRepository.findByEmail("alice@example.com")).thenReturn(Optional.of(owner));
        when(applicationRepository.countByUserId(owner.getId())).thenReturn(0L);
        when(applicationRepository.countByStatusForUser(owner.getId()))
                .thenReturn(Collections.emptyList());

        ApplicationStatsResponse stats = applicationService.getStats("alice@example.com");

        assertThat(stats.getTotal()).isEqualTo(0L);
        Arrays.stream(ApplicationStatus.values())
                .forEach(s -> assertThat(stats.getByStatus().get(s)).isEqualTo(0L));
    }

    // ---- helper ----

    private ApplicationRequest buildRequest(String company, String role, ApplicationStatus status) {
        ApplicationRequest req = new ApplicationRequest();
        req.setCompany(company);
        req.setRole(role);
        req.setStatus(status);
        req.setAppliedDate(LocalDate.of(2026, 1, 15));
        return req;
    }
}
