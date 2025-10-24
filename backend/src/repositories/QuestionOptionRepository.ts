import { BaseRepository } from './BaseRepository';
import { QuestionOption, QuestionOptionRepository as IQuestionOptionRepository } from '../types';

export class QuestionOptionRepository extends BaseRepository<QuestionOption> implements IQuestionOptionRepository {
  constructor() {
    super('question_options');
  }

  async findByQuestionId(questionId: string): Promise<QuestionOption[]> {
    try {
      const query = `
        SELECT * FROM question_options 
        WHERE question_id = $1 
        ORDER BY option_order ASC
      `;
      const result = await this.executeQuery(query, [questionId]);
      return result;
    } catch (error) {
      console.error('Error finding question options by question ID:', error);
      throw error;
    }
  }

  async findCorrectByQuestionId(questionId: string): Promise<QuestionOption | null> {
    try {
      const query = `
        SELECT * FROM question_options 
        WHERE question_id = $1 AND is_correct = true 
        LIMIT 1
      `;
      const result = await this.executeQuery(query, [questionId]);
      return result[0] || null;
    } catch (error) {
      console.error('Error finding correct option by question ID:', error);
      throw error;
    }
  }
}