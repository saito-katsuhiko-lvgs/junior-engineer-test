import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { AuthService } from '../../services/AuthService';
import { UserRepository } from '../../repositories/UserRepository';
import { User, RegisterDto, LoginDto } from '../../types';

// Mock dependencies
vi.mock('../../repositories/UserRepository');
vi.mock('bcryptjs');
vi.mock('jsonwebtoken');

describe('AuthService', () => {
  let authService: AuthService;
  let mockUserRepository: vi.Mocked<UserRepository>;

  const mockUser: User = {
    id: 'user-123',
    name: 'Test User',
    email: 'test@example.com',
    password_hash: 'hashed-password',
    role: 'examinee',
    created_at: new Date(),
    updated_at: new Date()
  };

  beforeEach(() => {
    vi.clearAllMocks();
    
    // Setup environment variable
    process.env.JWT_SECRET = 'test-secret';
    process.env.JWT_EXPIRES_IN = '24h';

    // Create service instance
    authService = new AuthService();
    
    // Get mocked repository instance
    mockUserRepository = vi.mocked(new UserRepository());
    (authService as any).userRepository = mockUserRepository;
  });

  afterEach(() => {
    delete process.env.JWT_SECRET;
    delete process.env.JWT_EXPIRES_IN;
  });

  describe('register', () => {
    const registerData: RegisterDto = {
      name: 'New User',
      email: 'new@example.com',
      password: 'password123',
      role: 'examinee'
    };

    it('should register a new user successfully', async () => {
      // Arrange
      mockUserRepository.findByEmail.mockResolvedValue(null);
      vi.mocked(bcrypt.hash).mockResolvedValue('hashed-password');
      mockUserRepository.create.mockResolvedValue(mockUser);
      vi.mocked(jwt.sign).mockReturnValue('jwt-token');

      // Act
      const result = await authService.register(registerData);

      // Assert
      expect(mockUserRepository.findByEmail).toHaveBeenCalledWith(registerData.email);
      expect(bcrypt.hash).toHaveBeenCalledWith(registerData.password, 12);
      expect(mockUserRepository.create).toHaveBeenCalledWith({
        name: registerData.name,
        email: registerData.email,
        password_hash: 'hashed-password',
        role: 'examinee'
      });
      expect(jwt.sign).toHaveBeenCalledWith(
        {
          id: mockUser.id,
          email: mockUser.email,
          role: mockUser.role
        },
        'test-secret',
        { expiresIn: '24h' }
      );
      expect(result).toEqual({
        user: {
          id: mockUser.id,
          name: mockUser.name,
          email: mockUser.email,
          role: mockUser.role
        },
        token: 'jwt-token'
      });
    });

    it('should throw error if user already exists', async () => {
      // Arrange
      mockUserRepository.findByEmail.mockResolvedValue(mockUser);

      // Act & Assert
      await expect(authService.register(registerData)).rejects.toThrow('User with this email already exists');
      expect(mockUserRepository.create).not.toHaveBeenCalled();
    });

    it('should use default role if not provided', async () => {
      // Arrange
      const registerDataWithoutRole = { ...registerData };
      delete registerDataWithoutRole.role;
      
      mockUserRepository.findByEmail.mockResolvedValue(null);
      vi.mocked(bcrypt.hash).mockResolvedValue('hashed-password');
      mockUserRepository.create.mockResolvedValue(mockUser);
      vi.mocked(jwt.sign).mockReturnValue('jwt-token');

      // Act
      await authService.register(registerDataWithoutRole);

      // Assert
      expect(mockUserRepository.create).toHaveBeenCalledWith({
        name: registerData.name,
        email: registerData.email,
        password_hash: 'hashed-password',
        role: 'examinee'
      });
    });
  });

  describe('login', () => {
    const loginData: LoginDto = {
      email: 'test@example.com',
      password: 'password123'
    };

    it('should login user successfully', async () => {
      // Arrange
      mockUserRepository.findByEmail.mockResolvedValue(mockUser);
      vi.mocked(bcrypt.compare).mockResolvedValue(true);
      vi.mocked(jwt.sign).mockReturnValue('jwt-token');

      // Act
      const result = await authService.login(loginData);

      // Assert
      expect(mockUserRepository.findByEmail).toHaveBeenCalledWith(loginData.email);
      expect(bcrypt.compare).toHaveBeenCalledWith(loginData.password, mockUser.password_hash);
      expect(jwt.sign).toHaveBeenCalledWith(
        {
          id: mockUser.id,
          email: mockUser.email,
          role: mockUser.role
        },
        'test-secret',
        { expiresIn: '24h' }
      );
      expect(result).toEqual({
        user: {
          id: mockUser.id,
          name: mockUser.name,
          email: mockUser.email,
          role: mockUser.role
        },
        token: 'jwt-token'
      });
    });

    it('should throw error if user not found', async () => {
      // Arrange
      mockUserRepository.findByEmail.mockResolvedValue(null);

      // Act & Assert
      await expect(authService.login(loginData)).rejects.toThrow('Invalid email or password');
      expect(bcrypt.compare).not.toHaveBeenCalled();
    });

    it('should throw error if password is invalid', async () => {
      // Arrange
      mockUserRepository.findByEmail.mockResolvedValue(mockUser);
      vi.mocked(bcrypt.compare).mockResolvedValue(false);

      // Act & Assert
      await expect(authService.login(loginData)).rejects.toThrow('Invalid email or password');
      expect(jwt.sign).not.toHaveBeenCalled();
    });
  });

  describe('verifyToken', () => {
    const token = 'valid-jwt-token';
    const decodedPayload = {
      id: mockUser.id,
      email: mockUser.email,
      role: mockUser.role
    };

    it('should verify token and return user', async () => {
      // Arrange
      vi.mocked(jwt.verify).mockReturnValue(decodedPayload);
      mockUserRepository.findById.mockResolvedValue(mockUser);

      // Act
      const result = await authService.verifyToken(token);

      // Assert
      expect(jwt.verify).toHaveBeenCalledWith(token, 'test-secret');
      expect(mockUserRepository.findById).toHaveBeenCalledWith(decodedPayload.id);
      expect(result).toEqual(mockUser);
    });

    it('should throw error if JWT_SECRET not configured', async () => {
      // Arrange
      delete process.env.JWT_SECRET;

      // Act & Assert
      await expect(authService.verifyToken(token)).rejects.toThrow('JWT_SECRET not configured');
    });

    it('should throw error if user not found', async () => {
      // Arrange
      vi.mocked(jwt.verify).mockReturnValue(decodedPayload);
      mockUserRepository.findById.mockResolvedValue(null);

      // Act & Assert
      await expect(authService.verifyToken(token)).rejects.toThrow('User not found');
    });

    it('should throw error if token is invalid', async () => {
      // Arrange
      vi.mocked(jwt.verify).mockImplementation(() => {
        throw new Error('Invalid token');
      });

      // Act & Assert
      await expect(authService.verifyToken(token)).rejects.toThrow('Invalid token');
    });
  });

  describe('generateToken', () => {
    it('should generate JWT token with correct payload', () => {
      // Arrange
      vi.mocked(jwt.sign).mockReturnValue('generated-token');

      // Act
      const result = (authService as any).generateToken(mockUser);

      // Assert
      expect(jwt.sign).toHaveBeenCalledWith(
        {
          id: mockUser.id,
          email: mockUser.email,
          role: mockUser.role
        },
        'test-secret',
        { expiresIn: '24h' }
      );
      expect(result).toBe('generated-token');
    });

    it('should throw error if JWT_SECRET not configured', () => {
      // Arrange
      delete process.env.JWT_SECRET;

      // Act & Assert
      expect(() => (authService as any).generateToken(mockUser)).toThrow('JWT_SECRET not configured');
    });
  });

  describe('changePassword', () => {
    const userId = 'user-123';
    const currentPassword = 'oldpassword';
    const newPassword = 'newpassword';

    it('should change password successfully', async () => {
      // Arrange
      mockUserRepository.findById.mockResolvedValue(mockUser);
      vi.mocked(bcrypt.compare).mockResolvedValue(true);
      vi.mocked(bcrypt.hash).mockResolvedValue('new-hashed-password');
      mockUserRepository.update.mockResolvedValue(mockUser);

      // Act
      await authService.changePassword(userId, currentPassword, newPassword);

      // Assert
      expect(mockUserRepository.findById).toHaveBeenCalledWith(userId);
      expect(bcrypt.compare).toHaveBeenCalledWith(currentPassword, mockUser.password_hash);
      expect(bcrypt.hash).toHaveBeenCalledWith(newPassword, 12);
      expect(mockUserRepository.update).toHaveBeenCalledWith(userId, {
        password_hash: 'new-hashed-password'
      });
    });

    it('should throw error if user not found', async () => {
      // Arrange
      mockUserRepository.findById.mockResolvedValue(null);

      // Act & Assert
      await expect(authService.changePassword(userId, currentPassword, newPassword))
        .rejects.toThrow('User not found');
    });

    it('should throw error if current password is incorrect', async () => {
      // Arrange
      mockUserRepository.findById.mockResolvedValue(mockUser);
      vi.mocked(bcrypt.compare).mockResolvedValue(false);

      // Act & Assert
      await expect(authService.changePassword(userId, currentPassword, newPassword))
        .rejects.toThrow('Current password is incorrect');
      expect(mockUserRepository.update).not.toHaveBeenCalled();
    });
  });
});