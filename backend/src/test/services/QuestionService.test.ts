import { describe, it, expect, vi, beforeEach } from 'vitest';
import { QuestionService } from '../../services/QuestionService';
import { QuestionRepository } from '../../repositories/QuestionRepository';
import { QuestionOptionRepository } from '../../repositories/QuestionOptionRepository';
import { CategoryRepository } from '../../repositories/CategoryRepository';
import { Question, QuestionOption, Category, CreateQuestionDto, UpdateQuestionDto } from '../../types';

// Mock dependencies
vi.mock('../../repositories/QuestionRepository');
vi.mock('../../repositories/QuestionOptionRepository');
vi.mock('../../repositories/CategoryRepository');
vi.mock('../../database/config', () => ({
  default: {
    connect: vi.fn().mockResolvedValue({
      query: vi.fn(),
      release: vi.fn()
    })
  }
}));

describe('QuestionService', () => {
  let questionService: QuestionService;
  let mockQuestionRepository: vi.Mocked<QuestionRepository>;
  let mockOptionRepository: vi.Mocked<QuestionOptionRepository>;
  let mockCategoryRepository: vi.Mocked<CategoryRepository>;

  const mockCategory: Category = {
    id: 'category-123',
    name: 'Frontend',
    description: 'Frontend technologies',
    is_active: true,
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
      option_text: 'A JavaScript library',
      is_correct: true,
      option_order: 1,
      created_at: new Date()
    },
    {
      id: 'option-2',
      question_id: 'question-123',
      option_text: 'A programming language',
      is_correct: false,
      option_order: 2,
      created_at: new Date()
    }
  ];

  beforeEach(() => {
    vi.clearAllMocks();
    questionService = new QuestionService();

    mockQuestionRepository = vi.mocked(new QuestionRepository());
    mockOptionRepository = vi.mocked(new QuestionOptionRepository());
    mockCategoryRepository = vi.mocked(new CategoryRepository());

    (questionService as any).questionRepository = mockQuestionRepository;
    (questionService as any).optionRepository = mockOptionRepository;
    (questionService as any).categoryRepository = mockCategoryRepository;
  });

  describe('getAllQuestions', () => {
    it('should return all questions', async () => {
      // Arrange
      const questions = [mockQuestion];
      mockQuestionRepository.findAll.mockResolvedValue(questions);

      // Act
      const result = await questionService.getAllQuestions();

      // Assert
      expect(mockQuestionRepository.findAll).toHaveBeenCalled();
      expect(result).toEqual(questions);
    });
  });

  describe('getQuestionById', () => {
    it('should return question by id', async () => {
      // Arrange
      mockQuestionRepository.findById.mockResolvedValue(mockQuestion);

      // Act
      const result = await questionService.getQuestionById('question-123');

      // Assert
      expect(mockQuestionRepository.findById).toHaveBeenCalledWith('question-123');
      expect(result).toEqual(mockQuestion);
    });
  });

  describe('getQuestionsByCategory', () => {
    it('should return questions by category', async () => {
      // Arrange
      const questions = [mockQuestion];
      mockQuestionRepository.findByCategory.mockResolvedValue(questions);

      // Act
      const result = await questionService.getQuestionsByCategory('category-123');

      // Assert
      expect(mockQuestionRepository.findByCategory).toHaveBeenCalledWith('category-123');
      expect(result).toEqual(questions);
    });
  });

  describe('getQuestionWithOptions', () => {
    it('should return question with options', async () => {
      // Arrange
      mockQuestionRepository.findById.mockResolvedValue(mockQuestion);
      mockOptionRepository.findByQuestionId.mockResolvedValue(mockOptions);

      // Act
      const result = await questionService.getQuestionWithOptions('question-123');

      // Assert
      expect(mockQuestionRepository.findById).toHaveBeenCalledWith('question-123');
      expect(mockOptionRepository.findByQuestionId).toHaveBeenCalledWith('question-123');
      expect(result).toEqual({
        question: mockQuestion,
        options: mockOptions
      });
    });

    it('should return null if question not found', async () => {
      // Arrange
      mockQuestionRepository.findById.mockResolvedValue(null);

      // Act
      const result = await questionService.getQuestionWithOptions('non-existent');

      // Assert
      expect(result).toBeNull();
    });
  });

  describe('createQuestion', () => {
    const createDto: CreateQuestionDto = {
      category_id: 'category-123',
      question_text: 'What is Vue?',
      explanation: 'Vue is a progressive framework',
      options: [
        { option_text: 'A framework', is_correct: true, option_order: 1 },
        { option_text: 'A library', is_correct: false, option_order: 2 }
      ]
    };

    it('should create question with options successfully', async () => {
      // Arrange
      const mockClient = {
        query: vi.fn(),
        release: vi.fn()
      };

      const pool = await import('../../database/config');
      vi.mocked(pool.default.connect).mockResolvedValue(mockClient as any);

      mockCategoryRepository.findById.mockResolvedValue(mockCategory);
      mockQuestionRepository.create.mockResolvedValue(mockQuestion);
      mockOptionRepository.create
        .mockResolvedValueOnce(mockOptions[0])
        .mockResolvedValueOnce(mockOptions[1]);

      // Act
      const result = await questionService.createQuestion(createDto);

      // Assert
      expect(mockClient.query).toHaveBeenCalledWith('BEGIN');
      expect(mockCategoryRepository.findById).toHaveBeenCalledWith(createDto.category_id);
      expect(mockQuestionRepository.create).toHaveBeenCalled();
      expect(mockOptionRepository.create).toHaveBeenCalledTimes(2);
      expect(mockClient.query).toHaveBeenCalledWith('COMMIT');
      expect(mockClient.release).toHaveBeenCalled();
      expect(result.question).toEqual(mockQuestion);
      expect(result.options).toHaveLength(2);
    });

    it('should throw error if category_id is missing', async () => {
      // Arrange
      const invalidDto = { ...createDto, category_id: '' };

      // Act & Assert
      await expect(questionService.createQuestion(invalidDto)).rejects.toThrow('Category ID is required');
    });

    it('should throw error if question_text is missing', async () => {
      // Arrange
      const invalidDto = { ...createDto, question_text: '' };

      // Act & Assert
      await expect(questionService.createQuestion(invalidDto)).rejects.toThrow('Question text is required');
    });

    it('should throw error if less than 2 options provided', async () => {
      // Arrange
      const invalidDto = { ...createDto, options: [createDto.options[0]] };

      // Act & Assert
      await expect(questionService.createQuestion(invalidDto)).rejects.toThrow('At least 2 options are required');
    });

    it('should throw error if no correct option specified', async () => {
      // Arrange
      const invalidDto = {
        ...createDto,
        options: [
          { option_text: 'Option 1', is_correct: false, option_order: 1 },
          { option_text: 'Option 2', is_correct: false, option_order: 2 }
        ]
      };

      // Act & Assert
      await expect(questionService.createQuestion(invalidDto)).rejects.toThrow('Exactly one option must be marked as correct');
    });

    it('should throw error if category not found', async () => {
      // Arrange
      const mockClient = {
        query: vi.fn(),
        release: vi.fn()
      };

      const pool = await import('../../database/config');
      vi.mocked(pool.default.connect).mockResolvedValue(mockClient as any);

      mockCategoryRepository.findById.mockResolvedValue(null);

      // Act & Assert
      await expect(questionService.createQuestion(createDto)).rejects.toThrow('Category not found');
      expect(mockClient.query).toHaveBeenCalledWith('ROLLBACK');
    });
  });

  describe('updateQuestion', () => {
    const updateDto: UpdateQuestionDto = {
      question_text: 'Updated question text',
      explanation: 'Updated explanation'
    };

    it('should update question successfully', async () => {
      // Arrange
      mockQuestionRepository.findById.mockResolvedValue(mockQuestion);
      mockQuestionRepository.update.mockResolvedValue({ ...mockQuestion, ...updateDto });

      // Act
      const result = await questionService.updateQuestion('question-123', updateDto);

      // Assert
      expect(mockQuestionRepository.findById).toHaveBeenCalledWith('question-123');
      expect(mockQuestionRepository.update).toHaveBeenCalled();
      expect(result.question_text).toBe(updateDto.question_text);
    });

    it('should throw error if question not found', async () => {
      // Arrange
      mockQuestionRepository.findById.mockResolvedValue(null);

      // Act & Assert
      await expect(questionService.updateQuestion('non-existent', updateDto)).rejects.toThrow('Question not found');
    });
  });

  describe('deleteQuestion', () => {
    it('should delete question successfully', async () => {
      // Arrange
      mockQuestionRepository.findById.mockResolvedValue(mockQuestion);
      mockQuestionRepository.delete.mockResolvedValue(true);

      // Act
      const result = await questionService.deleteQuestion('question-123');

      // Assert
      expect(mockQuestionRepository.findById).toHaveBeenCalledWith('question-123');
      expect(mockQuestionRepository.delete).toHaveBeenCalledWith('question-123');
      expect(result).toBe(true);
    });

    it('should throw error if question not found', async () => {
      // Arrange
      mockQuestionRepository.findById.mockResolvedValue(null);

      // Act & Assert
      await expect(questionService.deleteQuestion('non-existent')).rejects.toThrow('Question not found');
    });
  });

  describe('toggleQuestionStatus', () => {
    it('should toggle question status from active to inactive', async () => {
      // Arrange
      mockQuestionRepository.findById.mockResolvedValue(mockQuestion);
      mockQuestionRepository.update.mockResolvedValue({ ...mockQuestion, is_active: false });

      // Act
      const result = await questionService.toggleQuestionStatus('question-123');

      // Assert
      expect(mockQuestionRepository.update).toHaveBeenCalledWith('question-123', { is_active: false });
      expect(result.is_active).toBe(false);
    });

    it('should throw error if question not found', async () => {
      // Arrange
      mockQuestionRepository.findById.mockResolvedValue(null);

      // Act & Assert
      await expect(questionService.toggleQuestionStatus('non-existent')).rejects.toThrow('Question not found');
    });
  });
});
