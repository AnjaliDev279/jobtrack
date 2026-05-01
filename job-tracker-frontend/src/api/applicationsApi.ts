import axiosInstance from './axiosInstance';
import type {
    Application,
    ApplicationFormData,
    ApplicationStats,
    ApplicationStatus,
    PageResponse,
} from '../types';

interface GetApplicationsParams {
    status?: ApplicationStatus;
    company?: string;
    page?: number;
    size?: number;
    sort?: string;
}

export const applicationsApi = {
    getAll: (params: GetApplicationsParams = {}) =>
        axiosInstance
            .get<PageResponse<Application>>('/applications', { params })
            .then((r) => r.data),

    getById: (id: string) =>
        axiosInstance.get<Application>(`/applications/${id}`).then((r) => r.data),

    create: (data: ApplicationFormData) =>
        axiosInstance.post<Application>('/applications', data).then((r) => r.data),

    update: (id: string, data: ApplicationFormData) =>
        axiosInstance.put<Application>(`/applications/${id}`, data).then((r) => r.data),

    delete: (id: string) =>
        axiosInstance.delete(`/applications/${id}`),

    getStats: () =>
        axiosInstance.get<ApplicationStats>('/applications/stats').then((r) => r.data),
};
