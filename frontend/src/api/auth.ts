import { apiClient } from './client';

export interface User {
    _id: string;
    name: string;
    email: string;
}

export interface AuthResponse {
    user: User;
    token: string;
}

export const authApi = {
    login: (data: any) => apiClient.post<AuthResponse>('/auth/login', data).then((res) => res.data),
    register: (data: any) => apiClient.post<AuthResponse>('/auth/register', data).then((res) => res.data),
};
