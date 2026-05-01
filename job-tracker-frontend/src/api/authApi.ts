import axiosInstance from './axiosInstance';
import type { AuthResponse, User } from '../types';

interface RegisterPayload {
    name: string;
    email: string;
    password: string;
}

interface LoginPayload {
    email: string;
    password: string;
}

export const authApi = {
    register: (data: RegisterPayload) =>
        axiosInstance.post<AuthResponse>('/auth/register', data).then((r) => r.data),

    login: (data: LoginPayload) =>
        axiosInstance.post<AuthResponse>('/auth/login', data).then((r) => r.data),

    me: () =>
        axiosInstance.get<User>('/auth/me').then((r) => r.data),
};
