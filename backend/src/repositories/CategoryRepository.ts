import { BaseRepository } from './BaseRepository';
import { Category, CategoryRepository as ICategoryRepository } from '../types';

export class CategoryRepository extends BaseRepository<Category> implements ICategoryRepository {
  constructor() {
    super('categories');
  }

  async findActive(): Promise<Category[]> {
    try {
      const query = 'SELECT * FROM categories WHERE is_active = true ORDER BY name';
      const result = await this.executeQuery(query);
      return result;
    } catch (error) {
      console.error('Error finding active categories:', error);
      throw error;
    }
  }

  async findByName(name: string): Promise<Category | null> {
    try {
      const query = 'SELECT * FROM categories WHERE name = $1';
      const result = await this.executeQuery(query, [name]);
      return result[0] || null;
    } catch (error) {
      console.error('Error finding category by name:', error);
      throw error;
    }
  }
}