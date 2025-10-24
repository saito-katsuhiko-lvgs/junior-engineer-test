// User types
export interface User {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'examinee';
  created_at?: string;
  updated_at?: string;
}

// Auth types
export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData {
  name: string;
  email: string;
  password: string;
  role?: 'admin' | 'examinee';
}

export interface AuthResponse {
  user: User;
  token: string;
}

// Category types
export interface Category {
  id: string;
  name: string;
  description?: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

// Question types
export interface QuestionOption {
  id: string;
  question_id: string;
  option_text: string;
  is_correct: boolean;
  option_order: number;
  created_at?: string;
}

export interface Question {
  id: string;
  category_id: string;
  question_text: string;
  explanation?: string;
  is_active: boolean;
  options?: QuestionOption[];
  created_at: string;
  updated_at: string;
}

// Test types
export interface TestSession {
  id: string;
  user_id: string;
  status: 'in_progress' | 'completed' | 'abandoned';
  started_at: string;
  completed_at?: string;
  total_score?: number;
  created_at: string;
  updated_at: string;
}

export interface TestQuestion {
  id: string;
  category_id: string;
  question_text: string;
  options: QuestionOption[];
}

export interface SubmitAnswerData {
  sessionId: string;
  questionId: string;
  selectedOptionId: string;
}

export interface TestAnswer {
  id: string;
  test_session_id: string;
  question_id: string;
  selected_option_id?: string;
  is_correct?: boolean;
  answered_at: string;
}

// Results types
export interface CategoryScore {
  categoryId: string;
  categoryName: string;
  totalQuestions: number;
  correctAnswers: number;
  score: number;
}

export interface SessionResults {
  session: {
    id: string;
    userId: string;
    userName: string;
    startedAt: string;
    completedAt?: string;
    totalScore?: number;
    status: string;
  };
  categoryScores: CategoryScore[];
  summary: {
    totalQuestions: number;
    totalCorrect: number;
    totalIncorrect: number;
    overallScore: number;
  };
}

export interface UserStatistics {
  userId: string;
  userName: string;
  email: string;
  totalTests: number;
  completedTests: number;
  averageScore: number;
  bestScore: number;
  latestTestDate?: string;
}

// API Response types
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
  count?: number;
}
