import pool from '../database/config';
import { QuestionRepository } from '../repositories/QuestionRepository';
import { QuestionOptionRepository } from '../repositories/QuestionOptionRepository';
import { CategoryRepository } from '../repositories/CategoryRepository';
import {
  Question,
  QuestionOption,
  CreateQuestionDto,
  UpdateQuestionDto,
  CreateQuestionOptionDto
} from '../types';

export class QuestionService {
  private questionRepository: QuestionRepository;
  private optionRepository: QuestionOptionRepository;
  private categoryRepository: CategoryRepository;

  constructor() {
    this.questionRepository = new QuestionRepository();
    this.optionRepository = new QuestionOptionRepository();
    this.categoryRepository = new CategoryRepository();
  }

  async getAllQuestions(): Promise<Question[]> {
    try {
      return await this.questionRepository.findAll();
    } catch (error) {
      console.error('Error getting all questions:', error);
      throw new Error('Failed to retrieve questions');
    }
  }

  async getQuestionById(id: string): Promise<Question | null> {
    try {
      return await this.questionRepository.findById(id);
    } catch (error) {
      console.error('Error getting question by id:', error);
      throw new Error('Failed to retrieve question');
    }
  }

  async getQuestionsByCategory(categoryId: string): Promise<Question[]> {
    try {
      return await this.questionRepository.findByCategory(categoryId);
    } catch (error) {
      console.error('Error getting questions by category:', error);
      throw new Error('Failed to retrieve questions by category');
    }
  }

  async getQuestionWithOptions(id: string): Promise<{ question: Question; options: QuestionOption[] } | null> {
    try {
      const question = await this.questionRepository.findById(id);
      if (!question) {
        return null;
      }

      const options = await this.optionRepository.findByQuestionId(id);

      return {
        question,
        options,
      };
    } catch (error) {
      console.error('Error getting question with options:', error);
      throw new Error('Failed to retrieve question with options');
    }
  }

  async createQuestion(data: CreateQuestionDto): Promise<{ question: Question; options: QuestionOption[] }> {
    const client = await pool.connect();

    try {
      await client.query('BEGIN');

      // Validate required fields
      if (!data.category_id || data.category_id.trim() === '') {
        throw new Error('Category ID is required');
      }

      if (!data.question_text || data.question_text.trim() === '') {
        throw new Error('Question text is required');
      }

      if (!data.options || data.options.length < 2) {
        throw new Error('At least 2 options are required');
      }

      // Validate that exactly one option is marked as correct
      const correctOptionsCount = data.options.filter(opt => opt.is_correct).length;
      if (correctOptionsCount !== 1) {
        throw new Error('Exactly one option must be marked as correct');
      }

      // Check if category exists
      const category = await this.categoryRepository.findById(data.category_id);
      if (!category) {
        throw new Error('Category not found');
      }

      // Create the question
      const questionData: Partial<Question> = {
        category_id: data.category_id,
        question_text: data.question_text.trim(),
        explanation: data.explanation?.trim(),
        is_active: true,
      };

      const question = await this.questionRepository.create(questionData);

      // Create options
      const options: QuestionOption[] = [];
      for (const optionData of data.options) {
        if (!optionData.option_text || optionData.option_text.trim() === '') {
          throw new Error('Option text is required for all options');
        }

        const option = await this.optionRepository.create({
          question_id: question.id,
          option_text: optionData.option_text.trim(),
          is_correct: optionData.is_correct,
          option_order: optionData.option_order,
        });

        options.push(option);
      }

      await client.query('COMMIT');

      return {
        question,
        options,
      };
    } catch (error) {
      await client.query('ROLLBACK');
      console.error('Error creating question:', error);
      throw error;
    } finally {
      client.release();
    }
  }

  async updateQuestion(id: string, data: UpdateQuestionDto): Promise<Question> {
    try {
      // Check if question exists
      const existingQuestion = await this.questionRepository.findById(id);
      if (!existingQuestion) {
        throw new Error('Question not found');
      }

      // If category is being updated, verify it exists
      if (data.category_id) {
        const category = await this.categoryRepository.findById(data.category_id);
        if (!category) {
          throw new Error('Category not found');
        }
      }

      const updateData: Partial<Question> = {};
      if (data.category_id !== undefined) updateData.category_id = data.category_id;
      if (data.question_text !== undefined) updateData.question_text = data.question_text.trim();
      if (data.explanation !== undefined) updateData.explanation = data.explanation?.trim();
      if (data.is_active !== undefined) updateData.is_active = data.is_active;

      const updatedQuestion = await this.questionRepository.update(id, updateData);
      if (!updatedQuestion) {
        throw new Error('Failed to update question');
      }

      return updatedQuestion;
    } catch (error) {
      console.error('Error updating question:', error);
      throw error;
    }
  }

  async updateQuestionOptions(
    questionId: string,
    options: CreateQuestionOptionDto[]
  ): Promise<QuestionOption[]> {
    const client = await pool.connect();

    try {
      await client.query('BEGIN');

      // Verify question exists
      const question = await this.questionRepository.findById(questionId);
      if (!question) {
        throw new Error('Question not found');
      }

      // Validate options
      if (!options || options.length < 2) {
        throw new Error('At least 2 options are required');
      }

      const correctOptionsCount = options.filter(opt => opt.is_correct).length;
      if (correctOptionsCount !== 1) {
        throw new Error('Exactly one option must be marked as correct');
      }

      // Delete existing options
      const existingOptions = await this.optionRepository.findByQuestionId(questionId);
      for (const option of existingOptions) {
        await this.optionRepository.delete(option.id);
      }

      // Create new options
      const newOptions: QuestionOption[] = [];
      for (const optionData of options) {
        if (!optionData.option_text || optionData.option_text.trim() === '') {
          throw new Error('Option text is required for all options');
        }

        const option = await this.optionRepository.create({
          question_id: questionId,
          option_text: optionData.option_text.trim(),
          is_correct: optionData.is_correct,
          option_order: optionData.option_order,
        });

        newOptions.push(option);
      }

      await client.query('COMMIT');

      return newOptions;
    } catch (error) {
      await client.query('ROLLBACK');
      console.error('Error updating question options:', error);
      throw error;
    } finally {
      client.release();
    }
  }

  async deleteQuestion(id: string): Promise<boolean> {
    try {
      // Check if question exists
      const question = await this.questionRepository.findById(id);
      if (!question) {
        throw new Error('Question not found');
      }

      // Options will be deleted automatically due to CASCADE constraint
      return await this.questionRepository.delete(id);
    } catch (error) {
      console.error('Error deleting question:', error);
      throw error;
    }
  }

  async toggleQuestionStatus(id: string): Promise<Question> {
    try {
      const question = await this.questionRepository.findById(id);
      if (!question) {
        throw new Error('Question not found');
      }

      const updatedQuestion = await this.questionRepository.update(id, {
        is_active: !question.is_active,
      });

      if (!updatedQuestion) {
        throw new Error('Failed to toggle question status');
      }

      return updatedQuestion;
    } catch (error) {
      console.error('Error toggling question status:', error);
      throw error;
    }
  }
}
