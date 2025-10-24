import { describe, it, expect, beforeEach, vi } from 'vitest';
import { UserRepository } from '../../repositories/UserRepository';
import { mockPool } from '../setup';
import { User } from '../../types';

describe('UserRepository', () => {
  let userRepository: UserRepository;

  beforeEach(() => {
    userRepository = new UserRepository();
    vi.clearAllMocks();
  });

  describe('findByEmail', () => {
    it('should return user when found by email', async () => {
      const mockUser: User = {
        id: '123',
        name: 'Test User',
        email: 'test@example.com',
        password_hash: 'hashed_password',
        role: 'examinee',
        created_at: new Date(),
        updated_at: new Date()
      };
      mockPool.query.mockResolvedValue({ rows: [mockUser] });

      const result = await userRepository.findByEmail('test@example.com');

      expect(result).toEqual(mockUser);
      expect(mockPool.query).toHaveBeenCalledWith(
        'SELECT * FROM users WHERE email = $1',
        ['test@example.com']
      );
    });

    it('should return null when user not found by email', async () => {
      mockPool.query.mockResolvedValue({ rows: [] });

      const result = await userRepository.findByEmail('nonexistent@example.com');

      expect(result).toBeNull();
    });

    it('should throw error when database query fails', async () => {
      mockPool.query.mockRejectedValue(new Error('Database error'));

      await expect(userRepository.findByEmail('test@example.com')).rejects.toThrow('Database error');
    });
  });

  describe('findByRole', () => {
    it('should return users with admin role', async () => {
      const mockAdmins: User[] = [
        {
          id: '1',
          name: 'Admin 1',
          email: 'admin1@example.com',
          password_hash: 'hashed_password',
          role: 'admin',
          created_at: new Date(),
          updated_at: new Date()
        },
        {
          id: '2',
          name: 'Admin 2',
          email: 'admin2@example.com',
          password_hash: 'hashed_password',
          role: 'admin',
          created_at: new Date(),
          updated_at: new Date()
        }
      ];
      mockPool.query.mockResolvedValue({ rows: mockAdmins });

      const result = await userRepository.findByRole('admin');

      expect(result).toEqual(mockAdmins);
      expect(mockPool.query).toHaveBeenCalledWith(
        'SELECT * FROM users WHERE role = $1 ORDER BY created_at DESC',
        ['admin']
      );
    });  
  it('should return users with examinee role', async () => {
      const mockExaminees: User[] = [
        {
          id: '3',
          name: 'Examinee 1',
          email: 'examinee1@example.com',
          password_hash: 'hashed_password',
          role: 'examinee',
          created_at: new Date(),
          updated_at: new Date()
        }
      ];
      mockPool.query.mockResolvedValue({ rows: mockExaminees });

      const result = await userRepository.findByRole('examinee');

      expect(result).toEqual(mockExaminees);
      expect(mockPool.query).toHaveBeenCalledWith(
        'SELECT * FROM users WHERE role = $1 ORDER BY created_at DESC',
        ['examinee']
      );
    });

    it('should return empty array when no users found with role', async () => {
      mockPool.query.mockResolvedValue({ rows: [] });

      const result = await userRepository.findByRole('admin');

      expect(result).toEqual([]);
    });

    it('should throw error when database query fails', async () => {
      mockPool.query.mockRejectedValue(new Error('Database error'));

      await expect(userRepository.findByRole('admin')).rejects.toThrow('Database error');
    });
  });

  describe('inherited methods', () => {
    it('should inherit create functionality from BaseRepository', async () => {
      const userData = {
        name: 'New User',
        email: 'new@example.com',
        role: 'examinee' as const
      };
      const mockCreatedUser = {
        id: '456',
        ...userData,
        password_hash: 'hashed_password',
        created_at: new Date(),
        updated_at: new Date()
      };
      mockPool.query.mockResolvedValue({ rows: [mockCreatedUser] });

      const result = await userRepository.create(userData);

      expect(result).toEqual(mockCreatedUser);
      expect(mockPool.query).toHaveBeenCalledWith(
        expect.stringContaining('INSERT INTO users'),
        expect.any(Array)
      );
    });

    it('should inherit findById functionality from BaseRepository', async () => {
      const mockUser: User = {
        id: '123',
        name: 'Test User',
        email: 'test@example.com',
        password_hash: 'hashed_password',
        role: 'examinee',
        created_at: new Date(),
        updated_at: new Date()
      };
      mockPool.query.mockResolvedValue({ rows: [mockUser] });

      const result = await userRepository.findById('123');

      expect(result).toEqual(mockUser);
      expect(mockPool.query).toHaveBeenCalledWith(
        'SELECT * FROM users WHERE id = $1',
        ['123']
      );
    });
  });
});