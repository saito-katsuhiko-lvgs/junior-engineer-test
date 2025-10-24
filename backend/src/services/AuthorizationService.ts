import { User } from '../types';

export interface Permission {
  resource: string;
  action: string;
}

export interface Role {
  name: string;
  permissions: Permission[];
}

export interface AuthUser {
  id: string;
  email: string;
  role: 'admin' | 'examinee';
}

export class AuthorizationService {
  private static roles: Role[] = [
    {
      name: 'admin',
      permissions: [
        // User management
        { resource: 'users', action: 'create' },
        { resource: 'users', action: 'read' },
        { resource: 'users', action: 'update' },
        { resource: 'users', action: 'delete' },
        
        // Category management
        { resource: 'categories', action: 'create' },
        { resource: 'categories', action: 'read' },
        { resource: 'categories', action: 'update' },
        { resource: 'categories', action: 'delete' },
        
        // Question management
        { resource: 'questions', action: 'create' },
        { resource: 'questions', action: 'read' },
        { resource: 'questions', action: 'update' },
        { resource: 'questions', action: 'delete' },
        
        // Test session management
        { resource: 'test-sessions', action: 'read' },
        { resource: 'test-sessions', action: 'update' },
        { resource: 'test-sessions', action: 'delete' },
        
        // Results management
        { resource: 'results', action: 'read' },
        { resource: 'results', action: 'analyze' },
        
        // System administration
        { resource: 'system', action: 'manage' }
      ]
    },
    {
      name: 'examinee',
      permissions: [
        // Own profile management
        { resource: 'profile', action: 'read' },
        { resource: 'profile', action: 'update' },
        
        // Test taking
        { resource: 'test-sessions', action: 'create' },
        { resource: 'test-sessions', action: 'read-own' },
        { resource: 'test-sessions', action: 'update-own' },
        
        // Answer submission
        { resource: 'test-answers', action: 'create' },
        { resource: 'test-answers', action: 'update-own' },
        
        // Own results viewing
        { resource: 'results', action: 'read-own' },
        
        // Question viewing (during test)
        { resource: 'questions', action: 'read-active' }
      ]
    }
  ];

  static hasPermission(userRole: string, resource: string, action: string): boolean {
    const role = this.roles.find(r => r.name === userRole);
    if (!role) {
      return false;
    }

    return role.permissions.some(p => 
      p.resource === resource && p.action === action
    );
  }

  static canManageUsers(userRole: string): boolean {
    return this.hasPermission(userRole, 'users', 'create') ||
           this.hasPermission(userRole, 'users', 'update') ||
           this.hasPermission(userRole, 'users', 'delete');
  }

  static canManageQuestions(userRole: string): boolean {
    return this.hasPermission(userRole, 'questions', 'create') ||
           this.hasPermission(userRole, 'questions', 'update') ||
           this.hasPermission(userRole, 'questions', 'delete');
  }

  static canViewAllResults(userRole: string): boolean {
    return this.hasPermission(userRole, 'results', 'read') ||
           this.hasPermission(userRole, 'results', 'analyze');
  }

  static canAccessTestSession(user: AuthUser, sessionUserId: string): boolean {
    // Admin can access any test session
    if (user.role === 'admin') {
      return true;
    }

    // Examinee can only access their own test sessions
    if (user.role === 'examinee' && user.id === sessionUserId) {
      return true;
    }

    return false;
  }

  static canAccessResults(user: AuthUser, resultUserId: string): boolean {
    // Admin can access any results
    if (user.role === 'admin') {
      return true;
    }

    // Examinee can only access their own results
    if (user.role === 'examinee' && user.id === resultUserId) {
      return true;
    }

    return false;
  }

  static canModifyTestSession(user: AuthUser, sessionUserId: string, sessionStatus: string): boolean {
    // Admin can modify any test session
    if (user.role === 'admin') {
      return true;
    }

    // Examinee can only modify their own in-progress sessions
    if (user.role === 'examinee' && 
        user.id === sessionUserId && 
        sessionStatus === 'in_progress') {
      return true;
    }

    return false;
  }

  static getPermissions(userRole: string): Permission[] {
    const role = this.roles.find(r => r.name === userRole);
    return role ? role.permissions : [];
  }

  static getAllRoles(): Role[] {
    return this.roles;
  }

  static isValidRole(role: string): boolean {
    return this.roles.some(r => r.name === role);
  }

  // Resource-specific authorization methods
  static authorizeQuestionAccess(user: AuthUser, questionId?: string): boolean {
    // Admin can access all questions
    if (user.role === 'admin') {
      return true;
    }

    // Examinee can only access active questions during test sessions
    if (user.role === 'examinee') {
      return this.hasPermission(user.role, 'questions', 'read-active');
    }

    return false;
  }

  static authorizeCategoryAccess(user: AuthUser): boolean {
    // Admin can manage categories
    if (user.role === 'admin') {
      return true;
    }

    // Examinee can read categories for test purposes
    if (user.role === 'examinee') {
      return true; // Basic read access for category selection
    }

    return false;
  }

  static authorizeUserManagement(user: AuthUser, targetUserId?: string): boolean {
    // Admin can manage all users
    if (user.role === 'admin') {
      return true;
    }

    // Users can manage their own profile
    if (targetUserId && user.id === targetUserId) {
      return true;
    }

    return false;
  }
}