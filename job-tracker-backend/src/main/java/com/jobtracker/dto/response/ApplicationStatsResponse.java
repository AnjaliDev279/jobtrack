package com.jobtracker.dto.response;

import com.jobtracker.model.ApplicationStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.Map;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ApplicationStatsResponse {
    private long total;
    private Map<ApplicationStatus, Long> byStatus;
}
