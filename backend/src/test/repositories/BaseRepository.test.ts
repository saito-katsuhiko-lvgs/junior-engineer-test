import { describe, it, expect, beforeEach, vi } from 'vitest';
import { BaseRepository } from '../../repositories/BaseRepository';
import { mockPool } from '../setup';

// Test implementation of BaseRepository
class TestRepository extends BaseRepository<any> {
  constructor() {
    super('test_table');
  }
}

describe('BaseRepository', () => {
  let repository: TestRepository;

  beforeEach(() => {
    repository = new TestRepository();
    vi.clearAllMocks();
  });

  describe('findById', () => {
    it('should return entity when found', async () => {
      const mockEntity = { id: '123', name: 'Test' };
      mockPool.query.mockResolvedValue({ rows: [mockEntity] });

      const result = await repository.findById('123');

      expect(result).toEqual(mockEntity);
      expect(mockPool.query).toHaveBeenCalledWith(
        'SELECT * FROM test_table WHERE id = $1',
        ['123']
      );
    });

    it('should return null when not found', async () => {
      mockPool.query.mockResolvedValue({ rows: [] });

      const result = await repository.findById('123');

      expect(result).toBeNull();
    });

    it('should throw error when database query fails', async () => {
      mockPool.query.mockRejectedValue(new Error('Database error'));

      await expect(repository.findById('123')).rejects.toThrow('Database error');
    });
  });

  describe('findAll', () => {
    it('should return all entities', async () => {
      const mockEntities = [
        { id: '1', name: 'Test1' },
        { id: '2', name: 'Test2' }
      ];
      mockPool.query.mockResolvedValue({ rows: mockEntities });

      const result = await repository.findAll();

      expect(result).toEqual(mockEntities);
      expect(mockPool.query).toHaveBeenCalledWith(
        'SELECT * FROM test_table ORDER BY created_at DESC'
      );
    });
  }); 
 describe('create', () => {
    it('should create new entity with generated id and timestamps', async () => {
      const inputData = { name: 'Test Entity' };
      const mockCreatedEntity = {
        id: expect.any(String),
        name: 'Test Entity',
        created_at: expect.any(Date),
        updated_at: expect.any(Date)
      };
      mockPool.query.mockResolvedValue({ rows: [mockCreatedEntity] });

      const result = await repository.create(inputData);

      expect(result).toEqual(mockCreatedEntity);
      expect(mockPool.query).toHaveBeenCalledWith(
        expect.stringContaining('INSERT INTO test_table'),
        expect.arrayContaining([expect.any(String), 'Test Entity', expect.any(Date), expect.any(Date)])
      );
    });

    it('should throw error when create fails', async () => {
      mockPool.query.mockRejectedValue(new Error('Create failed'));

      await expect(repository.create({ name: 'Test' })).rejects.toThrow('Create failed');
    });
  });

  describe('update', () => {
    it('should update entity and return updated data', async () => {
      const updateData = { name: 'Updated Name' };
      const mockUpdatedEntity = {
        id: '123',
        name: 'Updated Name',
        updated_at: expect.any(Date)
      };
      mockPool.query.mockResolvedValue({ rows: [mockUpdatedEntity] });

      const result = await repository.update('123', updateData);

      expect(result).toEqual(mockUpdatedEntity);
      expect(mockPool.query).toHaveBeenCalledWith(
        expect.stringContaining('UPDATE test_table'),
        ['Updated Name', expect.any(Date), '123']
      );
    });

    it('should return null when entity not found', async () => {
      mockPool.query.mockResolvedValue({ rows: [] });

      const result = await repository.update('123', { name: 'Updated' });

      expect(result).toBeNull();
    });
  });

  describe('delete', () => {
    it('should delete entity and return true', async () => {
      mockPool.query.mockResolvedValue({ rowCount: 1 });

      const result = await repository.delete('123');

      expect(result).toBe(true);
      expect(mockPool.query).toHaveBeenCalledWith(
        'DELETE FROM test_table WHERE id = $1',
        ['123']
      );
    });

    it('should return false when entity not found', async () => {
      mockPool.query.mockResolvedValue({ rowCount: 0 });

      const result = await repository.delete('123');

      expect(result).toBe(false);
    });
  });
});