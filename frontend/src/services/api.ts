import axios, { AxiosInstance, AxiosError } from 'axios';
import type {
  LoginCredentials,
  RegisterData,
  AuthResponse,
  ApiResponse,
  Category,
  Question,
  TestSession,
  TestQuestion,
  SubmitAnswerData,
  SessionResults,
  UserStatistics,
} from '../types';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api';

class ApiClient {
  private client: AxiosInstance;

  constructor() {
    this.client = axios.create({
      baseURL: API_BASE_URL,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // Request interceptor to add auth token
    this.client.interceptors.request.use(
      (config) => {
        const token = localStorage.getItem('token');
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      },
      (error) => {
        return Promise.reject(error);
      }
    );

    // Response interceptor to handle errors
    this.client.interceptors.response.use(
      (response) => response,
      (error: AxiosError) => {
        if (error.response?.status === 401) {
          // Unauthorized - clear token and redirect to login
          localStorage.removeItem('token');
          localStorage.removeItem('user');
          window.location.href = '/login';
        }
        return Promise.reject(error);
      }
    );
  }

  // Auth endpoints
  async login(credentials: LoginCredentials): Promise<AuthResponse> {
    const response = await this.client.post<ApiResponse<AuthResponse>>(
      '/auth/login',
      credentials
    );
    return response.data.data!;
  }

  async register(data: RegisterData): Promise<AuthResponse> {
    const response = await this.client.post<ApiResponse<AuthResponse>>(
      '/auth/register',
      data
    );
    return response.data.data!;
  }

  // Test endpoints
  async startTest(): Promise<{ session: TestSession; questions: TestQuestion[]; totalQuestions: number }> {
    const response = await this.client.post<ApiResponse<any>>('/test/start');
    return response.data.data!;
  }

  async getActiveTest(): Promise<{ session: TestSession; progress: any; questions: TestQuestion[] } | null> {
    const response = await this.client.get<ApiResponse<any>>('/test/active');
    return response.data.data!;
  }

  async submitAnswer(data: SubmitAnswerData): Promise<any> {
    const response = await this.client.post<ApiResponse<any>>('/test/answer', data);
    return response.data.data!;
  }

  async completeTest(sessionId: string): Promise<TestSession> {
    const response = await this.client.post<ApiResponse<{ session: TestSession }>>(
      '/test/complete',
      { sessionId }
    );
    return response.data.data!.session;
  }

  async getTestSession(sessionId: string): Promise<{ session: TestSession; progress: any }> {
    const response = await this.client.get<ApiResponse<any>>(`/test/session/${sessionId}`);
    return response.data.data!;
  }

  async getTestHistory(): Promise<TestSession[]> {
    const response = await this.client.get<ApiResponse<TestSession[]>>('/test/history');
    return response.data.data!;
  }

  async abandonTest(sessionId: string): Promise<void> {
    await this.client.post('/test/abandon', { sessionId });
  }

  async getTestQuestions(sessionId: string): Promise<{ questions: TestQuestion[]; totalQuestions: number }> {
    const response = await this.client.get<ApiResponse<any>>(`/test/session/${sessionId}`);
    return {
      questions: response.data.data.questions,
      totalQuestions: response.data.data.totalQuestions,
    };
  }

  async getSessionAnswers(sessionId: string): Promise<any[]> {
    const response = await this.client.get<ApiResponse<any>>(`/test/session/${sessionId}`);
    return response.data.data.answers || [];
  }

  // Results endpoints
  async getSessionResults(sessionId: string): Promise<SessionResults> {
    const response = await this.client.get<ApiResponse<SessionResults>>(
      `/results/session/${sessionId}`
    );
    return response.data.data!;
  }

  async getMyStatistics(): Promise<UserStatistics> {
    const response = await this.client.get<ApiResponse<UserStatistics>>(
      '/results/my-statistics'
    );
    return response.data.data!;
  }

  async getMyHistory(): Promise<TestSession[]> {
    const response = await this.client.get<ApiResponse<TestSession[]>>('/results/my-history');
    return response.data.data!;
  }

  async getLeaderboard(limit?: number): Promise<UserStatistics[]> {
    const response = await this.client.get<ApiResponse<UserStatistics[]>>(
      '/results/leaderboard',
      { params: { limit } }
    );
    return response.data.data!;
  }

  async compareToAverage(): Promise<any> {
    const response = await this.client.get<ApiResponse<any>>('/results/compare');
    return response.data.data!;
  }

  // Admin endpoints - Categories
  async getCategories(): Promise<Category[]> {
    const response = await this.client.get<ApiResponse<Category[]>>('/admin/categories');
    return response.data.data!;
  }

  async createCategory(data: { name: string; description?: string }): Promise<Category> {
    const response = await this.client.post<ApiResponse<Category>>('/admin/categories', data);
    return response.data.data!;
  }

  async updateCategory(id: string, data: Partial<Category>): Promise<Category> {
    const response = await this.client.put<ApiResponse<Category>>(
      `/admin/categories/${id}`,
      data
    );
    return response.data.data!;
  }

  async deleteCategory(id: string): Promise<void> {
    await this.client.delete(`/admin/categories/${id}`);
  }

  // Admin endpoints - Questions
  async getQuestions(categoryId?: string): Promise<Question[]> {
    const response = await this.client.get<ApiResponse<Question[]>>('/admin/questions', {
      params: categoryId ? { category_id: categoryId } : undefined,
    });
    return response.data.data!;
  }

  async getQuestion(id: string): Promise<{ question: Question; options: any[] }> {
    const response = await this.client.get<ApiResponse<any>>(`/admin/questions/${id}`);
    return response.data.data!;
  }

  async createQuestion(data: any): Promise<{ question: Question; options: any[] }> {
    const response = await this.client.post<ApiResponse<any>>('/admin/questions', data);
    return response.data.data!;
  }

  async updateQuestion(id: string, data: any): Promise<Question> {
    const response = await this.client.put<ApiResponse<Question>>(
      `/admin/questions/${id}`,
      data
    );
    return response.data.data!;
  }

  async deleteQuestion(id: string): Promise<void> {
    await this.client.delete(`/admin/questions/${id}`);
  }

  // Admin endpoints - Results
  async getSystemStatistics(): Promise<any> {
    const response = await this.client.get<ApiResponse<any>>('/admin/results/statistics');
    return response.data.data!;
  }

  async getAllUsersStatistics(): Promise<UserStatistics[]> {
    const response = await this.client.get<ApiResponse<UserStatistics[]>>(
      '/admin/results/users'
    );
    return response.data.data!;
  }

  async getUserStatistics(userId: string): Promise<UserStatistics> {
    const response = await this.client.get<ApiResponse<UserStatistics>>(
      `/admin/results/user/${userId}`
    );
    return response.data.data!;
  }
}

export const apiClient = new ApiClient();
export default apiClient;
