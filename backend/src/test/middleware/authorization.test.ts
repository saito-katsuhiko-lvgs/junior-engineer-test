import { describe, it, expect, vi, beforeEach } from 'vitest';
import { Request, Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../../middleware/auth';
import {
  requirePermission,
  requireQuestionManagement,
  requireQuestionRead,
  requireQuestionUpdate,
  requireQuestionDelete,
  requireCategoryManagement,
  requireCategoryRead,
  requireCategoryUpdate,
  requireCategoryDelete,
  requireUserManagement,
  requireUserRead,
  requireUserUpdate,
  requireUserDelete,
  requireTestSessionCreate,
  requireResultsRead,
  requireResultsAnalyze,
  requireResourceOwnership,
  requireTestSessionAccess,
  requireResultsAccess,
  requireQuestionAccess,
  requireProfileAccess,
  attachPermissions
} from '../../middleware/authorization';
import { AuthorizationService } from '../../services/AuthorizationService';

// Mock AuthorizationService
vi.mock('../../services/AuthorizationService');

describe('Authorization Middleware', () => {
  let mockRequest: Partial<AuthenticatedRequest>;
  let mockResponse: Partial<Response>;
  let mockNext: NextFunction;

  beforeEach(() => {
    vi.clearAllMocks();
    
    mockRequest = {
      params: {},
      body: {},
      query: {}
    };
    
    mockResponse = {
      status: vi.fn().mockReturnThis(),
      json: vi.fn().mockReturnThis()
    };
    
    mockNext = vi.fn();
  });

  describe('requirePermission', () => {
    it('should allow access when user has permission', () => {
      // Arrange
      mockRequest.user = {
        id: 'admin-123',
        email: 'admin@example.com',
        role: 'admin'
      };
      
      vi.mocked(AuthorizationService.hasPermission).mockReturnValue(true);
      const middleware = requirePermission('questions', 'create');

      // Act
      middleware(mockRequest as AuthenticatedRequest, mockResponse as Response, mockNext);

      // Assert
      expect(AuthorizationService.hasPermission).toHaveBeenCalledWith('admin', 'questions', 'create');
      expect(mockNext).toHaveBeenCalled();
      expect(mockResponse.status).not.toHaveBeenCalled();
    });

    it('should deny access when user lacks permission', () => {
      // Arrange
      mockRequest.user = {
        id: 'user-123',
        email: 'user@example.com',
        role: 'examinee'
      };
      
      vi.mocked(AuthorizationService.hasPermission).mockReturnValue(false);
      const middleware = requirePermission('questions', 'create');

      // Act
      middleware(mockRequest as AuthenticatedRequest, mockResponse as Response, mockNext);

      // Assert
      expect(AuthorizationService.hasPermission).toHaveBeenCalledWith('examinee', 'questions', 'create');
      expect(mockResponse.status).toHaveBeenCalledWith(403);
      expect(mockResponse.json).toHaveBeenCalledWith({
        error: 'Forbidden',
        message: 'Insufficient permissions for create on questions'
      });
      expect(mockNext).not.toHaveBeenCalled();
    });

    it('should deny access for unauthenticated user', () => {
      // Arrange
      const middleware = requirePermission('questions', 'create');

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
  });

  describe('specific permission middlewares', () => {
    beforeEach(() => {
      mockRequest.user = {
        id: 'admin-123',
        email: 'admin@example.com',
        role: 'admin'
      };
    });

    it('should call AuthorizationService with correct parameters for question management', () => {
      vi.mocked(AuthorizationService.hasPermission).mockReturnValue(true);
      
      requireQuestionManagement(mockRequest as AuthenticatedRequest, mockResponse as Response, mockNext);
      expect(AuthorizationService.hasPermission).toHaveBeenCalledWith('admin', 'questions', 'create');
      
      requireQuestionRead(mockRequest as AuthenticatedRequest, mockResponse as Response, mockNext);
      expect(AuthorizationService.hasPermission).toHaveBeenCalledWith('admin', 'questions', 'read');
      
      requireQuestionUpdate(mockRequest as AuthenticatedRequest, mockResponse as Response, mockNext);
      expect(AuthorizationService.hasPermission).toHaveBeenCalledWith('admin', 'questions', 'update');
      
      requireQuestionDelete(mockRequest as AuthenticatedRequest, mockResponse as Response, mockNext);
      expect(AuthorizationService.hasPermission).toHaveBeenCalledWith('admin', 'questions', 'delete');
    });

    it('should call AuthorizationService with correct parameters for category management', () => {
      vi.mocked(AuthorizationService.hasPermission).mockReturnValue(true);
      
      requireCategoryManagement(mockRequest as AuthenticatedRequest, mockResponse as Response, mockNext);
      expect(AuthorizationService.hasPermission).toHaveBeenCalledWith('admin', 'categories', 'create');
      
      requireCategoryRead(mockRequest as AuthenticatedRequest, mockResponse as Response, mockNext);
      expect(AuthorizationService.hasPermission).toHaveBeenCalledWith('admin', 'categories', 'read');
      
      requireCategoryUpdate(mockRequest as AuthenticatedRequest, mockResponse as Response, mockNext);
      expect(AuthorizationService.hasPermission).toHaveBeenCalledWith('admin', 'categories', 'update');
      
      requireCategoryDelete(mockRequest as AuthenticatedRequest, mockResponse as Response, mockNext);
      expect(AuthorizationService.hasPermission).toHaveBeenCalledWith('admin', 'categories', 'delete');
    });

    it('should call AuthorizationService with correct parameters for user management', () => {
      vi.mocked(AuthorizationService.hasPermission).mockReturnValue(true);
      
      requireUserManagement(mockRequest as AuthenticatedRequest, mockResponse as Response, mockNext);
      expect(AuthorizationService.hasPermission).toHaveBeenCalledWith('admin', 'users', 'create');
      
      requireUserRead(mockRequest as AuthenticatedRequest, mockResponse as Response, mockNext);
      expect(AuthorizationService.hasPermission).toHaveBeenCalledWith('admin', 'users', 'read');
      
      requireUserUpdate(mockRequest as AuthenticatedRequest, mockResponse as Response, mockNext);
      expect(AuthorizationService.hasPermission).toHaveBeenCalledWith('admin', 'users', 'update');
      
      requireUserDelete(mockRequest as AuthenticatedRequest, mockResponse as Response, mockNext);
      expect(AuthorizationService.hasPermission).toHaveBeenCalledWith('admin', 'users', 'delete');
    });

    it('should call AuthorizationService with correct parameters for test sessions and results', () => {
      vi.mocked(AuthorizationService.hasPermission).mockReturnValue(true);
      
      requireTestSessionCreate(mockRequest as AuthenticatedRequest, mockResponse as Response, mockNext);
      expect(AuthorizationService.hasPermission).toHaveBeenCalledWith('admin', 'test-sessions', 'create');
      
      requireResultsRead(mockRequest as AuthenticatedRequest, mockResponse as Response, mockNext);
      expect(AuthorizationService.hasPermission).toHaveBeenCalledWith('admin', 'results', 'read');
      
      requireResultsAnalyze(mockRequest as AuthenticatedRequest, mockResponse as Response, mockNext);
      expect(AuthorizationService.hasPermission).toHaveBeenCalledWith('admin', 'results', 'analyze');
    });
  });

  describe('requireResourceOwnership', () => {
    it('should allow access for admin user', () => {
      // Arrange
      mockRequest.user = {
        id: 'admin-123',
        email: 'admin@example.com',
        role: 'admin'
      };
      mockRequest.params = { userId: 'other-user-123' };

      // Act
      requireResourceOwnership()(mockRequest as AuthenticatedRequest, mockResponse as Response, mockNext);

      // Assert
      expect(mockNext).toHaveBeenCalled();
      expect(mockResponse.status).not.toHaveBeenCalled();
    });

    it('should allow access for resource owner', () => {
      // Arrange
      mockRequest.user = {
        id: 'user-123',
        email: 'user@example.com',
        role: 'examinee'
      };
      mockRequest.params = { userId: 'user-123' };

      // Act
      requireResourceOwnership()(mockRequest as AuthenticatedRequest, mockResponse as Response, mockNext);

      // Assert
      expect(mockNext).toHaveBeenCalled();
      expect(mockResponse.status).not.toHaveBeenCalled();
    });

    it('should deny access for non-owner non-admin', () => {
      // Arrange
      mockRequest.user = {
        id: 'user-123',
        email: 'user@example.com',
        role: 'examinee'
      };
      mockRequest.params = { userId: 'other-user-123' };

      // Act
      requireResourceOwnership()(mockRequest as AuthenticatedRequest, mockResponse as Response, mockNext);

      // Assert
      expect(mockResponse.status).toHaveBeenCalledWith(403);
      expect(mockResponse.json).toHaveBeenCalledWith({
        error: 'Forbidden',
        message: 'You can only access your own resources'
      });
      expect(mockNext).not.toHaveBeenCalled();
    });

    it('should work with custom parameter name', () => {
      // Arrange
      mockRequest.user = {
        id: 'user-123',
        email: 'user@example.com',
        role: 'examinee'
      };
      mockRequest.params = { ownerId: 'user-123' };

      // Act
      requireResourceOwnership('ownerId')(mockRequest as AuthenticatedRequest, mockResponse as Response, mockNext);

      // Assert
      expect(mockNext).toHaveBeenCalled();
      expect(mockResponse.status).not.toHaveBeenCalled();
    });

    it('should check body and query for resource ID', () => {
      // Arrange
      mockRequest.user = {
        id: 'user-123',
        email: 'user@example.com',
        role: 'examinee'
      };
      mockRequest.body = { userId: 'user-123' };

      // Act
      requireResourceOwnership()(mockRequest as AuthenticatedRequest, mockResponse as Response, mockNext);

      // Assert
      expect(mockNext).toHaveBeenCalled();
      expect(mockResponse.status).not.toHaveBeenCalled();
    });

    it('should return error if resource ID not found', () => {
      // Arrange
      mockRequest.user = {
        id: 'user-123',
        email: 'user@example.com',
        role: 'examinee'
      };

      // Act
      requireResourceOwnership()(mockRequest as AuthenticatedRequest, mockResponse as Response, mockNext);

      // Assert
      expect(mockResponse.status).toHaveBeenCalledWith(400);
      expect(mockResponse.json).toHaveBeenCalledWith({
        error: 'Bad Request',
        message: 'Resource user ID is required'
      });
      expect(mockNext).not.toHaveBeenCalled();
    });
  });

  describe('requireTestSessionAccess', () => {
    it('should allow access when user can access test session', () => {
      // Arrange
      mockRequest.user = {
        id: 'user-123',
        email: 'user@example.com',
        role: 'examinee'
      };
      (mockRequest as any).testSession = { user_id: 'user-123' };
      
      vi.mocked(AuthorizationService.canAccessTestSession).mockReturnValue(true);

      // Act
      requireTestSessionAccess(mockRequest as AuthenticatedRequest, mockResponse as Response, mockNext);

      // Assert
      expect(AuthorizationService.canAccessTestSession).toHaveBeenCalledWith(mockRequest.user, 'user-123');
      expect(mockNext).toHaveBeenCalled();
      expect(mockResponse.status).not.toHaveBeenCalled();
    });

    it('should deny access when user cannot access test session', () => {
      // Arrange
      mockRequest.user = {
        id: 'user-123',
        email: 'user@example.com',
        role: 'examinee'
      };
      (mockRequest as any).testSession = { user_id: 'other-user-123' };
      
      vi.mocked(AuthorizationService.canAccessTestSession).mockReturnValue(false);

      // Act
      requireTestSessionAccess(mockRequest as AuthenticatedRequest, mockResponse as Response, mockNext);

      // Assert
      expect(mockResponse.status).toHaveBeenCalledWith(403);
      expect(mockResponse.json).toHaveBeenCalledWith({
        error: 'Forbidden',
        message: 'You cannot access this test session'
      });
      expect(mockNext).not.toHaveBeenCalled();
    });

    it('should return error if test session not loaded', () => {
      // Arrange
      mockRequest.user = {
        id: 'user-123',
        email: 'user@example.com',
        role: 'examinee'
      };

      // Act
      requireTestSessionAccess(mockRequest as AuthenticatedRequest, mockResponse as Response, mockNext);

      // Assert
      expect(mockResponse.status).toHaveBeenCalledWith(400);
      expect(mockResponse.json).toHaveBeenCalledWith({
        error: 'Bad Request',
        message: 'Test session not found or not loaded'
      });
      expect(mockNext).not.toHaveBeenCalled();
    });
  });

  describe('requireResultsAccess', () => {
    it('should allow access when user can access results', () => {
      // Arrange
      mockRequest.user = {
        id: 'user-123',
        email: 'user@example.com',
        role: 'examinee'
      };
      mockRequest.params = { userId: 'user-123' };
      
      vi.mocked(AuthorizationService.canAccessResults).mockReturnValue(true);

      // Act
      requireResultsAccess(mockRequest as AuthenticatedRequest, mockResponse as Response, mockNext);

      // Assert
      expect(AuthorizationService.canAccessResults).toHaveBeenCalledWith(mockRequest.user, 'user-123');
      expect(mockNext).toHaveBeenCalled();
      expect(mockResponse.status).not.toHaveBeenCalled();
    });

    it('should deny access when user cannot access results', () => {
      // Arrange
      mockRequest.user = {
        id: 'user-123',
        email: 'user@example.com',
        role: 'examinee'
      };
      mockRequest.params = { userId: 'other-user-123' };
      
      vi.mocked(AuthorizationService.canAccessResults).mockReturnValue(false);

      // Act
      requireResultsAccess(mockRequest as AuthenticatedRequest, mockResponse as Response, mockNext);

      // Assert
      expect(mockResponse.status).toHaveBeenCalledWith(403);
      expect(mockResponse.json).toHaveBeenCalledWith({
        error: 'Forbidden',
        message: 'You cannot access these results'
      });
      expect(mockNext).not.toHaveBeenCalled();
    });
  });

  describe('requireQuestionAccess', () => {
    it('should allow access when user can access question', () => {
      // Arrange
      mockRequest.user = {
        id: 'user-123',
        email: 'user@example.com',
        role: 'examinee'
      };
      mockRequest.params = { questionId: 'question-123' };
      
      vi.mocked(AuthorizationService.authorizeQuestionAccess).mockReturnValue(true);

      // Act
      requireQuestionAccess(mockRequest as AuthenticatedRequest, mockResponse as Response, mockNext);

      // Assert
      expect(AuthorizationService.authorizeQuestionAccess).toHaveBeenCalledWith(mockRequest.user, 'question-123');
      expect(mockNext).toHaveBeenCalled();
      expect(mockResponse.status).not.toHaveBeenCalled();
    });

    it('should deny access when user cannot access question', () => {
      // Arrange
      mockRequest.user = {
        id: 'user-123',
        email: 'user@example.com',
        role: 'examinee'
      };
      mockRequest.params = { questionId: 'question-123' };
      
      vi.mocked(AuthorizationService.authorizeQuestionAccess).mockReturnValue(false);

      // Act
      requireQuestionAccess(mockRequest as AuthenticatedRequest, mockResponse as Response, mockNext);

      // Assert
      expect(mockResponse.status).toHaveBeenCalledWith(403);
      expect(mockResponse.json).toHaveBeenCalledWith({
        error: 'Forbidden',
        message: 'You cannot access this question'
      });
      expect(mockNext).not.toHaveBeenCalled();
    });
  });

  describe('requireProfileAccess', () => {
    it('should allow access when user can access profile', () => {
      // Arrange
      mockRequest.user = {
        id: 'user-123',
        email: 'user@example.com',
        role: 'examinee'
      };
      mockRequest.params = { userId: 'user-123' };
      
      vi.mocked(AuthorizationService.authorizeUserManagement).mockReturnValue(true);

      // Act
      requireProfileAccess(mockRequest as AuthenticatedRequest, mockResponse as Response, mockNext);

      // Assert
      expect(AuthorizationService.authorizeUserManagement).toHaveBeenCalledWith(mockRequest.user, 'user-123');
      expect(mockNext).toHaveBeenCalled();
      expect(mockResponse.status).not.toHaveBeenCalled();
    });

    it('should deny access when user cannot access profile', () => {
      // Arrange
      mockRequest.user = {
        id: 'user-123',
        email: 'user@example.com',
        role: 'examinee'
      };
      mockRequest.params = { userId: 'other-user-123' };
      
      vi.mocked(AuthorizationService.authorizeUserManagement).mockReturnValue(false);

      // Act
      requireProfileAccess(mockRequest as AuthenticatedRequest, mockResponse as Response, mockNext);

      // Assert
      expect(mockResponse.status).toHaveBeenCalledWith(403);
      expect(mockResponse.json).toHaveBeenCalledWith({
        error: 'Forbidden',
        message: 'You cannot access this user profile'
      });
      expect(mockNext).not.toHaveBeenCalled();
    });
  });

  describe('attachPermissions', () => {
    it('should attach permissions to request for authenticated user', () => {
      // Arrange
      const mockPermissions = [
        { resource: 'questions', action: 'read' },
        { resource: 'test-sessions', action: 'create' }
      ];
      
      mockRequest.user = {
        id: 'user-123',
        email: 'user@example.com',
        role: 'examinee'
      };
      
      vi.mocked(AuthorizationService.getPermissions).mockReturnValue(mockPermissions);

      // Act
      attachPermissions(mockRequest as AuthenticatedRequest, mockResponse as Response, mockNext);

      // Assert
      expect(AuthorizationService.getPermissions).toHaveBeenCalledWith('examinee');
      expect((mockRequest as any).permissions).toEqual(mockPermissions);
      expect(mockNext).toHaveBeenCalled();
    });

    it('should not attach permissions for unauthenticated user', () => {
      // Act
      attachPermissions(mockRequest as AuthenticatedRequest, mockResponse as Response, mockNext);

      // Assert
      expect(AuthorizationService.getPermissions).not.toHaveBeenCalled();
      expect((mockRequest as any).permissions).toBeUndefined();
      expect(mockNext).toHaveBeenCalled();
    });
  });
});