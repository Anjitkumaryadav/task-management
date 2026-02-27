import { apiClient } from './client';

export interface Task {
    _id: string;
    title: string;
    description: string;
    status: 'todo' | 'in-progress' | 'completed';
    createdAt: string;
    updatedAt: string;
    user: string;
}

export interface PaginatedResponse<T> {
    data: T[];
    pagination: {
        total: number;
        page: number;
        pages: number;
        limit: number;
    };
}

export const tasksApi = {
    getAll: (params?: { page?: number; limit?: number; search?: string; status?: string }) =>
        apiClient.get<PaginatedResponse<Task>>('/tasks', { params }).then((res) => res.data),

    create: (data: Partial<Task>) => apiClient.post<Task>('/tasks', data).then((res) => res.data),

    update: (id: string, data: Partial<Task>) =>
        apiClient.put<Task>(`/tasks/${id}`, data).then((res) => res.data),

    delete: (id: string) => apiClient.delete(`/tasks/${id}`).then((res) => res.data),

    updateStatus: (id: string, status: Task['status']) =>
        apiClient.patch<Task>(`/tasks/${id}/status`, { status }).then((res) => res.data),
};
