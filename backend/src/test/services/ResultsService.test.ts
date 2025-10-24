import { describe, it, expect, vi, beforeEach } from 'vitest';
import { ResultsService } from '../../services/ResultsService';
import { TestSessionRepository } from '../../repositories/TestSessionRepository';
import { TestAnswerRepository } from '../../repositories/TestAnswerRepository';
import { QuestionRepository } from '../../repositories/QuestionRepository';
import { CategoryRepository } from '../../repositories/CategoryRepository';
import { UserRepository } from '../../repositories/UserRepository';
import { TestSession, TestAnswer, Question, Category, User } from '../../types';

// Mock dependencies
vi.mock('../../repositories/TestSessionRepository');
vi.mock('../../repositories/TestAnswerRepository');
vi.mock('../../repositories/QuestionRepository');
vi.mock('../../repositories/CategoryRepository');
vi.mock('../../repositories/UserRepository');

describe('ResultsService', () => {
  let resultsService: ResultsService;
  let mockTestSessionRepository: vi.Mocked<TestSessionRepository>;
  let mockTestAnswerRepository: vi.Mocked<TestAnswerRepository>;
  let mockQuestionRepository: vi.Mocked<QuestionRepository>;
  let mockCategoryRepository: vi.Mocked<CategoryRepository>;
  let mockUserRepository: vi.Mocked<UserRepository>;

  const mockUser: User = {
    id: 'user-123',
    name: 'Test User',
    email: 'test@example.com',
    password_hash: 'hashed',
    role: 'examinee',
    created_at: new Date(),
    updated_at: new Date()
  };

  const mockCategory: Category = {
    id: 'category-123',
    name: 'Frontend',
    description: 'Frontend technologies',
    is_active: true,
    created_at: new Date(),
    updated_at: new Date()
  };

  const mockSession: TestSession = {
    id: 'session-123',
    user_id: 'user-123',
    status: 'completed',
    started_at: new Date(),
    completed_at: new Date(),
    total_score: 75,
    created_at: new Date(),
    updated_at: new Date()
  };

  const mockQuestion: Question = {
    id: 'question-123',
    category_id: 'category-123',
    question_text: 'What is React?',
    explanation: 'React is a JavaScript library',
    is_active: true,
    created_at: new Date(),
    updated_at: new Date()
  };

  const mockAnswer: TestAnswer = {
    id: 'answer-123',
    test_session_id: 'session-123',
    question_id: 'question-123',
    selected_option_id: 'option-123',
    is_correct: true,
    answered_at: new Date()
  };

  beforeEach(() => {
    vi.clearAllMocks();
    resultsService = new ResultsService();

    mockTestSessionRepository = vi.mocked(new TestSessionRepository());
    mockTestAnswerRepository = vi.mocked(new TestAnswerRepository());
    mockQuestionRepository = vi.mocked(new QuestionRepository());
    mockCategoryRepository = vi.mocked(new CategoryRepository());
    mockUserRepository = vi.mocked(new UserRepository());

    (resultsService as any).testSessionRepository = mockTestSessionRepository;
    (resultsService as any).testAnswerRepository = mockTestAnswerRepository;
    (resultsService as any).questionRepository = mockQuestionRepository;
    (resultsService as any).categoryRepository = mockCategoryRepository;
    (resultsService as any).userRepository = mockUserRepository;
  });

  describe('getDetailedSessionResults', () => {
    it('should return detailed results with category breakdown', async () => {
      // Arrange
      mockTestSessionRepository.findById.mockResolvedValue(mockSession);
      mockUserRepository.findById.mockResolvedValue(mockUser);
      mockTestAnswerRepository.findBySessionId.mockResolvedValue([
        { ...mockAnswer, is_correct: true },
        { ...mockAnswer, id: 'answer-2', is_correct: false },
      ]);
      mockQuestionRepository.findById.mockResolvedValue(mockQuestion);
      mockCategoryRepository.findById.mockResolvedValue(mockCategory);

      // Act
      const result = await resultsService.getDetailedSessionResults('session-123');

      // Assert
      expect(result.session.id).toBe('session-123');
      expect(result.categoryScores).toBeDefined();
      expect(result.summary.totalQuestions).toBe(2);
      expect(result.summary.totalCorrect).toBe(1);
      expect(result.summary.totalIncorrect).toBe(1);
    });

    it('should throw error if session not found', async () => {
      // Arrange
      mockTestSessionRepository.findById.mockResolvedValue(null);

      // Act & Assert
      await expect(resultsService.getDetailedSessionResults('non-existent')).rejects.toThrow('Session not found');
    });

    it('should throw error if user not found', async () => {
      // Arrange
      mockTestSessionRepository.findById.mockResolvedValue(mockSession);
      mockUserRepository.findById.mockResolvedValue(null);

      // Act & Assert
      await expect(resultsService.getDetailedSessionResults('session-123')).rejects.toThrow('User not found');
    });
  });

  describe('getUserStatistics', () => {
    it('should return user statistics', async () => {
      // Arrange
      mockUserRepository.findById.mockResolvedValue(mockUser);
      mockTestSessionRepository.findByUserId.mockResolvedValue([
        { ...mockSession, total_score: 80 },
        { ...mockSession, id: 'session-2', total_score: 70 },
      ]);

      // Act
      const result = await resultsService.getUserStatistics('user-123');

      // Assert
      expect(result.userId).toBe('user-123');
      expect(result.userName).toBe('Test User');
      expect(result.totalTests).toBe(2);
      expect(result.completedTests).toBe(2);
      expect(result.averageScore).toBe(75);
      expect(result.bestScore).toBe(80);
    });

    it('should throw error if user not found', async () => {
      // Arrange
      mockUserRepository.findById.mockResolvedValue(null);

      // Act & Assert
      await expect(resultsService.getUserStatistics('non-existent')).rejects.toThrow('User not found');
    });

    it('should handle user with no tests', async () => {
      // Arrange
      mockUserRepository.findById.mockResolvedValue(mockUser);
      mockTestSessionRepository.findByUserId.mockResolvedValue([]);

      // Act
      const result = await resultsService.getUserStatistics('user-123');

      // Assert
      expect(result.totalTests).toBe(0);
      expect(result.completedTests).toBe(0);
      expect(result.averageScore).toBe(0);
      expect(result.bestScore).toBe(0);
    });
  });

  describe('getUserTestHistory', () => {
    it('should return user test history sorted by date', async () => {
      // Arrange
      const sessions = [
        { ...mockSession, created_at: new Date('2024-01-01') },
        { ...mockSession, id: 'session-2', created_at: new Date('2024-01-02') },
      ];
      mockTestSessionRepository.findByUserId.mockResolvedValue(sessions);

      // Act
      const result = await resultsService.getUserTestHistory('user-123');

      // Assert
      expect(result).toHaveLength(2);
      expect(result[0].created_at.getTime()).toBeGreaterThan(result[1].created_at.getTime());
    });
  });

  describe('getSystemStatistics', () => {
    it('should return system-wide statistics', async () => {
      // Arrange
      mockUserRepository.findAll.mockResolvedValue([mockUser]);
      mockTestSessionRepository.findAll.mockResolvedValue([
        { ...mockSession, status: 'completed', total_score: 80 },
        { ...mockSession, id: 'session-2', status: 'in_progress' },
      ]);
      mockCategoryRepository.findAll.mockResolvedValue([mockCategory]);
      mockTestAnswerRepository.findBySessionId.mockResolvedValue([
        { ...mockAnswer, is_correct: true },
      ]);
      mockQuestionRepository.findById.mockResolvedValue(mockQuestion);

      // Act
      const result = await resultsService.getSystemStatistics();

      // Assert
      expect(result.totalUsers).toBe(1);
      expect(result.totalSessions).toBe(2);
      expect(result.completedSessions).toBe(1);
      expect(result.inProgressSessions).toBe(1);
      expect(result.categoryStatistics).toBeDefined();
    });
  });

  describe('getAllUsersStatistics', () => {
    it('should return all examinees statistics sorted by score', async () => {
      // Arrange
      const user1 = { ...mockUser, id: 'user-1', name: 'User 1' };
      const user2 = { ...mockUser, id: 'user-2', name: 'User 2' };

      mockUserRepository.findByRole.mockResolvedValue([user1, user2]);

      // Mock statistics for each user
      mockUserRepository.findById.mockImplementation(async (id) => {
        if (id === 'user-1') return user1;
        if (id === 'user-2') return user2;
        return null;
      });

      mockTestSessionRepository.findByUserId.mockImplementation(async (userId) => {
        if (userId === 'user-1') {
          return [{ ...mockSession, user_id: 'user-1', total_score: 90 }];
        }
        if (userId === 'user-2') {
          return [{ ...mockSession, user_id: 'user-2', total_score: 70 }];
        }
        return [];
      });

      // Act
      const result = await resultsService.getAllUsersStatistics();

      // Assert
      expect(result).toHaveLength(2);
      expect(result[0].averageScore).toBeGreaterThanOrEqual(result[1].averageScore);
    });
  });

  describe('getLeaderboard', () => {
    it('should return top performers with at least one completed test', async () => {
      // Arrange
      const user1 = { ...mockUser, id: 'user-1', name: 'User 1' };
      const user2 = { ...mockUser, id: 'user-2', name: 'User 2' };
      const user3 = { ...mockUser, id: 'user-3', name: 'User 3' };

      mockUserRepository.findByRole.mockResolvedValue([user1, user2, user3]);

      mockUserRepository.findById.mockImplementation(async (id) => {
        if (id === 'user-1') return user1;
        if (id === 'user-2') return user2;
        if (id === 'user-3') return user3;
        return null;
      });

      mockTestSessionRepository.findByUserId.mockImplementation(async (userId) => {
        if (userId === 'user-1') {
          return [{ ...mockSession, user_id: 'user-1', total_score: 90 }];
        }
        if (userId === 'user-2') {
          return [{ ...mockSession, user_id: 'user-2', total_score: 80 }];
        }
        // user-3 has no completed tests
        return [];
      });

      // Act
      const result = await resultsService.getLeaderboard(10);

      // Assert
      expect(result).toHaveLength(2); // Only users with completed tests
      expect(result[0].averageScore).toBe(90);
    });

    it('should limit results to specified number', async () => {
      // Arrange
      mockUserRepository.findByRole.mockResolvedValue([mockUser]);
      mockUserRepository.findById.mockResolvedValue(mockUser);
      mockTestSessionRepository.findByUserId.mockResolvedValue([mockSession]);

      // Act
      const result = await resultsService.getLeaderboard(1);

      // Assert
      expect(result.length).toBeLessThanOrEqual(1);
    });
  });

  describe('compareUserToAverage', () => {
    it('should compare user performance to system average - above', async () => {
      // Arrange
      mockUserRepository.findById.mockResolvedValue(mockUser);
      mockTestSessionRepository.findByUserId.mockResolvedValue([
        { ...mockSession, total_score: 90 }
      ]);

      // Mock system statistics
      mockUserRepository.findAll.mockResolvedValue([mockUser]);
      mockTestSessionRepository.findAll.mockResolvedValue([
        { ...mockSession, total_score: 70 }
      ]);
      mockCategoryRepository.findAll.mockResolvedValue([mockCategory]);
      mockTestAnswerRepository.findBySessionId.mockResolvedValue([mockAnswer]);
      mockQuestionRepository.findById.mockResolvedValue(mockQuestion);

      // Act
      const result = await resultsService.compareUserToAverage('user-123');

      // Assert
      expect(result.comparison).toBe('above');
      expect(result.userStats.averageScore).toBeGreaterThan(result.systemAverage);
    });

    it('should compare user performance to system average - below', async () => {
      // Arrange
      mockUserRepository.findById.mockResolvedValue(mockUser);
      mockTestSessionRepository.findByUserId.mockResolvedValue([
        { ...mockSession, total_score: 50 }
      ]);

      // Mock system statistics
      mockUserRepository.findAll.mockResolvedValue([mockUser]);
      mockTestSessionRepository.findAll.mockResolvedValue([
        { ...mockSession, total_score: 70 }
      ]);
      mockCategoryRepository.findAll.mockResolvedValue([mockCategory]);
      mockTestAnswerRepository.findBySessionId.mockResolvedValue([mockAnswer]);
      mockQuestionRepository.findById.mockResolvedValue(mockQuestion);

      // Act
      const result = await resultsService.compareUserToAverage('user-123');

      // Assert
      expect(result.comparison).toBe('below');
      expect(result.userStats.averageScore).toBeLessThan(result.systemAverage);
    });
  });
});
