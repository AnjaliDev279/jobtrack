export type ApplicationStatus =
    | 'APPLIED'
    | 'PHONE_SCREEN'
    | 'TECHNICAL'
    | 'ON_SITE'
    | 'OFFER'
    | 'REJECTED'
    | 'WITHDRAWN';

export interface User {
    id: string;
    name: string;
    email: string;
    createdAt: string;
}

export interface Application {
    id: string;
    company: string;
    role: string;
    status: ApplicationStatus;
    appliedDate: string;
    notes?: string;
    jobUrl?: string;
    location?: string;
    salaryMin?: number;
    salaryMax?: number;
    createdAt: string;
    updatedAt: string;
}

export interface ApplicationStats {
    total: number;
    byStatus: Record<ApplicationStatus, number>;
}

export interface PageResponse<T> {
    content: T[];
    totalElements: number;
    totalPages: number;
    number: number;
    size: number;
    last: boolean;
    first: boolean;
}

export interface AuthResponse {
    token: string;
    user: User;
}

export interface ApplicationFormData {
    company: string;
    role: string;
    status: ApplicationStatus;
    appliedDate: string;
    notes?: string;
    jobUrl?: string;
    location?: string;
    salaryMin?: number;
    salaryMax?: number;
}
