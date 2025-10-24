import { BaseRepository } from './BaseRepository';
import { User, UserRepository as IUserRepository } from '../types';

export class UserRepository extends BaseRepository<User> implements IUserRepository {
  constructor() {
    super('users');
  }

  async findByEmail(email: string): Promise<User | null> {
    try {
      const query = 'SELECT * FROM users WHERE email = $1';
      const result = await this.executeQuery(query, [email]);
      return result[0] || null;
    } catch (error) {
      console.error('Error finding user by email:', error);
      throw error;
    }
  }

  async findByRole(role: 'admin' | 'examinee'): Promise<User[]> {
    try {
      const query = 'SELECT * FROM users WHERE role = $1 ORDER BY created_at DESC';
      const result = await this.executeQuery(query, [role]);
      return result;
    } catch (error) {
      console.error('Error finding users by role:', error);
      throw error;
    }
  }
}