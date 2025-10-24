import { describe, it, expect, beforeEach, vi } from 'vitest';
import { TestAnswerRepository } from '../../repositories/TestAnswerRepository';
import { mockPool } from '../setup';
import { TestAnswer } from '../../types';

describe('TestAnswerRepository', () => {
  let testAnswerRepository: TestAnswerRepository;

  beforeEach(() => {
    testAnswerRepository = new TestAnswerRepository();
    vi.clearAllMocks();
  });

  describe('findBySessionId', () => {
    it('should return answers for a specific test session', async () => {
      const mockAnswers: TestAnswer[] = [
        {
          id: '1',
          test_session_id: 'session-1',
          question_id: 'q-1',
          selected_option_id: 'opt-1',
          is_correct: true,
          answered_at: new Date()
        },
        {
          id: '2',
          test_session_id: 'session-1',
          question_id: 'q-2',
          selected_option_id: 'opt-3',
          is_correct: false,
          answered_at: new Date()
        }
      ];
      mockPool.query.mockResolvedValue({ rows: mockAnswers });

      const result = await testAnswerRepository.findBySessionId('session-1');

      expect(result).toEqual(mockAnswers);
      expect(mockPool.query).toHaveBeenCalledWith(
        expect.stringContaining('WHERE test_session_id = $1'),
        ['session-1']
      );
    });

    it('should return empty array when no answers found for session', async () => {
      mockPool.query.mockResolvedValue({ rows: [] });

      const result = await testAnswerRepository.findBySessionId('session-1');

      expect(result).toEqual([]);
    });
  });

  describe('findByQuestionId', () => {
    it('should return answers for a specific question', async () => {
      const mockAnswers: TestAnswer[] = [
        {
          id: '1',
          test_session_id: 'session-1',
          question_id: 'q-1',
          selected_option_id: 'opt-1',
          is_correct: true,
          answered_at: new Date()
        },
        {
          id: '2',
          test_session_id: 'session-2',
          question_id: 'q-1',
          selected_option_id: 'opt-2',
          is_correct: false,
          answered_at: new Date()
        }
      ];
      mockPool.query.mockResolvedValue({ rows: mockAnswers });

      const result = await testAnswerRepository.findByQuestionId('q-1');

      expect(result).toEqual(mockAnswers);
      expect(mockPool.query).toHaveBeenCalledWith(
        expect.stringContaining('WHERE question_id = $1'),
        ['q-1']
      );
    }); 
 });

  describe('findBySessionAndQuestion', () => {
    it('should return answer for specific session and question', async () => {
      const mockAnswer: TestAnswer = {
        id: '1',
        test_session_id: 'session-1',
        question_id: 'q-1',
        selected_option_id: 'opt-1',
        is_correct: true,
        answered_at: new Date()
      };
      mockPool.query.mockResolvedValue({ rows: [mockAnswer] });

      const result = await testAnswerRepository.findBySessionAndQuestion('session-1', 'q-1');

      expect(result).toEqual(mockAnswer);
      expect(mockPool.query).toHaveBeenCalledWith(
        expect.stringContaining('WHERE test_session_id = $1 AND question_id = $2'),
        ['session-1', 'q-1']
      );
    });

    it('should return null when no answer found for session and question', async () => {
      mockPool.query.mockResolvedValue({ rows: [] });

      const result = await testAnswerRepository.findBySessionAndQuestion('session-1', 'q-1');

      expect(result).toBeNull();
    });

    it('should throw error when database query fails', async () => {
      mockPool.query.mockRejectedValue(new Error('Database error'));

      await expect(testAnswerRepository.findBySessionAndQuestion('session-1', 'q-1')).rejects.toThrow('Database error');
    });
  });

  describe('inherited methods', () => {
    it('should inherit create functionality from BaseRepository', async () => {
      const answerData = {
        test_session_id: 'session-1',
        question_id: 'q-1',
        selected_option_id: 'opt-1',
        is_correct: true
      };
      const mockCreatedAnswer = {
        id: '456',
        ...answerData,
        answered_at: new Date()
      };
      mockPool.query.mockResolvedValue({ rows: [mockCreatedAnswer] });

      const result = await testAnswerRepository.create(answerData);

      expect(result).toEqual(mockCreatedAnswer);
      expect(mockPool.query).toHaveBeenCalledWith(
        expect.stringContaining('INSERT INTO test_answers'),
        expect.any(Array)
      );
    });

    it('should inherit update functionality from BaseRepository', async () => {
      const updateData = { 
        selected_option_id: 'opt-2',
        is_correct: false
      };
      const mockUpdatedAnswer = {
        id: '123',
        test_session_id: 'session-1',
        question_id: 'q-1',
        ...updateData,
        answered_at: new Date()
      };
      mockPool.query.mockResolvedValue({ rows: [mockUpdatedAnswer] });

      const result = await testAnswerRepository.update('123', updateData);

      expect(result).toEqual(mockUpdatedAnswer);
    });

    it('should inherit delete functionality from BaseRepository', async () => {
      mockPool.query.mockResolvedValue({ rowCount: 1 });

      const result = await testAnswerRepository.delete('123');

      expect(result).toBe(true);
      expect(mockPool.query).toHaveBeenCalledWith(
        'DELETE FROM test_answers WHERE id = $1',
        ['123']
      );
    });
  });
});