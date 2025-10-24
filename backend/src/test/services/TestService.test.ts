import { describe, it, expect, vi, beforeEach } from 'vitest';
import { TestService } from '../../services/TestService';
import { QuestionRepository } from '../../repositories/QuestionRepository';
import { QuestionOptionRepository } from '../../repositories/QuestionOptionRepository';
import { TestAnswerRepository } from '../../repositories/TestAnswerRepository';
import { TestSessionRepository } from '../../repositories/TestSessionRepository';
import { CategoryRepository } from '../../repositories/CategoryRepository';
import { Question, QuestionOption, TestAnswer, TestSession, Category } from '../../types';

// Mock dependencies
vi.mock('../../repositories/QuestionRepository');
vi.mock('../../repositories/QuestionOptionRepository');
vi.mock('../../repositories/TestAnswerRepository');
vi.mock('../../repositories/TestSessionRepository');
vi.mock('../../repositories/CategoryRepository');
vi.mock('../../database/config', () => ({
  default: {
    connect: vi.fn().mockResolvedValue({
      query: vi.fn(),
      release: vi.fn()
    })
  }
}));

describe('TestService', () => {
  let testService: TestService;
  let mockQuestionRepository: vi.Mocked<QuestionRepository>;
  let mockOptionRepository: vi.Mocked<QuestionOptionRepository>;
  let mockTestAnswerRepository: vi.Mocked<TestAnswerRepository>;
  let mockTestSessionRepository: vi.Mocked<TestSessionRepository>;
  let mockCategoryRepository: vi.Mocked<CategoryRepository>;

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
    status: 'in_progress',
    started_at: new Date(),
    completed_at: undefined,
    total_score: undefined,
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

  const mockOptions: QuestionOption[] = [
    {
      id: 'option-1',
      question_id: 'question-123',
      option_text: 'A library',
      is_correct: true,
      option_order: 1,
      created_at: new Date()
    },
    {
      id: 'option-2',
      question_id: 'question-123',
      option_text: 'A language',
      is_correct: false,
      option_order: 2,
      created_at: new Date()
    }
  ];

  beforeEach(() => {
    vi.clearAllMocks();
    testService = new TestService();

    mockQuestionRepository = vi.mocked(new QuestionRepository());
    mockOptionRepository = vi.mocked(new QuestionOptionRepository());
    mockTestAnswerRepository = vi.mocked(new TestAnswerRepository());
    mockTestSessionRepository = vi.mocked(new TestSessionRepository());
    mockCategoryRepository = vi.mocked(new CategoryRepository());

    (testService as any).questionRepository = mockQuestionRepository;
    (testService as any).optionRepository = mockOptionRepository;
    (testService as any).testAnswerRepository = mockTestAnswerRepository;
    (testService as any).testSessionRepository = mockTestSessionRepository;
    (testService as any).categoryRepository = mockCategoryRepository;
  });

  describe('getTestQuestions', () => {
    it('should return test questions for valid session', async () => {
      // Arrange
      mockTestSessionRepository.findById.mockResolvedValue(mockSession);
      mockCategoryRepository.findActive.mockResolvedValue([mockCategory]);
      mockQuestionRepository.findRandomByCategory.mockResolvedValue([mockQuestion]);
      mockOptionRepository.findByQuestionId.mockResolvedValue(mockOptions);

      // Act
      const result = await testService.getTestQuestions('session-123');

      // Assert
      expect(mockTestSessionRepository.findById).toHaveBeenCalledWith('session-123');
      expect(mockCategoryRepository.findActive).toHaveBeenCalled();
      expect(mockQuestionRepository.findRandomByCategory).toHaveBeenCalled();
      expect(result.sessionId).toBe('session-123');
      expect(result.questions.length).toBeGreaterThan(0);
      expect(result.questions[0].options).toBeDefined();
    });

    it('should throw error if session not found', async () => {
      // Arrange
      mockTestSessionRepository.findById.mockResolvedValue(null);

      // Act & Assert
      await expect(testService.getTestQuestions('non-existent')).rejects.toThrow('Session not found');
    });

    it('should throw error if session not in progress', async () => {
      // Arrange
      mockTestSessionRepository.findById.mockResolvedValue({
        ...mockSession,
        status: 'completed'
      });

      // Act & Assert
      await expect(testService.getTestQuestions('session-123')).rejects.toThrow('Session is not in progress');
    });

    it('should throw error if no active categories', async () => {
      // Arrange
      mockTestSessionRepository.findById.mockResolvedValue(mockSession);
      mockCategoryRepository.findActive.mockResolvedValue([]);

      // Act & Assert
      await expect(testService.getTestQuestions('session-123')).rejects.toThrow('No active categories available');
    });

    it('should hide correct answers from examinees', async () => {
      // Arrange
      mockTestSessionRepository.findById.mockResolvedValue(mockSession);
      mockCategoryRepository.findActive.mockResolvedValue([mockCategory]);
      mockQuestionRepository.findRandomByCategory.mockResolvedValue([mockQuestion]);
      mockOptionRepository.findByQuestionId.mockResolvedValue(mockOptions);

      // Act
      const result = await testService.getTestQuestions('session-123');

      // Assert
      const options = result.questions[0].options;
      options.forEach(option => {
        expect(option.is_correct).toBe(false);
      });
    });
  });

  describe('submitAnswer', () => {
    it('should submit a new answer successfully', async () => {
      // Arrange
      const mockClient = {
        query: vi.fn(),
        release: vi.fn()
      };

      const pool = await import('../../database/config');
      vi.mocked(pool.default.connect).mockResolvedValue(mockClient as any);

      mockTestSessionRepository.findById.mockResolvedValue(mockSession);
      mockQuestionRepository.findById.mockResolvedValue(mockQuestion);
      mockOptionRepository.findById.mockResolvedValue(mockOptions[0]);
      mockTestAnswerRepository.findBySessionAndQuestion.mockResolvedValue(null);

      const mockAnswer: TestAnswer = {
        id: 'answer-123',
        test_session_id: 'session-123',
        question_id: 'question-123',
        selected_option_id: 'option-1',
        is_correct: true,
        answered_at: new Date()
      };

      mockTestAnswerRepository.create.mockResolvedValue(mockAnswer);

      // Act
      const result = await testService.submitAnswer('session-123', 'question-123', 'option-1', 'user-123');

      // Assert
      expect(mockClient.query).toHaveBeenCalledWith('BEGIN');
      expect(mockTestSessionRepository.findById).toHaveBeenCalledWith('session-123');
      expect(mockTestAnswerRepository.create).toHaveBeenCalled();
      expect(mockClient.query).toHaveBeenCalledWith('COMMIT');
      expect(result).toEqual(mockAnswer);
    });

    it('should update existing answer', async () => {
      // Arrange
      const mockClient = {
        query: vi.fn(),
        release: vi.fn()
      };

      const pool = await import('../../database/config');
      vi.mocked(pool.default.connect).mockResolvedValue(mockClient as any);

      mockTestSessionRepository.findById.mockResolvedValue(mockSession);
      mockQuestionRepository.findById.mockResolvedValue(mockQuestion);
      mockOptionRepository.findById.mockResolvedValue(mockOptions[1]);

      const existingAnswer: TestAnswer = {
        id: 'answer-123',
        test_session_id: 'session-123',
        question_id: 'question-123',
        selected_option_id: 'option-1',
        is_correct: true,
        answered_at: new Date()
      };

      mockTestAnswerRepository.findBySessionAndQuestion.mockResolvedValue(existingAnswer);
      mockTestAnswerRepository.update.mockResolvedValue({
        ...existingAnswer,
        selected_option_id: 'option-2',
        is_correct: false
      });

      // Act
      const result = await testService.submitAnswer('session-123', 'question-123', 'option-2', 'user-123');

      // Assert
      expect(mockTestAnswerRepository.update).toHaveBeenCalled();
      expect(result.selected_option_id).toBe('option-2');
    });

    it('should throw error if session not found', async () => {
      // Arrange
      const mockClient = {
        query: vi.fn(),
        release: vi.fn()
      };

      const pool = await import('../../database/config');
      vi.mocked(pool.default.connect).mockResolvedValue(mockClient as any);

      mockTestSessionRepository.findById.mockResolvedValue(null);

      // Act & Assert
      await expect(
        testService.submitAnswer('session-123', 'question-123', 'option-1', 'user-123')
      ).rejects.toThrow('Session not found');

      expect(mockClient.query).toHaveBeenCalledWith('ROLLBACK');
    });

    it('should throw error if unauthorized', async () => {
      // Arrange
      const mockClient = {
        query: vi.fn(),
        release: vi.fn()
      };

      const pool = await import('../../database/config');
      vi.mocked(pool.default.connect).mockResolvedValue(mockClient as any);

      mockTestSessionRepository.findById.mockResolvedValue(mockSession);

      // Act & Assert
      await expect(
        testService.submitAnswer('session-123', 'question-123', 'option-1', 'other-user')
      ).rejects.toThrow('Unauthorized to answer for this session');

      expect(mockClient.query).toHaveBeenCalledWith('ROLLBACK');
    });

    it('should throw error if question not found', async () => {
      // Arrange
      const mockClient = {
        query: vi.fn(),
        release: vi.fn()
      };

      const pool = await import('../../database/config');
      vi.mocked(pool.default.connect).mockResolvedValue(mockClient as any);

      mockTestSessionRepository.findById.mockResolvedValue(mockSession);
      mockQuestionRepository.findById.mockResolvedValue(null);

      // Act & Assert
      await expect(
        testService.submitAnswer('session-123', 'question-123', 'option-1', 'user-123')
      ).rejects.toThrow('Question not found');
    });

    it('should throw error if option invalid', async () => {
      // Arrange
      const mockClient = {
        query: vi.fn(),
        release: vi.fn()
      };

      const pool = await import('../../database/config');
      vi.mocked(pool.default.connect).mockResolvedValue(mockClient as any);

      mockTestSessionRepository.findById.mockResolvedValue(mockSession);
      mockQuestionRepository.findById.mockResolvedValue(mockQuestion);
      mockOptionRepository.findById.mockResolvedValue({
        ...mockOptions[0],
        question_id: 'different-question'
      });

      // Act & Assert
      await expect(
        testService.submitAnswer('session-123', 'question-123', 'option-1', 'user-123')
      ).rejects.toThrow('Invalid option for this question');
    });
  });

  describe('getSessionAnswers', () => {
    it('should return answers for valid session', async () => {
      // Arrange
      const answers: TestAnswer[] = [{
        id: 'answer-123',
        test_session_id: 'session-123',
        question_id: 'question-123',
        selected_option_id: 'option-1',
        is_correct: true,
        answered_at: new Date()
      }];

      mockTestSessionRepository.findById.mockResolvedValue(mockSession);
      mockTestAnswerRepository.findBySessionId.mockResolvedValue(answers);

      // Act
      const result = await testService.getSessionAnswers('session-123', 'user-123');

      // Assert
      expect(result).toEqual(answers);
    });

    it('should throw error if unauthorized', async () => {
      // Arrange
      mockTestSessionRepository.findById.mockResolvedValue(mockSession);

      // Act & Assert
      await expect(
        testService.getSessionAnswers('session-123', 'other-user')
      ).rejects.toThrow('Unauthorized to view these answers');
    });
  });

  describe('getSessionResults', () => {
    it('should return detailed results for completed session', async () => {
      // Arrange
      const completedSession = {
        ...mockSession,
        status: 'completed' as const,
        completed_at: new Date(),
        total_score: 50
      };

      const answers: TestAnswer[] = [{
        id: 'answer-123',
        test_session_id: 'session-123',
        question_id: 'question-123',
        selected_option_id: 'option-1',
        is_correct: true,
        answered_at: new Date()
      }];

      mockTestSessionRepository.findById.mockResolvedValue(completedSession);
      mockTestAnswerRepository.findBySessionId.mockResolvedValue(answers);
      mockQuestionRepository.findById.mockResolvedValue(mockQuestion);
      mockOptionRepository.findByQuestionId.mockResolvedValue(mockOptions);

      // Act
      const result = await testService.getSessionResults('session-123', 'user-123');

      // Assert
      expect(result.session).toBeDefined();
      expect(result.results).toBeDefined();
      expect(result.summary).toBeDefined();
      expect(result.summary.totalQuestions).toBe(1);
      expect(result.summary.correctAnswers).toBe(1);
    });

    it('should throw error if session not completed', async () => {
      // Arrange
      mockTestSessionRepository.findById.mockResolvedValue(mockSession);

      // Act & Assert
      await expect(
        testService.getSessionResults('session-123', 'user-123')
      ).rejects.toThrow('Session is not completed yet');
    });
  });
});
