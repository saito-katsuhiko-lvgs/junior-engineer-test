import { TestSessionRepository } from '../repositories/TestSessionRepository';
import { TestAnswerRepository } from '../repositories/TestAnswerRepository';
import { UserRepository } from '../repositories/UserRepository';
import { TestSession, CreateTestSessionDto, UpdateTestSessionDto } from '../types';

export class TestSessionService {
  private testSessionRepository: TestSessionRepository;
  private testAnswerRepository: TestAnswerRepository;
  private userRepository: UserRepository;

  constructor() {
    this.testSessionRepository = new TestSessionRepository();
    this.testAnswerRepository = new TestAnswerRepository();
    this.userRepository = new UserRepository();
  }

  /**
   * Start a new test session for a user
   */
  async startTestSession(userId: string): Promise<TestSession> {
    try {
      // Verify user exists
      const user = await this.userRepository.findById(userId);
      if (!user) {
        throw new Error('User not found');
      }

      // Check if user already has an active session
      const activeSession = await this.testSessionRepository.findActiveByUserId(userId);
      if (activeSession) {
        throw new Error('User already has an active test session');
      }

      // Create new session
      const sessionData: Partial<TestSession> = {
        user_id: userId,
        status: 'in_progress',
        started_at: new Date(),
      };

      const session = await this.testSessionRepository.create(sessionData);
      return session;
    } catch (error) {
      console.error('Error starting test session:', error);
      throw error;
    }
  }

  /**
   * Get a test session by ID
   */
  async getSessionById(sessionId: string): Promise<TestSession | null> {
    try {
      return await this.testSessionRepository.findById(sessionId);
    } catch (error) {
      console.error('Error getting test session:', error);
      throw new Error('Failed to retrieve test session');
    }
  }

  /**
   * Get all sessions for a user
   */
  async getUserSessions(userId: string): Promise<TestSession[]> {
    try {
      return await this.testSessionRepository.findByUserId(userId);
    } catch (error) {
      console.error('Error getting user sessions:', error);
      throw new Error('Failed to retrieve user sessions');
    }
  }

  /**
   * Get active session for a user
   */
  async getActiveSession(userId: string): Promise<TestSession | null> {
    try {
      return await this.testSessionRepository.findActiveByUserId(userId);
    } catch (error) {
      console.error('Error getting active session:', error);
      throw new Error('Failed to retrieve active session');
    }
  }

  /**
   * Resume a test session
   */
  async resumeSession(sessionId: string, userId: string): Promise<TestSession> {
    try {
      const session = await this.testSessionRepository.findById(sessionId);

      if (!session) {
        throw new Error('Session not found');
      }

      if (session.user_id !== userId) {
        throw new Error('Unauthorized to resume this session');
      }

      if (session.status !== 'in_progress') {
        throw new Error('Cannot resume a session that is not in progress');
      }

      return session;
    } catch (error) {
      console.error('Error resuming session:', error);
      throw error;
    }
  }

  /**
   * Complete a test session and calculate the score
   */
  async completeSession(sessionId: string, userId: string): Promise<TestSession> {
    try {
      const session = await this.testSessionRepository.findById(sessionId);

      if (!session) {
        throw new Error('Session not found');
      }

      if (session.user_id !== userId) {
        throw new Error('Unauthorized to complete this session');
      }

      if (session.status !== 'in_progress') {
        throw new Error('Session is not in progress');
      }

      // Get all answers for this session
      const answers = await this.testAnswerRepository.findBySessionId(sessionId);

      // Calculate score
      const totalQuestions = answers.length;
      const correctAnswers = answers.filter(answer => answer.is_correct).length;
      const score = totalQuestions > 0 ? (correctAnswers / totalQuestions) * 100 : 0;

      // Update session
      const updateData: Partial<TestSession> = {
        status: 'completed',
        completed_at: new Date(),
        total_score: parseFloat(score.toFixed(2)),
      };

      const updatedSession = await this.testSessionRepository.update(sessionId, updateData);

      if (!updatedSession) {
        throw new Error('Failed to complete session');
      }

      return updatedSession;
    } catch (error) {
      console.error('Error completing session:', error);
      throw error;
    }
  }

  /**
   * Abandon a test session
   */
  async abandonSession(sessionId: string, userId: string): Promise<TestSession> {
    try {
      const session = await this.testSessionRepository.findById(sessionId);

      if (!session) {
        throw new Error('Session not found');
      }

      if (session.user_id !== userId) {
        throw new Error('Unauthorized to abandon this session');
      }

      if (session.status !== 'in_progress') {
        throw new Error('Session is not in progress');
      }

      const updateData: Partial<TestSession> = {
        status: 'abandoned',
        completed_at: new Date(),
      };

      const updatedSession = await this.testSessionRepository.update(sessionId, updateData);

      if (!updatedSession) {
        throw new Error('Failed to abandon session');
      }

      return updatedSession;
    } catch (error) {
      console.error('Error abandoning session:', error);
      throw error;
    }
  }

  /**
   * Get session progress (answered questions count)
   */
  async getSessionProgress(sessionId: string): Promise<{
    totalAnswered: number;
    answers: any[];
  }> {
    try {
      const answers = await this.testAnswerRepository.findBySessionId(sessionId);

      return {
        totalAnswered: answers.length,
        answers: answers,
      };
    } catch (error) {
      console.error('Error getting session progress:', error);
      throw new Error('Failed to retrieve session progress');
    }
  }

  /**
   * Check if user can start a new test (max 3 concurrent sessions)
   */
  async canStartNewTest(userId: string): Promise<boolean> {
    try {
      const activeSession = await this.testSessionRepository.findActiveByUserId(userId);
      return !activeSession; // Can start if no active session
    } catch (error) {
      console.error('Error checking if user can start test:', error);
      throw new Error('Failed to check test eligibility');
    }
  }

  /**
   * Get all active sessions (for admin monitoring)
   */
  async getAllActiveSessions(): Promise<TestSession[]> {
    try {
      return await this.testSessionRepository.findByStatus('in_progress');
    } catch (error) {
      console.error('Error getting active sessions:', error);
      throw new Error('Failed to retrieve active sessions');
    }
  }
}
