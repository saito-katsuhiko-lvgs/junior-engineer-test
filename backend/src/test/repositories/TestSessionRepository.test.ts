import { describe, it, expect, beforeEach, vi } from 'vitest';
import { TestSessionRepository } from '../../repositories/TestSessionRepository';
import { mockPool } from '../setup';
import { TestSession } from '../../types';

describe('TestSessionRepository', () => {
  let testSessionRepository: TestSessionRepository;

  beforeEach(() => {
    testSessionRepository = new TestSessionRepository();
    vi.clearAllMocks();
  });

  describe('findByUserId', () => {
    it('should return test sessions for a specific user', async () => {
      const mockSessions: TestSession[] = [
        {
          id: '1',
          user_id: 'user-1',
          status: 'completed',
          started_at: new Date(),
          completed_at: new Date(),
          total_score: 85.5,
          created_at: new Date(),
          updated_at: new Date()
        },
        {
          id: '2',
          user_id: 'user-1',
          status: 'in_progress',
          started_at: new Date(),
          created_at: new Date(),
          updated_at: new Date()
        }
      ];
      mockPool.query.mockResolvedValue({ rows: mockSessions });

      const result = await testSessionRepository.findByUserId('user-1');

      expect(result).toEqual(mockSessions);
      expect(mockPool.query).toHaveBeenCalledWith(
        expect.stringContaining('WHERE user_id = $1'),
        ['user-1']
      );
    });

    it('should return empty array when no sessions found for user', async () => {
      mockPool.query.mockResolvedValue({ rows: [] });

      const result = await testSessionRepository.findByUserId('user-1');

      expect(result).toEqual([]);
    });
  });

  describe('findActiveByUserId', () => {
    it('should return active test session for a user', async () => {
      const mockActiveSession: TestSession = {
        id: '1',
        user_id: 'user-1',
        status: 'in_progress',
        started_at: new Date(),
        created_at: new Date(),
        updated_at: new Date()
      };
      mockPool.query.mockResolvedValue({ rows: [mockActiveSession] });

      const result = await testSessionRepository.findActiveByUserId('user-1');

      expect(result).toEqual(mockActiveSession);
      expect(mockPool.query).toHaveBeenCalledWith(
        expect.stringContaining("status = 'in_progress'"),
        ['user-1']
      );
    }); 
   it('should return null when no active session found', async () => {
      mockPool.query.mockResolvedValue({ rows: [] });

      const result = await testSessionRepository.findActiveByUserId('user-1');

      expect(result).toBeNull();
    });
  });

  describe('findByStatus', () => {
    it('should return sessions with specific status', async () => {
      const mockCompletedSessions: TestSession[] = [
        {
          id: '1',
          user_id: 'user-1',
          status: 'completed',
          started_at: new Date(),
          completed_at: new Date(),
          total_score: 85.5,
          created_at: new Date(),
          updated_at: new Date()
        },
        {
          id: '2',
          user_id: 'user-2',
          status: 'completed',
          started_at: new Date(),
          completed_at: new Date(),
          total_score: 92.0,
          created_at: new Date(),
          updated_at: new Date()
        }
      ];
      mockPool.query.mockResolvedValue({ rows: mockCompletedSessions });

      const result = await testSessionRepository.findByStatus('completed');

      expect(result).toEqual(mockCompletedSessions);
      expect(mockPool.query).toHaveBeenCalledWith(
        expect.stringContaining('WHERE status = $1'),
        ['completed']
      );
    });

    it('should return empty array when no sessions found with status', async () => {
      mockPool.query.mockResolvedValue({ rows: [] });

      const result = await testSessionRepository.findByStatus('abandoned');

      expect(result).toEqual([]);
    });

    it('should throw error when database query fails', async () => {
      mockPool.query.mockRejectedValue(new Error('Database error'));

      await expect(testSessionRepository.findByStatus('completed')).rejects.toThrow('Database error');
    });
  });

  describe('inherited methods', () => {
    it('should inherit create functionality from BaseRepository', async () => {
      const sessionData = {
        user_id: 'user-1',
        status: 'in_progress' as const,
        started_at: new Date()
      };
      const mockCreatedSession = {
        id: '456',
        ...sessionData,
        created_at: new Date(),
        updated_at: new Date()
      };
      mockPool.query.mockResolvedValue({ rows: [mockCreatedSession] });

      const result = await testSessionRepository.create(sessionData);

      expect(result).toEqual(mockCreatedSession);
      expect(mockPool.query).toHaveBeenCalledWith(
        expect.stringContaining('INSERT INTO test_sessions'),
        expect.any(Array)
      );
    });

    it('should inherit update functionality from BaseRepository', async () => {
      const updateData = { 
        status: 'completed' as const, 
        completed_at: new Date(),
        total_score: 88.5
      };
      const mockUpdatedSession = {
        id: '123',
        user_id: 'user-1',
        ...updateData,
        started_at: new Date(),
        created_at: new Date(),
        updated_at: new Date()
      };
      mockPool.query.mockResolvedValue({ rows: [mockUpdatedSession] });

      const result = await testSessionRepository.update('123', updateData);

      expect(result).toEqual(mockUpdatedSession);
    });
  });
});