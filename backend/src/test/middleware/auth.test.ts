import { describe, it, expect, vi, beforeEach } from 'vitest';
import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import authMiddleware, { 
  AuthenticatedRequest, 
  requireRole, 
  requireAdmin, 
  requireExaminee,
  requireAdminOrSelf,
  hasPermission,
  isResourceOwner,
  canAccessResource
} from '../../middleware/auth';

// Mock jwt
vi.mock('jsonwebtoken');

describe('Auth Middleware', () => {
  let mockRequest: Partial<AuthenticatedRequest>;
  let mockResponse: Partial<Response>;
  let mockNext: NextFunction;

  beforeEach(() => {
    vi.clearAllMocks();
    
    mockRequest = {
      headers: {},
      params: {},
      body: {},
      query: {}
    };
    
    mockResponse = {
      status: vi.fn().mockReturnThis(),
      json: vi.fn().mockReturnThis()
    };
    
    mockNext = vi.fn();
    
    // Setup environment variable
    process.env.JWT_SECRET = 'test-secret';
  });

  describe('authMiddleware', () => {
    it('should authenticate valid token', () => {
      // Arrange
      const mockPayload = {
        id: 'user-123',
        email: 'test@example.com',
        role: 'examinee'
      };
      
      mockRequest.headers = {
        authorization: 'Bearer valid-token'
      };
      
      vi.mocked(jwt.verify).mockReturnValue(mockPayload);

      // Act
      authMiddleware(mockRequest as AuthenticatedRequest, mockResponse as Response, mockNext);

      // Assert
      expect(jwt.verify).toHaveBeenCalledWith('valid-token', 'test-secret');
      expect(mockRequest.user).toEqual(mockPayload);
      expect(mockNext).toHaveBeenCalled();
      expect(mockResponse.status).not.toHaveBeenCalled();
    });

    it('should reject request without authorization header', () => {
      // Act
      authMiddleware(mockRequest as AuthenticatedRequest, mockResponse as Response, mockNext);

      // Assert
      expect(mockResponse.status).toHaveBeenCalledWith(401);
      expect(mockResponse.json).toHaveBeenCalledWith({
        error: 'Unauthorized',
        message: 'No token provided'
      });
      expect(mockNext).not.toHaveBeenCalled();
    });

    it('should reject request with invalid authorization format', () => {
      // Arrange
      mockRequest.headers = {
        authorization: 'InvalidFormat token'
      };

      // Act
      authMiddleware(mockRequest as AuthenticatedRequest, mockResponse as Response, mockNext);

      // Assert
      expect(mockResponse.status).toHaveBeenCalledWith(401);
      expect(mockResponse.json).toHaveBeenCalledWith({
        error: 'Unauthorized',
        message: 'No token provided'
      });
      expect(mockNext).not.toHaveBeenCalled();
    });

    it('should handle JWT verification error', () => {
      // Arrange
      mockRequest.headers = {
        authorization: 'Bearer invalid-token'
      };
      
      vi.mocked(jwt.verify).mockImplementation(() => {
        throw new jwt.JsonWebTokenError('Invalid token');
      });

      // Act
      authMiddleware(mockRequest as AuthenticatedRequest, mockResponse as Response, mockNext);

      // Assert
      expect(mockResponse.status).toHaveBeenCalledWith(401);
      expect(mockResponse.json).toHaveBeenCalledWith({
        error: 'Unauthorized',
        message: 'Invalid token'
      });
      expect(mockNext).not.toHaveBeenCalled();
    });

    it('should handle JWT expired error', () => {
      // Arrange
      mockRequest.headers = {
        authorization: 'Bearer expired-token'
      };
      
      vi.mocked(jwt.verify).mockImplementation(() => {
        throw new jwt.TokenExpiredError('Token expired', new Date());
      });

      // Act
      authMiddleware(mockRequest as AuthenticatedRequest, mockResponse as Response, mockNext);

      // Assert
      expect(mockResponse.status).toHaveBeenCalledWith(401);
      expect(mockResponse.json).toHaveBeenCalledWith({
        error: 'Unauthorized',
        message: 'Token expired'
      });
      expect(mockNext).not.toHaveBeenCalled();
    });

    it('should handle JWT_SECRET not configured', () => {
      // Arrange
      delete process.env.JWT_SECRET;
      mockRequest.headers = {
        authorization: 'Bearer valid-token'
      };

      // Act
      authMiddleware(mockRequest as AuthenticatedRequest, mockResponse as Response, mockNext);

      // Assert
      expect(mockResponse.status).toHaveBeenCalledWith(500);
      expect(mockResponse.json).toHaveBeenCalledWith({
        error: 'Internal Server Error',
        message: 'Authentication error'
      });
      expect(mockNext).not.toHaveBeenCalled();
    });
  });

  describe('requireRole', () => {
    it('should allow access for user with required role', () => {
      // Arrange
      mockRequest.user = {
        id: 'user-123',
        email: 'admin@example.com',
        role: 'admin'
      };
      
      const middleware = requireRole(['admin']);

      // Act
      middleware(mockRequest as AuthenticatedRequest, mockResponse as Response, mockNext);

      // Assert
      expect(mockNext).toHaveBeenCalled();
      expect(mockResponse.status).not.toHaveBeenCalled();
    });

    it('should deny access for user without required role', () => {
      // Arrange
      mockRequest.user = {
        id: 'user-123',
        email: 'user@example.com',
        role: 'examinee'
      };
      
      const middleware = requireRole(['admin']);

      // Act
      middleware(mockRequest as AuthenticatedRequest, mockResponse as Response, mockNext);

      // Assert
      expect(mockResponse.status).toHaveBeenCalledWith(403);
      expect(mockResponse.json).toHaveBeenCalledWith({
        error: 'Forbidden',
        message: 'Insufficient permissions'
      });
      expect(mockNext).not.toHaveBeenCalled();
    });

    it('should deny access for unauthenticated user', () => {
      // Arrange
      const middleware = requireRole(['admin']);

      // Act
      middleware(mockRequest as AuthenticatedRequest, mockResponse as Response, mockNext);

      // Assert
      expect(mockResponse.status).toHaveBeenCalledWith(401);
      expect(mockResponse.json).toHaveBeenCalledWith({
        error: 'Unauthorized',
        message: 'Authentication required'
      });
      expect(mockNext).not.toHaveBeenCalled();
    });

    it('should allow access for user with any of multiple required roles', () => {
      // Arrange
      mockRequest.user = {
        id: 'user-123',
        email: 'user@example.com',
        role: 'examinee'
      };
      
      const middleware = requireRole(['admin', 'examinee']);

      // Act
      middleware(mockRequest as AuthenticatedRequest, mockResponse as Response, mockNext);

      // Assert
      expect(mockNext).toHaveBeenCalled();
      expect(mockResponse.status).not.toHaveBeenCalled();
    });
  });

  describe('requireAdmin', () => {
    it('should allow access for admin user', () => {
      // Arrange
      mockRequest.user = {
        id: 'admin-123',
        email: 'admin@example.com',
        role: 'admin'
      };

      // Act
      requireAdmin(mockRequest as AuthenticatedRequest, mockResponse as Response, mockNext);

      // Assert
      expect(mockNext).toHaveBeenCalled();
      expect(mockResponse.status).not.toHaveBeenCalled();
    });

    it('should deny access for non-admin user', () => {
      // Arrange
      mockRequest.user = {
        id: 'user-123',
        email: 'user@example.com',
        role: 'examinee'
      };

      // Act
      requireAdmin(mockRequest as AuthenticatedRequest, mockResponse as Response, mockNext);

      // Assert
      expect(mockResponse.status).toHaveBeenCalledWith(403);
      expect(mockResponse.json).toHaveBeenCalledWith({
        error: 'Forbidden',
        message: 'Insufficient permissions'
      });
      expect(mockNext).not.toHaveBeenCalled();
    });
  });

  describe('requireExaminee', () => {
    it('should allow access for examinee user', () => {
      // Arrange
      mockRequest.user = {
        id: 'user-123',
        email: 'user@example.com',
        role: 'examinee'
      };

      // Act
      requireExaminee(mockRequest as AuthenticatedRequest, mockResponse as Response, mockNext);

      // Assert
      expect(mockNext).toHaveBeenCalled();
      expect(mockResponse.status).not.toHaveBeenCalled();
    });

    it('should deny access for non-examinee user', () => {
      // Arrange
      mockRequest.user = {
        id: 'admin-123',
        email: 'admin@example.com',
        role: 'admin'
      };

      // Act
      requireExaminee(mockRequest as AuthenticatedRequest, mockResponse as Response, mockNext);

      // Assert
      expect(mockResponse.status).toHaveBeenCalledWith(403);
      expect(mockResponse.json).toHaveBeenCalledWith({
        error: 'Forbidden',
        message: 'Insufficient permissions'
      });
      expect(mockNext).not.toHaveBeenCalled();
    });
  });

  describe('requireAdminOrSelf', () => {
    it('should allow access for admin user', () => {
      // Arrange
      mockRequest.user = {
        id: 'admin-123',
        email: 'admin@example.com',
        role: 'admin'
      };
      mockRequest.params = { userId: 'other-user-123' };

      // Act
      requireAdminOrSelf(mockRequest as AuthenticatedRequest, mockResponse as Response, mockNext);

      // Assert
      expect(mockNext).toHaveBeenCalled();
      expect(mockResponse.status).not.toHaveBeenCalled();
    });

    it('should allow access for user accessing own resource via params', () => {
      // Arrange
      mockRequest.user = {
        id: 'user-123',
        email: 'user@example.com',
        role: 'examinee'
      };
      mockRequest.params = { userId: 'user-123' };

      // Act
      requireAdminOrSelf(mockRequest as AuthenticatedRequest, mockResponse as Response, mockNext);

      // Assert
      expect(mockNext).toHaveBeenCalled();
      expect(mockResponse.status).not.toHaveBeenCalled();
    });

    it('should allow access for user accessing own resource via body', () => {
      // Arrange
      mockRequest.user = {
        id: 'user-123',
        email: 'user@example.com',
        role: 'examinee'
      };
      mockRequest.body = { userId: 'user-123' };

      // Act
      requireAdminOrSelf(mockRequest as AuthenticatedRequest, mockResponse as Response, mockNext);

      // Assert
      expect(mockNext).toHaveBeenCalled();
      expect(mockResponse.status).not.toHaveBeenCalled();
    });

    it('should deny access for user accessing other user resource', () => {
      // Arrange
      mockRequest.user = {
        id: 'user-123',
        email: 'user@example.com',
        role: 'examinee'
      };
      mockRequest.params = { userId: 'other-user-123' };

      // Act
      requireAdminOrSelf(mockRequest as AuthenticatedRequest, mockResponse as Response, mockNext);

      // Assert
      expect(mockResponse.status).toHaveBeenCalledWith(403);
      expect(mockResponse.json).toHaveBeenCalledWith({
        error: 'Forbidden',
        message: 'You can only access your own resources'
      });
      expect(mockNext).not.toHaveBeenCalled();
    });

    it('should deny access for unauthenticated user', () => {
      // Act
      requireAdminOrSelf(mockRequest as AuthenticatedRequest, mockResponse as Response, mockNext);

      // Assert
      expect(mockResponse.status).toHaveBeenCalledWith(401);
      expect(mockResponse.json).toHaveBeenCalledWith({
        error: 'Unauthorized',
        message: 'Authentication required'
      });
      expect(mockNext).not.toHaveBeenCalled();
    });
  });

  describe('utility functions', () => {
    describe('hasPermission', () => {
      it('should return true if user role is in required roles', () => {
        expect(hasPermission('admin', ['admin', 'moderator'])).toBe(true);
        expect(hasPermission('examinee', ['examinee'])).toBe(true);
      });

      it('should return false if user role is not in required roles', () => {
        expect(hasPermission('examinee', ['admin'])).toBe(false);
        expect(hasPermission('admin', ['examinee'])).toBe(false);
      });
    });

    describe('isResourceOwner', () => {
      it('should return true if user ID matches resource user ID', () => {
        expect(isResourceOwner('user-123', 'user-123')).toBe(true);
      });

      it('should return false if user ID does not match resource user ID', () => {
        expect(isResourceOwner('user-123', 'user-456')).toBe(false);
      });
    });

    describe('canAccessResource', () => {
      it('should return true for admin user', () => {
        expect(canAccessResource('admin', 'admin-123', 'user-456')).toBe(true);
      });

      it('should return true for resource owner', () => {
        expect(canAccessResource('examinee', 'user-123', 'user-123')).toBe(true);
      });

      it('should return false for non-admin non-owner', () => {
        expect(canAccessResource('examinee', 'user-123', 'user-456')).toBe(false);
      });

      it('should work with custom admin roles', () => {
        expect(canAccessResource('moderator', 'mod-123', 'user-456', ['admin', 'moderator'])).toBe(true);
        expect(canAccessResource('user', 'user-123', 'user-456', ['admin', 'moderator'])).toBe(false);
      });
    });
  });
});