// Database entity interfaces (matching database schema)
export interface User {
  id: string;
  name: string;
  email: string;
  password_hash: string;
  role: 'admin' | 'examinee';
  created_at: Date;
  updated_at: Date;
}

export interface Category {
  id: string;
  name: string;
  description?: string;
  is_active: boolean;
  created_at: Date;
  updated_at: Date;
}

export interface Question {
  id: string;
  category_id: string;
  question_text: string;
  explanation?: string;
  is_active: boolean;
  created_at: Date;
  updated_at: Date;
}

export interface QuestionOption {
  id: string;
  question_id: string;
  option_text: string;
  is_correct: boolean;
  option_order: number;
  created_at: Date;
}

export interface TestSession {
  id: string;
  user_id: string;
  status: 'in_progress' | 'completed' | 'abandoned';
  started_at: Date;
  completed_at?: Date;
  total_score?: number;
  created_at: Date;
  updated_at: Date;
}

export interface TestAnswer {
  id: string;
  test_session_id: string;
  question_id: string;
  selected_option_id?: string;
  is_correct?: boolean;
  answered_at: Date;
}

// DTOs for API requests/responses
export interface CreateUserDto {
  name: string;
  email: string;
  password: string;
  role: 'admin' | 'examinee';
}

export interface LoginDto {
  email: string;
  password: string;
}

export interface RegisterDto {
  name: string;
  email: string;
  password: string;
  role?: 'admin' | 'examinee';
}

export interface AuthResponseDto {
  user: {
    id: string;
    name: string;
    email: string;
    role: 'admin' | 'examinee';
  };
  token: string;
}

export interface UpdateUserDto {
  name?: string;
  email?: string;
  role?: 'admin' | 'examinee';
}

export interface CreateCategoryDto {
  name: string;
  description?: string;
}

export interface UpdateCategoryDto {
  name?: string;
  description?: string;
  is_active?: boolean;
}

export interface CreateQuestionDto {
  category_id: string;
  question_text: string;
  explanation?: string;
  options: CreateQuestionOptionDto[];
}

export interface UpdateQuestionDto {
  category_id?: string;
  question_text?: string;
  explanation?: string;
  is_active?: boolean;
}

export interface CreateQuestionOptionDto {
  option_text: string;
  is_correct: boolean;
  option_order: number;
}

export interface CreateTestSessionDto {
  user_id: string;
}

export interface UpdateTestSessionDto {
  status?: 'in_progress' | 'completed' | 'abandoned';
  completed_at?: Date;
  total_score?: number;
}

export interface CreateTestAnswerDto {
  test_session_id: string;
  question_id: string;
  selected_option_id?: string;
}

// Repository interfaces
export interface Repository<T> {
  findById(id: string): Promise<T | null>;
  findAll(): Promise<T[]>;
  create(data: Partial<T>): Promise<T>;
  update(id: string, data: Partial<T>): Promise<T | null>;
  delete(id: string): Promise<boolean>;
}

export interface UserRepository extends Repository<User> {
  findByEmail(email: string): Promise<User | null>;
  findByRole(role: 'admin' | 'examinee'): Promise<User[]>;
}

export interface CategoryRepository extends Repository<Category> {
  findActive(): Promise<Category[]>;
  findByName(name: string): Promise<Category | null>;
}

export interface QuestionRepository extends Repository<Question> {
  findByCategory(categoryId: string): Promise<Question[]>;
  findActiveByCategoryId(categoryId: string): Promise<Question[]>;
  findRandomByCategory(categoryId: string, limit: number): Promise<Question[]>;
}

export interface QuestionOptionRepository extends Repository<QuestionOption> {
  findByQuestionId(questionId: string): Promise<QuestionOption[]>;
  findCorrectByQuestionId(questionId: string): Promise<QuestionOption | null>;
}

export interface TestSessionRepository extends Repository<TestSession> {
  findByUserId(userId: string): Promise<TestSession[]>;
  findActiveByUserId(userId: string): Promise<TestSession | null>;
  findByStatus(status: TestSession['status']): Promise<TestSession[]>;
}

export interface TestAnswerRepository extends Repository<TestAnswer> {
  findBySessionId(sessionId: string): Promise<TestAnswer[]>;
  findByQuestionId(questionId: string): Promise<TestAnswer[]>;
  findBySessionAndQuestion(sessionId: string, questionId: string): Promise<TestAnswer | null>;
}