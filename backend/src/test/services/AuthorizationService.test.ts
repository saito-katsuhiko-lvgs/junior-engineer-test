import { describe, it, expect } from 'vitest';
import { AuthorizationService, AuthUser } from '../../services/AuthorizationService';

describe('AuthorizationService', () => {
  const adminUser: AuthUser = {
    id: 'admin-123',
    email: 'admin@example.com',
    role: 'admin'
  };

  const examineeUser: AuthUser = {
    id: 'user-123',
    email: 'user@example.com',
    role: 'examinee'
  };

  describe('hasPermission', () => {
    it('should return true for admin with admin permissions', () => {
      expect(AuthorizationService.hasPermission('admin', 'users', 'create')).toBe(true);
      expect(AuthorizationService.hasPermission('admin', 'questions', 'delete')).toBe(true);
      expect(AuthorizationService.hasPermission('admin', 'results', 'analyze')).toBe(true);
    });

    it('should return true for examinee with examinee permissions', () => {
      expect(AuthorizationService.hasPermission('examinee', 'test-sessions', 'create')).toBe(true);
      expect(AuthorizationService.hasPermission('examinee', 'profile', 'read')).toBe(true);
      expect(AuthorizationService.hasPermission('examinee', 'results', 'read-own')).toBe(true);
    });

    it('should return false for examinee with admin permissions', () => {
      expect(AuthorizationService.hasPermission('examinee', 'users', 'create')).toBe(false);
      expect(AuthorizationService.hasPermission('examinee', 'questions', 'delete')).toBe(false);
      expect(AuthorizationService.hasPermission('examinee', 'results', 'analyze')).toBe(false);
    });

    it('should return false for invalid role', () => {
      expect(AuthorizationService.hasPermission('invalid', 'users', 'create')).toBe(false);
    });

    it('should return false for invalid permission', () => {
      expect(AuthorizationService.hasPermission('admin', 'invalid', 'create')).toBe(false);
      expect(AuthorizationService.hasPermission('admin', 'users', 'invalid')).toBe(false);
    });
  });

  describe('canManageUsers', () => {
    it('should return true for admin', () => {
      expect(AuthorizationService.canManageUsers('admin')).toBe(true);
    });

    it('should return false for examinee', () => {
      expect(AuthorizationService.canManageUsers('examinee')).toBe(false);
    });
  });

  describe('canManageQuestions', () => {
    it('should return true for admin', () => {
      expect(AuthorizationService.canManageQuestions('admin')).toBe(true);
    });

    it('should return false for examinee', () => {
      expect(AuthorizationService.canManageQuestions('examinee')).toBe(false);
    });
  });

  describe('canViewAllResults', () => {
    it('should return true for admin', () => {
      expect(AuthorizationService.canViewAllResults('admin')).toBe(true);
    });

    it('should return false for examinee', () => {
      expect(AuthorizationService.canViewAllResults('examinee')).toBe(false);
    });
  });

  describe('canAccessTestSession', () => {
    it('should allow admin to access any test session', () => {
      expect(AuthorizationService.canAccessTestSession(adminUser, 'other-user-123')).toBe(true);
      expect(AuthorizationService.canAccessTestSession(adminUser, adminUser.id)).toBe(true);
    });

    it('should allow examinee to access own test session', () => {
      expect(AuthorizationService.canAccessTestSession(examineeUser, examineeUser.id)).toBe(true);
    });

    it('should deny examinee access to other user test session', () => {
      expect(AuthorizationService.canAccessTestSession(examineeUser, 'other-user-123')).toBe(false);
    });
  });

  describe('canAccessResults', () => {
    it('should allow admin to access any results', () => {
      expect(AuthorizationService.canAccessResults(adminUser, 'other-user-123')).toBe(true);
      expect(AuthorizationService.canAccessResults(adminUser, adminUser.id)).toBe(true);
    });

    it('should allow examinee to access own results', () => {
      expect(AuthorizationService.canAccessResults(examineeUser, examineeUser.id)).toBe(true);
    });

    it('should deny examinee access to other user results', () => {
      expect(AuthorizationService.canAccessResults(examineeUser, 'other-user-123')).toBe(false);
    });
  });

  describe('canModifyTestSession', () => {
    it('should allow admin to modify any test session', () => {
      expect(AuthorizationService.canModifyTestSession(adminUser, 'other-user-123', 'in_progress')).toBe(true);
      expect(AuthorizationService.canModifyTestSession(adminUser, 'other-user-123', 'completed')).toBe(true);
    });

    it('should allow examinee to modify own in-progress test session', () => {
      expect(AuthorizationService.canModifyTestSession(examineeUser, examineeUser.id, 'in_progress')).toBe(true);
    });

    it('should deny examinee modification of own completed test session', () => {
      expect(AuthorizationService.canModifyTestSession(examineeUser, examineeUser.id, 'completed')).toBe(false);
    });

    it('should deny examinee modification of other user test session', () => {
      expect(AuthorizationService.canModifyTestSession(examineeUser, 'other-user-123', 'in_progress')).toBe(false);
    });
  });

  describe('getPermissions', () => {
    it('should return admin permissions for admin role', () => {
      const permissions = AuthorizationService.getPermissions('admin');
      
      expect(permissions).toContainEqual({ resource: 'users', action: 'create' });
      expect(permissions).toContainEqual({ resource: 'questions', action: 'delete' });
      expect(permissions).toContainEqual({ resource: 'results', action: 'analyze' });
      expect(permissions.length).toBeGreaterThan(10);
    });

    it('should return examinee permissions for examinee role', () => {
      const permissions = AuthorizationService.getPermissions('examinee');
      
      expect(permissions).toContainEqual({ resource: 'test-sessions', action: 'create' });
      expect(permissions).toContainEqual({ resource: 'profile', action: 'read' });
      expect(permissions).toContainEqual({ resource: 'results', action: 'read-own' });
      expect(permissions.length).toBeGreaterThan(5);
    });

    it('should return empty array for invalid role', () => {
      const permissions = AuthorizationService.getPermissions('invalid');
      expect(permissions).toEqual([]);
    });
  });

  describe('getAllRoles', () => {
    it('should return all defined roles', () => {
      const roles = AuthorizationService.getAllRoles();
      
      expect(roles).toHaveLength(2);
      expect(roles.map(r => r.name)).toContain('admin');
      expect(roles.map(r => r.name)).toContain('examinee');
    });
  });

  describe('isValidRole', () => {
    it('should return true for valid roles', () => {
      expect(AuthorizationService.isValidRole('admin')).toBe(true);
      expect(AuthorizationService.isValidRole('examinee')).toBe(true);
    });

    it('should return false for invalid roles', () => {
      expect(AuthorizationService.isValidRole('invalid')).toBe(false);
      expect(AuthorizationService.isValidRole('')).toBe(false);
    });
  });

  describe('authorizeQuestionAccess', () => {
    it('should allow admin to access all questions', () => {
      expect(AuthorizationService.authorizeQuestionAccess(adminUser, 'question-123')).toBe(true);
      expect(AuthorizationService.authorizeQuestionAccess(adminUser)).toBe(true);
    });

    it('should allow examinee to access active questions', () => {
      expect(AuthorizationService.authorizeQuestionAccess(examineeUser, 'question-123')).toBe(true);
      expect(AuthorizationService.authorizeQuestionAccess(examineeUser)).toBe(true);
    });
  });

  describe('authorizeCategoryAccess', () => {
    it('should allow admin to access categories', () => {
      expect(AuthorizationService.authorizeCategoryAccess(adminUser)).toBe(true);
    });

    it('should allow examinee to access categories', () => {
      expect(AuthorizationService.authorizeCategoryAccess(examineeUser)).toBe(true);
    });
  });

  describe('authorizeUserManagement', () => {
    it('should allow admin to manage all users', () => {
      expect(AuthorizationService.authorizeUserManagement(adminUser, 'other-user-123')).toBe(true);
      expect(AuthorizationService.authorizeUserManagement(adminUser)).toBe(true);
    });

    it('should allow user to manage own profile', () => {
      expect(AuthorizationService.authorizeUserManagement(examineeUser, examineeUser.id)).toBe(true);
    });

    it('should deny user management of other users', () => {
      expect(AuthorizationService.authorizeUserManagement(examineeUser, 'other-user-123')).toBe(false);
    });

    it('should deny user management without target user ID', () => {
      expect(AuthorizationService.authorizeUserManagement(examineeUser)).toBe(false);
    });
  });
});