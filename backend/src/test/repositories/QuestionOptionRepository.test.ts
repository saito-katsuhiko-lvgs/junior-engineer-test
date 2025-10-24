import { describe, it, expect, beforeEach, vi } from 'vitest';
import { QuestionOptionRepository } from '../../repositories/QuestionOptionRepository';
import { mockPool } from '../setup';
import { QuestionOption } from '../../types';

describe('QuestionOptionRepository', () => {
  let questionOptionRepository: QuestionOptionRepository;

  beforeEach(() => {
    questionOptionRepository = new QuestionOptionRepository();
    vi.clearAllMocks();
  });

  describe('findByQuestionId', () => {
    it('should return options for a specific question ordered by option_order', async () => {
      const mockOptions: QuestionOption[] = [
        {
          id: '1',
          question_id: 'q-1',
          option_text: 'Option A',
          is_correct: false,
          option_order: 1,
          created_at: new Date()
        },
        {
          id: '2',
          question_id: 'q-1',
          option_text: 'Option B',
          is_correct: true,
          option_order: 2,
          created_at: new Date()
        }
      ];
      mockPool.query.mockResolvedValue({ rows: mockOptions });

      const result = await questionOptionRepository.findByQuestionId('q-1');

      expect(result).toEqual(mockOptions);
      expect(mockPool.query).toHaveBeenCalledWith(
        expect.stringContaining('ORDER BY option_order ASC'),
        ['q-1']
      );
    });

    it('should return empty array when no options found', async () => {
      mockPool.query.mockResolvedValue({ rows: [] });

      const result = await questionOptionRepository.findByQuestionId('q-1');

      expect(result).toEqual([]);
    });
  });

  describe('findCorrectByQuestionId', () => {
    it('should return the correct option for a question', async () => {
      const mockCorrectOption: QuestionOption = {
        id: '2',
        question_id: 'q-1',
        option_text: 'Correct Answer',
        is_correct: true,
        option_order: 2,
        created_at: new Date()
      };
      mockPool.query.mockResolvedValue({ rows: [mockCorrectOption] });

      const result = await questionOptionRepository.findCorrectByQuestionId('q-1');

      expect(result).toEqual(mockCorrectOption);
      expect(mockPool.query).toHaveBeenCalledWith(
        expect.stringContaining('WHERE question_id = $1 AND is_correct = true'),
        ['q-1']
      );
    });

    it('should return null when no correct option found', async () => {
      mockPool.query.mockResolvedValue({ rows: [] });

      const result = await questionOptionRepository.findCorrectByQuestionId('q-1');

      expect(result).toBeNull();
    });  
  it('should throw error when database query fails', async () => {
      mockPool.query.mockRejectedValue(new Error('Database error'));

      await expect(questionOptionRepository.findCorrectByQuestionId('q-1')).rejects.toThrow('Database error');
    });
  });

  describe('inherited methods', () => {
    it('should inherit create functionality from BaseRepository', async () => {
      const optionData = {
        question_id: 'q-1',
        option_text: 'New option',
        is_correct: false,
        option_order: 3
      };
      const mockCreatedOption = {
        id: '456',
        ...optionData,
        created_at: new Date()
      };
      mockPool.query.mockResolvedValue({ rows: [mockCreatedOption] });

      const result = await questionOptionRepository.create(optionData);

      expect(result).toEqual(mockCreatedOption);
      expect(mockPool.query).toHaveBeenCalledWith(
        expect.stringContaining('INSERT INTO question_options'),
        expect.any(Array)
      );
    });

    it('should inherit delete functionality from BaseRepository', async () => {
      mockPool.query.mockResolvedValue({ rowCount: 1 });

      const result = await questionOptionRepository.delete('123');

      expect(result).toBe(true);
      expect(mockPool.query).toHaveBeenCalledWith(
        'DELETE FROM question_options WHERE id = $1',
        ['123']
      );
    });
  });
});