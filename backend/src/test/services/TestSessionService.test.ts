import { describe, it, expect, vi, beforeEach } from 'vitest';
import { TestSessionService } from '../../services/TestSessionService';
import { TestSessionRepository } from '../../repositories/TestSessionRepository';
import { TestAnswerRepository } from '../../repositories/TestAnswerRepository';
import { UserRepository } from '../../repositories/UserRepository';
import { TestSession, TestAnswer, User } from '../../types';

// Mock dependencies
vi.mock('../../repositories/TestSessionRepository');
vi.mock('../../repositories/TestAnswerRepository');
vi.mock('../../repositories/UserRepository');

describe('TestSessionService', () => {
  let testSessionService: TestSessionService;
  let mockTestSessionRepository: vi.Mocked<TestSessionRepository>;
  let mockTestAnswerRepository: vi.Mocked<TestAnswerRepository>;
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
    testSessionService = new TestSessionService();

    mockTestSessionRepository = vi.mocked(new TestSessionRepository());
    mockTestAnswerRepository = vi.mocked(new TestAnswerRepository());
    mockUserRepository = vi.mocked(new UserRepository());

    (testSessionService as any).testSessionRepository = mockTestSessionRepository;
    (testSessionService as any).testAnswerRepository = mockTestAnswerRepository;
    (testSessionService as any).userRepository = mockUserRepository;
  });

  describe('startTestSession', () => {
    it('should start a new test session successfully', async () => {
      // Arrange
      mockUserRepository.findById.mockResolvedValue(mockUser);
      mockTestSessionRepository.findActiveByUserId.mockResolvedValue(null);
      mockTestSessionRepository.create.mockResolvedValue(mockSession);

      // Act
      const result = await testSessionService.startTestSession('user-123');

      // Assert
      expect(mockUserRepository.findById).toHaveBeenCalledWith('user-123');
      expect(mockTestSessionRepository.findActiveByUserId).toHaveBeenCalledWith('user-123');
      expect(mockTestSessionRepository.create).toHaveBeenCalled();
      expect(result).toEqual(mockSession);
    });

    it('should throw error if user not found', async () => {
      // Arrange
      mockUserRepository.findById.mockResolvedValue(null);

      // Act & Assert
      await expect(testSessionService.startTestSession('user-123')).rejects.toThrow('User not found');
      expect(mockTestSessionRepository.create).not.toHaveBeenCalled();
    });

    it('should throw error if user already has active session', async () => {
      // Arrange
      mockUserRepository.findById.mockResolvedValue(mockUser);
      mockTestSessionRepository.findActiveByUserId.mockResolvedValue(mockSession);

      // Act & Assert
      await expect(testSessionService.startTestSession('user-123')).rejects.toThrow('User already has an active test session');
      expect(mockTestSessionRepository.create).not.toHaveBeenCalled();
    });
  });

  describe('getSessionById', () => {
    it('should return session by id', async () => {
      // Arrange
      mockTestSessionRepository.findById.mockResolvedValue(mockSession);

      // Act
      const result = await testSessionService.getSessionById('session-123');

      // Assert
      expect(mockTestSessionRepository.findById).toHaveBeenCalledWith('session-123');
      expect(result).toEqual(mockSession);
    });

    it('should return null if session not found', async () => {
      // Arrange
      mockTestSessionRepository.findById.mockResolvedValue(null);

      // Act
      const result = await testSessionService.getSessionById('non-existent');

      // Assert
      expect(result).toBeNull();
    });
  });

  describe('completeSession', () => {
    it('should complete session and calculate score', async () => {
      // Arrange
      const answers = [
        { ...mockAnswer, is_correct: true },
        { ...mockAnswer, id: 'answer-2', is_correct: false },
        { ...mockAnswer, id: 'answer-3', is_correct: true },
      ];

      mockTestSessionRepository.findById.mockResolvedValue(mockSession);
      mockTestAnswerRepository.findBySessionId.mockResolvedValue(answers);
      mockTestSessionRepository.update.mockResolvedValue({
        ...mockSession,
        status: 'completed',
        total_score: 66.67,
        completed_at: new Date()
      });

      // Act
      const result = await testSessionService.completeSession('session-123', 'user-123');

      // Assert
      expect(mockTestSessionRepository.findById).toHaveBeenCalledWith('session-123');
      expect(mockTestAnswerRepository.findBySessionId).toHaveBeenCalledWith('session-123');
      expect(mockTestSessionRepository.update).toHaveBeenCalled();
      expect(result.status).toBe('completed');
      expect(result.total_score).toBeDefined();
    });

    it('should throw error if session not found', async () => {
      // Arrange
      mockTestSessionRepository.findById.mockResolvedValue(null);

      // Act & Assert
      await expect(testSessionService.completeSession('non-existent', 'user-123')).rejects.toThrow('Session not found');
    });

    it('should throw error if unauthorized', async () => {
      // Arrange
      mockTestSessionRepository.findById.mockResolvedValue(mockSession);

      // Act & Assert
      await expect(testSessionService.completeSession('session-123', 'other-user')).rejects.toThrow('Unauthorized to complete this session');
    });

    it('should throw error if session not in progress', async () => {
      // Arrange
      mockTestSessionRepository.findById.mockResolvedValue({
        ...mockSession,
        status: 'completed'
      });

      // Act & Assert
      await expect(testSessionService.completeSession('session-123', 'user-123')).rejects.toThrow('Session is not in progress');
    });
  });

  describe('getActiveSession', () => {
    it('should return active session for user', async () => {
      // Arrange
      mockTestSessionRepository.findActiveByUserId.mockResolvedValue(mockSession);

      // Act
      const result = await testSessionService.getActiveSession('user-123');

      // Assert
      expect(mockTestSessionRepository.findActiveByUserId).toHaveBeenCalledWith('user-123');
      expect(result).toEqual(mockSession);
    });
  });

  describe('getUserSessions', () => {
    it('should return all sessions for user', async () => {
      // Arrange
      const sessions = [mockSession];
      mockTestSessionRepository.findByUserId.mockResolvedValue(sessions);

      // Act
      const result = await testSessionService.getUserSessions('user-123');

      // Assert
      expect(mockTestSessionRepository.findByUserId).toHaveBeenCalledWith('user-123');
      expect(result).toEqual(sessions);
    });
  });

  describe('resumeSession', () => {
    it('should resume a valid session', async () => {
      // Arrange
      mockTestSessionRepository.findById.mockResolvedValue(mockSession);

      // Act
      const result = await testSessionService.resumeSession('session-123', 'user-123');

      // Assert
      expect(result).toEqual(mockSession);
    });

    it('should throw error if session not in progress', async () => {
      // Arrange
      mockTestSessionRepository.findById.mockResolvedValue({
        ...mockSession,
        status: 'completed'
      });

      // Act & Assert
      await expect(testSessionService.resumeSession('session-123', 'user-123')).rejects.toThrow('Cannot resume a session that is not in progress');
    });
  });

  describe('abandonSession', () => {
    it('should abandon a session', async () => {
      // Arrange
      mockTestSessionRepository.findById.mockResolvedValue(mockSession);
      mockTestSessionRepository.update.mockResolvedValue({
        ...mockSession,
        status: 'abandoned'
      });

      // Act
      const result = await testSessionService.abandonSession('session-123', 'user-123');

      // Assert
      expect(mockTestSessionRepository.update).toHaveBeenCalled();
      expect(result.status).toBe('abandoned');
    });
  });

  describe('canStartNewTest', () => {
    it('should return true if no active session', async () => {
      // Arrange
      mockTestSessionRepository.findActiveByUserId.mockResolvedValue(null);

      // Act
      const result = await testSessionService.canStartNewTest('user-123');

      // Assert
      expect(result).toBe(true);
    });

    it('should return false if active session exists', async () => {
      // Arrange
      mockTestSessionRepository.findActiveByUserId.mockResolvedValue(mockSession);

      // Act
      const result = await testSessionService.canStartNewTest('user-123');

      // Assert
      expect(result).toBe(false);
    });
  });

  describe('getSessionProgress', () => {
    it('should return session progress', async () => {
      // Arrange
      const answers = [mockAnswer];
      mockTestAnswerRepository.findBySessionId.mockResolvedValue(answers);

      // Act
      const result = await testSessionService.getSessionProgress('session-123');

      // Assert
      expect(result.totalAnswered).toBe(1);
      expect(result.answers).toEqual(answers);
    });
  });

  describe('getAllActiveSessions', () => {
    it('should return all active sessions', async () => {
      // Arrange
      const sessions = [mockSession];
      mockTestSessionRepository.findByStatus.mockResolvedValue(sessions);

      // Act
      const result = await testSessionService.getAllActiveSessions();

      // Assert
      expect(mockTestSessionRepository.findByStatus).toHaveBeenCalledWith('in_progress');
      expect(result).toEqual(sessions);
    });
  });
});
