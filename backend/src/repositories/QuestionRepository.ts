import { BaseRepository } from './BaseRepository';
import { Question, QuestionRepository as IQuestionRepository } from '../types';

export class QuestionRepository extends BaseRepository<Question> implements IQuestionRepository {
  constructor() {
    super('questions');
  }

  async findByCategory(categoryId: string): Promise<Question[]> {
    try {
      const query = 'SELECT * FROM questions WHERE category_id = $1 ORDER BY created_at DESC';
      const result = await this.executeQuery(query, [categoryId]);
      return result;
    } catch (error) {
      console.error('Error finding questions by category:', error);
      throw error;
    }
  }

  async findActiveByCategoryId(categoryId: string): Promise<Question[]> {
    try {
      const query = `
        SELECT * FROM questions 
        WHERE category_id = $1 AND is_active = true 
        ORDER BY created_at DESC
      `;
      const result = await this.executeQuery(query, [categoryId]);
      return result;
    } catch (error) {
      console.error('Error finding active questions by category:', error);
      throw error;
    }
  }

  async findRandomByCategory(categoryId: string, limit: number): Promise<Question[]> {
    try {
      const query = `
        SELECT * FROM questions 
        WHERE category_id = $1 AND is_active = true 
        ORDER BY RANDOM() 
        LIMIT $2
      `;
      const result = await this.executeQuery(query, [categoryId, limit]);
      return result;
    } catch (error) {
      console.error('Error finding random questions by category:', error);
      throw error;
    }
  }
}