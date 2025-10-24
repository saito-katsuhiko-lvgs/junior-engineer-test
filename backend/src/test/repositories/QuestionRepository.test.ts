import { describe, it, expect, beforeEach, vi } from 'vitest';
import { QuestionRepository } from '../../repositories/QuestionRepository';
import { mockPool } from '../setup';
import { Question } from '../../types';

describe('QuestionRepository', () => {
  let questionRepository: QuestionRepository;

  beforeEach(() => {
    questionRepository = new QuestionRepository();
    vi.clearAllMocks();
  });

  describe('findByCategory', () => {
    it('should return questions for a specific category', async () => {
      const mockQuestions: Question[] = [
        {
          id: '1',
          category_id: 'cat-1',
          question_text: 'What is React?',
          explanation: 'React is a JavaScript library',
          is_active: true,
          created_at: new Date(),
          updated_at: new Date()
        },
        {
          id: '2',
          category_id: 'cat-1',
          question_text: 'What is JSX?',
          explanation: 'JSX is a syntax extension',
          is_active: true,
          created_at: new Date(),
          updated_at: new Date()
        }
      ];
      mockPool.query.mockResolvedValue({ rows: mockQuestions });

      const result = await questionRepository.findByCategory('cat-1');

      expect(result).toEqual(mockQuestions);
      expect(mockPool.query).toHaveBeenCalledWith(
        'SELECT * FROM questions WHERE category_id = $1 ORDER BY created_at DESC',
        ['cat-1']
      );
    });

    it('should return empty array when no questions found for category', async () => {
      mockPool.query.mockResolvedValue({ rows: [] });

      const result = await questionRepository.findByCategory('cat-1');

      expect(result).toEqual([]);
    });
  });

  describe('findActiveByCategoryId', () => {
    it('should return only active questions for a category', async () => {
      const mockActiveQuestions: Question[] = [
        {
          id: '1',
          category_id: 'cat-1',
          question_text: 'Active question',
          explanation: 'Explanation',
          is_active: true,
          created_at: new Date(),
          updated_at: new Date()
        }
      ];
      mockPool.query.mockResolvedValue({ rows: mockActiveQuestions });

      const result = await questionRepository.findActiveByCategoryId('cat-1');

      expect(result).toEqual(mockActiveQuestions);
      expect(mockPool.query).toHaveBeenCalledWith(
        expect.stringContaining('WHERE category_id = $1 AND is_active = true'),
        ['cat-1']
      );
    });  });


  describe('findRandomByCategory', () => {
    it('should return random questions with specified limit', async () => {
      const mockRandomQuestions: Question[] = [
        {
          id: '1',
          category_id: 'cat-1',
          question_text: 'Random question 1',
          explanation: 'Explanation 1',
          is_active: true,
          created_at: new Date(),
          updated_at: new Date()
        },
        {
          id: '2',
          category_id: 'cat-1',
          question_text: 'Random question 2',
          explanation: 'Explanation 2',
          is_active: true,
          created_at: new Date(),
          updated_at: new Date()
        }
      ];
      mockPool.query.mockResolvedValue({ rows: mockRandomQuestions });

      const result = await questionRepository.findRandomByCategory('cat-1', 2);

      expect(result).toEqual(mockRandomQuestions);
      expect(mockPool.query).toHaveBeenCalledWith(
        expect.stringContaining('ORDER BY RANDOM()'),
        ['cat-1', 2]
      );
    });

    it('should return limited number of questions', async () => {
      const mockLimitedQuestions: Question[] = [
        {
          id: '1',
          category_id: 'cat-1',
          question_text: 'Limited question',
          explanation: 'Explanation',
          is_active: true,
          created_at: new Date(),
          updated_at: new Date()
        }
      ];
      mockPool.query.mockResolvedValue({ rows: mockLimitedQuestions });

      const result = await questionRepository.findRandomByCategory('cat-1', 1);

      expect(result).toHaveLength(1);
      expect(mockPool.query).toHaveBeenCalledWith(
        expect.stringContaining('LIMIT $2'),
        ['cat-1', 1]
      );
    });

    it('should throw error when database query fails', async () => {
      mockPool.query.mockRejectedValue(new Error('Database error'));

      await expect(questionRepository.findRandomByCategory('cat-1', 5)).rejects.toThrow('Database error');
    });
  });

  describe('inherited methods', () => {
    it('should inherit create functionality from BaseRepository', async () => {
      const questionData = {
        category_id: 'cat-1',
        question_text: 'New question?',
        explanation: 'New explanation',
        is_active: true
      };
      const mockCreatedQuestion = {
        id: '456',
        ...questionData,
        created_at: new Date(),
        updated_at: new Date()
      };
      mockPool.query.mockResolvedValue({ rows: [mockCreatedQuestion] });

      const result = await questionRepository.create(questionData);

      expect(result).toEqual(mockCreatedQuestion);
      expect(mockPool.query).toHaveBeenCalledWith(
        expect.stringContaining('INSERT INTO questions'),
        expect.any(Array)
      );
    });
  });
});