import { Router, Request, Response } from 'express';
import { AuthService } from '../services/AuthService';
import { AuthorizationService } from '../services/AuthorizationService';
import { LoginDto, RegisterDto } from '../types';
import authMiddleware, { AuthenticatedRequest, requireAdmin, requireAdminOrSelf } from '../middleware/auth';
import { requireUserRead, requireUserManagement, attachPermissions } from '../middleware/authorization';

const router = Router();
const authService = new AuthService();

// User registration
router.post('/register', async (req: Request, res: Response) => {
  try {
    const registerData: RegisterDto = req.body;

    // Basic validation
    if (!registerData.name || !registerData.email || !registerData.password) {
      return res.status(400).json({
        error: 'Validation Error',
        message: 'Name, email, and password are required'
      });
    }

    if (registerData.password.length < 6) {
      return res.status(400).json({
        error: 'Validation Error',
        message: 'Password must be at least 6 characters long'
      });
    }

    // Email format validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(registerData.email)) {
      return res.status(400).json({
        error: 'Validation Error',
        message: 'Invalid email format'
      });
    }

    // Role validation
    if (registerData.role && !['admin', 'examinee'].includes(registerData.role)) {
      return res.status(400).json({
        error: 'Validation Error',
        message: 'Role must be either admin or examinee'
      });
    }

    const result = await authService.register(registerData);

    res.status(201).json({
      message: 'User registered successfully',
      data: result
    });
  } catch (error: any) {
    if (error.message === 'User with this email already exists') {
      return res.status(409).json({
        error: 'Conflict',
        message: error.message
      });
    }

    console.error('Registration error:', error);
    res.status(500).json({
      error: 'Internal Server Error',
      message: 'Registration failed'
    });
  }
});

// User login
router.post('/login', async (req: Request, res: Response) => {
  try {
    const loginData: LoginDto = req.body;

    // Basic validation
    if (!loginData.email || !loginData.password) {
      return res.status(400).json({
        error: 'Validation Error',
        message: 'Email and password are required'
      });
    }

    const result = await authService.login(loginData);

    res.json({
      message: 'Login successful',
      data: result
    });
  } catch (error: any) {
    if (error.message === 'Invalid email or password') {
      return res.status(401).json({
        error: 'Unauthorized',
        message: error.message
      });
    }

    console.error('Login error:', error);
    res.status(500).json({
      error: 'Internal Server Error',
      message: 'Login failed'
    });
  }
});

// Get current user profile
router.get('/profile', authMiddleware, async (req: AuthenticatedRequest, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        error: 'Unauthorized',
        message: 'Authentication required'
      });
    }

    res.json({
      message: 'Profile retrieved successfully',
      data: {
        user: req.user
      }
    });
  } catch (error) {
    console.error('Profile retrieval error:', error);
    res.status(500).json({
      error: 'Internal Server Error',
      message: 'Failed to retrieve profile'
    });
  }
});

// Change password
router.post('/change-password', authMiddleware, async (req: AuthenticatedRequest, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        error: 'Unauthorized',
        message: 'Authentication required'
      });
    }

    const { currentPassword, newPassword } = req.body;

    // Basic validation
    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        error: 'Validation Error',
        message: 'Current password and new password are required'
      });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({
        error: 'Validation Error',
        message: 'New password must be at least 6 characters long'
      });
    }

    await authService.changePassword(req.user.id, currentPassword, newPassword);

    res.json({
      message: 'Password changed successfully'
    });
  } catch (error: any) {
    if (error.message === 'Current password is incorrect') {
      return res.status(400).json({
        error: 'Bad Request',
        message: error.message
      });
    }

    console.error('Change password error:', error);
    res.status(500).json({
      error: 'Internal Server Error',
      message: 'Failed to change password'
    });
  }
});

// Logout (client-side token removal, but we can provide an endpoint for consistency)
router.post('/logout', authMiddleware, (req: AuthenticatedRequest, res: Response) => {
  // Since we're using stateless JWT tokens, logout is handled client-side
  // This endpoint exists for API consistency and potential future token blacklisting
  res.json({
    message: 'Logout successful'
  });
});

// Token verification endpoint
router.post('/verify', async (req: Request, res: Response) => {
  try {
    const { token } = req.body;

    if (!token) {
      return res.status(400).json({
        error: 'Validation Error',
        message: 'Token is required'
      });
    }

    const user = await authService.verifyToken(token);

    res.json({
      message: 'Token is valid',
      data: {
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role
        }
      }
    });
  } catch (error: any) {
    if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
      return res.status(401).json({
        error: 'Unauthorized',
        message: 'Invalid or expired token'
      });
    }

    console.error('Token verification error:', error);
    res.status(500).json({
      error: 'Internal Server Error',
      message: 'Token verification failed'
    });
  }
});

// Get user permissions (authenticated users only)
router.get('/permissions', authMiddleware, attachPermissions, (req: AuthenticatedRequest, res: Response) => {
  if (!req.user) {
    return res.status(401).json({
      error: 'Unauthorized',
      message: 'Authentication required'
    });
  }

  const permissions = AuthorizationService.getPermissions(req.user.role);

  res.json({
    message: 'Permissions retrieved successfully',
    data: {
      role: req.user.role,
      permissions
    }
  });
});

// Admin-only: Get all roles and permissions
router.get('/roles', authMiddleware, requireAdmin, (req: AuthenticatedRequest, res: Response) => {
  const roles = AuthorizationService.getAllRoles();

  res.json({
    message: 'Roles retrieved successfully',
    data: {
      roles
    }
  });
});

// Admin-only: Check if a role is valid
router.post('/validate-role', authMiddleware, requireAdmin, (req: Request, res: Response) => {
  const { role } = req.body;

  if (!role) {
    return res.status(400).json({
      error: 'Validation Error',
      message: 'Role is required'
    });
  }

  const isValid = AuthorizationService.isValidRole(role);

  res.json({
    message: 'Role validation completed',
    data: {
      role,
      isValid
    }
  });
});

export default router;