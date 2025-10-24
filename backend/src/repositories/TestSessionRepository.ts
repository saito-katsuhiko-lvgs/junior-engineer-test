import { BaseRepository } from './BaseRepository';
import { TestSession, TestSessionRepository as ITestSessionRepository } from '../types';

export class TestSessionRepository extends BaseRepository<TestSession> implements ITestSessionRepository {
  constructor() {
    super('test_sessions');
  }

  async findByUserId(userId: string): Promise<TestSession[]> {
    try {
      const query = `
        SELECT * FROM test_sessions 
        WHERE user_id = $1 
        ORDER BY created_at DESC
      `;
      const result = await this.executeQuery(query, [userId]);
      return result;
    } catch (error) {
      console.error('Error finding test sessions by user ID:', error);
      throw error;
    }
  }

  async findActiveByUserId(userId: string): Promise<TestSession | null> {
    try {
      const query = `
        SELECT * FROM test_sessions 
        WHERE user_id = $1 AND status = 'in_progress' 
        ORDER BY created_at DESC 
        LIMIT 1
      `;
      const result = await this.executeQuery(query, [userId]);
      return result[0] || null;
    } catch (error) {
      console.error('Error finding active test session by user ID:', error);
      throw error;
    }
  }

  async findByStatus(status: TestSession['status']): Promise<TestSession[]> {
    try {
      const query = `
        SELECT * FROM test_sessions 
        WHERE status = $1 
        ORDER BY created_at DESC
      `;
      const result = await this.executeQuery(query, [status]);
      return result;
    } catch (error) {
      console.error('Error finding test sessions by status:', error);
      throw error;
    }
  }
}