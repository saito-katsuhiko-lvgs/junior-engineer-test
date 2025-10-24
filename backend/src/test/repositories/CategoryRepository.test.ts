import { describe, it, expect, beforeEach, vi } from 'vitest';
import { CategoryRepository } from '../../repositories/CategoryRepository';
import { mockPool } from '../setup';
import { Category } from '../../types';

describe('CategoryRepository', () => {
  let categoryRepository: CategoryRepository;

  beforeEach(() => {
    categoryRepository = new CategoryRepository();
    vi.clearAllMocks();
  });

  describe('findActive', () => {
    it('should return only active categories', async () => {
      const mockActiveCategories: Category[] = [
        {
          id: '1',
          name: 'Frontend',
          description: 'Frontend development',
          is_active: true,
          created_at: new Date(),
          updated_at: new Date()
        },
        {
          id: '2',
          name: 'Backend',
          description: 'Backend development',
          is_active: true,
          created_at: new Date(),
          updated_at: new Date()
        }
      ];
      mockPool.query.mockResolvedValue({ rows: mockActiveCategories });

      const result = await categoryRepository.findActive();

      expect(result).toEqual(mockActiveCategories);
      expect(mockPool.query).toHaveBeenCalledWith(
        'SELECT * FROM categories WHERE is_active = true ORDER BY name',
        []
      );
    });

    it('should return empty array when no active categories', async () => {
      mockPool.query.mockResolvedValue({ rows: [] });

      const result = await categoryRepository.findActive();

      expect(result).toEqual([]);
    });

    it('should throw error when database query fails', async () => {
      mockPool.query.mockRejectedValue(new Error('Database error'));

      await expect(categoryRepository.findActive()).rejects.toThrow('Database error');
    });
  });

  describe('findByName', () => {
    it('should return category when found by name', async () => {
      const mockCategory: Category = {
        id: '1',
        name: 'Frontend',
        description: 'Frontend development',
        is_active: true,
        created_at: new Date(),
        updated_at: new Date()
      };
      mockPool.query.mockResolvedValue({ rows: [mockCategory] });

      const result = await categoryRepository.findByName('Frontend');

      expect(result).toEqual(mockCategory);
      expect(mockPool.query).toHaveBeenCalledWith(
        'SELECT * FROM categories WHERE name = $1',
        ['Frontend']
      );
    }); 
   it('should return null when category not found by name', async () => {
      mockPool.query.mockResolvedValue({ rows: [] });

      const result = await categoryRepository.findByName('NonExistent');

      expect(result).toBeNull();
    });

    it('should throw error when database query fails', async () => {
      mockPool.query.mockRejectedValue(new Error('Database error'));

      await expect(categoryRepository.findByName('Frontend')).rejects.toThrow('Database error');
    });
  });

  describe('inherited methods', () => {
    it('should inherit create functionality from BaseRepository', async () => {
      const categoryData = {
        name: 'New Category',
        description: 'New category description',
        is_active: true
      };
      const mockCreatedCategory = {
        id: '456',
        ...categoryData,
        created_at: new Date(),
        updated_at: new Date()
      };
      mockPool.query.mockResolvedValue({ rows: [mockCreatedCategory] });

      const result = await categoryRepository.create(categoryData);

      expect(result).toEqual(mockCreatedCategory);
      expect(mockPool.query).toHaveBeenCalledWith(
        expect.stringContaining('INSERT INTO categories'),
        expect.any(Array)
      );
    });

    it('should inherit update functionality from BaseRepository', async () => {
      const updateData = { is_active: false };
      const mockUpdatedCategory = {
        id: '123',
        name: 'Frontend',
        description: 'Frontend development',
        is_active: false,
        created_at: new Date(),
        updated_at: new Date()
      };
      mockPool.query.mockResolvedValue({ rows: [mockUpdatedCategory] });

      const result = await categoryRepository.update('123', updateData);

      expect(result).toEqual(mockUpdatedCategory);
      expect(mockPool.query).toHaveBeenCalledWith(
        expect.stringContaining('UPDATE categories'),
        [false, expect.any(Date), '123']
      );
    });

    it('should inherit delete functionality from BaseRepository', async () => {
      mockPool.query.mockResolvedValue({ rowCount: 1 });

      const result = await categoryRepository.delete('123');

      expect(result).toBe(true);
      expect(mockPool.query).toHaveBeenCalledWith(
        'DELETE FROM categories WHERE id = $1',
        ['123']
      );
    });
  });
});