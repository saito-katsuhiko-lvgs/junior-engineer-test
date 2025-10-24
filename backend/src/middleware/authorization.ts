import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from './auth';
import { AuthorizationService } from '../services/AuthorizationService';

// Generic permission checker middleware
export const requirePermission = (resource: string, action: string) => {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({
        error: 'Unauthorized',
        message: 'Authentication required'
      });
    }

    if (!AuthorizationService.hasPermission(req.user.role, resource, action)) {
      return res.status(403).json({
        error: 'Forbidden',
        message: `Insufficient permissions for ${action} on ${resource}`
      });
    }

    next();
  };
};

// Question management permissions
export const requireQuestionManagement = requirePermission('questions', 'create');
export const requireQuestionRead = requirePermission('questions', 'read');
export const requireQuestionUpdate = requirePermission('questions', 'update');
export const requireQuestionDelete = requirePermission('questions', 'delete');

// Category management permissions
export const requireCategoryManagement = requirePermission('categories', 'create');
export const requireCategoryRead = requirePermission('categories', 'read');
export const requireCategoryUpdate = requirePermission('categories', 'update');
export const requireCategoryDelete = requirePermission('categories', 'delete');

// User management permissions
export const requireUserManagement = requirePermission('users', 'create');
export const requireUserRead = requirePermission('users', 'read');
export const requireUserUpdate = requirePermission('users', 'update');
export const requireUserDelete = requirePermission('users', 'delete');

// Test session permissions
export const requireTestSessionCreate = requirePermission('test-sessions', 'create');

// Results permissions
export const requireResultsRead = requirePermission('results', 'read');
export const requireResultsAnalyze = requirePermission('results', 'analyze');

// Resource ownership middleware
export const requireResourceOwnership = (resourceUserIdParam: string = 'userId') => {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({
        error: 'Unauthorized',
        message: 'Authentication required'
      });
    }

    // Admin can access any resource
    if (req.user.role === 'admin') {
      return next();
    }

    // Get resource user ID from params, body, or query
    const resourceUserId = req.params[resourceUserIdParam] || 
                          req.body[resourceUserIdParam] || 
                          req.query[resourceUserIdParam];

    if (!resourceUserId) {
      return res.status(400).json({
        error: 'Bad Request',
        message: 'Resource user ID is required'
      });
    }

    if (req.user.id !== resourceUserId) {
      return res.status(403).json({
        error: 'Forbidden',
        message: 'You can only access your own resources'
      });
    }

    next();
  };
};

// Test session access control
export const requireTestSessionAccess = (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  if (!req.user) {
    return res.status(401).json({
      error: 'Unauthorized',
      message: 'Authentication required'
    });
  }

  // This middleware should be used after the test session is loaded
  // The actual session data should be attached to req by a previous middleware
  const sessionUserId = (req as any).testSession?.user_id;

  if (!sessionUserId) {
    return res.status(400).json({
      error: 'Bad Request',
      message: 'Test session not found or not loaded'
    });
  }

  if (!AuthorizationService.canAccessTestSession(req.user, sessionUserId)) {
    return res.status(403).json({
      error: 'Forbidden',
      message: 'You cannot access this test session'
    });
  }

  next();
};

// Results access control
export const requireResultsAccess = (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  if (!req.user) {
    return res.status(401).json({
      error: 'Unauthorized',
      message: 'Authentication required'
    });
  }

  // Get result user ID from params or loaded result data
  const resultUserId = req.params.userId || (req as any).result?.user_id;

  if (!resultUserId) {
    return res.status(400).json({
      error: 'Bad Request',
      message: 'Result user ID not found'
    });
  }

  if (!AuthorizationService.canAccessResults(req.user, resultUserId)) {
    return res.status(403).json({
      error: 'Forbidden',
      message: 'You cannot access these results'
    });
  }

  next();
};

// Question access control (for examinees during tests)
export const requireQuestionAccess = (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  if (!req.user) {
    return res.status(401).json({
      error: 'Unauthorized',
      message: 'Authentication required'
    });
  }

  const questionId = req.params.questionId || req.params.id;

  if (!AuthorizationService.authorizeQuestionAccess(req.user, questionId)) {
    return res.status(403).json({
      error: 'Forbidden',
      message: 'You cannot access this question'
    });
  }

  next();
};

// User profile access control
export const requireProfileAccess = (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  if (!req.user) {
    return res.status(401).json({
      error: 'Unauthorized',
      message: 'Authentication required'
    });
  }

  const targetUserId = req.params.userId || req.params.id;

  if (!AuthorizationService.authorizeUserManagement(req.user, targetUserId)) {
    return res.status(403).json({
      error: 'Forbidden',
      message: 'You cannot access this user profile'
    });
  }

  next();
};

// Middleware to attach user permissions to request
export const attachPermissions = (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  if (req.user) {
    (req as any).permissions = AuthorizationService.getPermissions(req.user.role);
  }
  next();
};