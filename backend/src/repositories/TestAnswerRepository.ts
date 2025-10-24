import { BaseRepository } from './BaseRepository';
import { TestAnswer, TestAnswerRepository as ITestAnswerRepository } from '../types';
import { v4 as uuidv4 } from 'uuid';

export class TestAnswerRepository extends BaseRepository<TestAnswer> implements ITestAnswerRepository {
  constructor() {
    super('test_answers');
  }

  // Override create method to use answered_at instead of created_at
  async create(data: Partial<TestAnswer>): Promise<TestAnswer> {
    try {
      const id = uuidv4();
      const now = new Date();

      const dataWithDefaults = {
        ...data,
        id,
        answered_at: now
      };

      const columns = Object.keys(dataWithDefaults);
      const values = Object.values(dataWithDefaults);
      const placeholders = values.map((_, index) => `$${index + 1}`).join(', ');

      const query = `
        INSERT INTO ${this.tableName} (${columns.join(', ')})
        VALUES (${placeholders})
        RETURNING *
      `;

      const result = await this.pool.query(query, values);
      return result.rows[0];
    } catch (error) {
      console.error(`Error creating ${this.tableName}:`, error);
      throw error;
    }
  }

  async findBySessionId(sessionId: string): Promise<TestAnswer[]> {
    try {
      const query = `
        SELECT * FROM test_answers 
        WHERE test_session_id = $1 
        ORDER BY answered_at ASC
      `;
      const result = await this.executeQuery(query, [sessionId]);
      return result;
    } catch (error) {
      console.error('Error finding test answers by session ID:', error);
      throw error;
    }
  }

  async findByQuestionId(questionId: string): Promise<TestAnswer[]> {
    try {
      const query = `
        SELECT * FROM test_answers 
        WHERE question_id = $1 
        ORDER BY answered_at DESC
      `;
      const result = await this.executeQuery(query, [questionId]);
      return result;
    } catch (error) {
      console.error('Error finding test answers by question ID:', error);
      throw error;
    }
  }

  async findBySessionAndQuestion(sessionId: string, questionId: string): Promise<TestAnswer | null> {
    try {
      const query = `
        SELECT * FROM test_answers 
        WHERE test_session_id = $1 AND question_id = $2 
        LIMIT 1
      `;
      const result = await this.executeQuery(query, [sessionId, questionId]);
      return result[0] || null;
    } catch (error) {
      console.error('Error finding test answer by session and question:', error);
      throw error;
    }
  }
}