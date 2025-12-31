import {
  ApiResponse,
  LoginCredentials,
  PaginatedResponse,
  RegisterData,
  Task,
  TaskFormData,
  User,
} from '@/types';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api';

class ApiClient {
  private getToken(): string | null {
    if (typeof window === 'undefined') return null;
    return localStorage.getItem('token');
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const token = this.getToken();

    const headers: HeadersInit = {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
      ...options.headers,
    };

    if (token) {
      (headers as Record<string, string>)['Authorization'] = `Bearer ${token}`;
    }

    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers,
    });

    const data = await response.json();

    if (!response.ok) {
      throw {
        status: response.status,
        message: data.message || 'An error occurred',
        errors: data.errors,
      };
    }

    return data;
  }

  // Auth endpoints
  async login(credentials: LoginCredentials): Promise<ApiResponse<{ user: User; token: string }>> {
    return this.request('/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
    });
  }

  async register(data: RegisterData): Promise<ApiResponse<{ user: User; token: string }>> {
    return this.request('/register', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async logout(): Promise<ApiResponse<null>> {
    return this.request('/logout', {
      method: 'POST',
    });
  }

  async getMe(): Promise<ApiResponse<User>> {
    return this.request('/me');
  }

  // Task endpoints
  async getTasks(page = 1, perPage = 15): Promise<ApiResponse<PaginatedResponse<Task>>> {
    return this.request(`/tasks?page=${page}&per_page=${perPage}`);
  }

  async getTask(id: number): Promise<ApiResponse<Task>> {
    return this.request(`/tasks/${id}`);
  }

  async createTask(data: TaskFormData): Promise<ApiResponse<Task>> {
    return this.request('/tasks', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updateTask(id: number, data: Partial<TaskFormData>): Promise<ApiResponse<Task>> {
    return this.request(`/tasks/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async updateTaskStatus(id: number, status: Task['status']): Promise<ApiResponse<Task>> {
    return this.request(`/tasks/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
  }

  async deleteTask(id: number): Promise<ApiResponse<null>> {
    return this.request(`/tasks/${id}`, {
      method: 'DELETE',
    });
  }

  // User endpoints (Admin only)
  async getUsers(page = 1, perPage = 15): Promise<ApiResponse<PaginatedResponse<User>>> {
    return this.request(`/users?page=${page}&per_page=${perPage}`);
  }

  async getUser(id: number): Promise<ApiResponse<User>> {
    return this.request(`/users/${id}`);
  }

  async deleteUser(id: number): Promise<ApiResponse<null>> {
    return this.request(`/users/${id}`, {
      method: 'DELETE',
    });
  }
}

export const api = new ApiClient();
