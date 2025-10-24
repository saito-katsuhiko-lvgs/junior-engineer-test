import express, { Response } from 'express';
import { ResultsService } from '../../services/ResultsService';
import authMiddleware, { requireAdmin, AuthenticatedRequest } from '../../middleware/auth';

const router = express.Router();
const resultsService = new ResultsService();

// All routes require admin authentication
router.use(authMiddleware);
router.use(requireAdmin);

/**
 * GET /api/admin/results/statistics
 * Get system-wide statistics
 */
router.get('/statistics', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const statistics = await resultsService.getSystemStatistics();

    res.json({
      success: true,
      data: statistics,
    });
  } catch (error: any) {
    console.error('Error getting system statistics:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to retrieve system statistics',
      message: error.message,
    });
  }
});

/**
 * GET /api/admin/results/users
 * Get all users' statistics
 */
router.get('/users', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const usersStatistics = await resultsService.getAllUsersStatistics();

    res.json({
      success: true,
      data: usersStatistics,
      count: usersStatistics.length,
    });
  } catch (error: any) {
    console.error('Error getting users statistics:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to retrieve users statistics',
      message: error.message,
    });
  }
});

/**
 * GET /api/admin/results/user/:userId
 * Get specific user's statistics
 */
router.get('/user/:userId', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { userId } = req.params;

    const statistics = await resultsService.getUserStatistics(userId);

    res.json({
      success: true,
      data: statistics,
    });
  } catch (error: any) {
    console.error('Error getting user statistics:', error);

    if (error.message.includes('not found')) {
      return res.status(404).json({
        success: false,
        error: 'Not found',
        message: error.message,
      });
    }

    res.status(500).json({
      success: false,
      error: 'Failed to retrieve user statistics',
      message: error.message,
    });
  }
});

/**
 * GET /api/admin/results/user/:userId/history
 * Get specific user's test history
 */
router.get('/user/:userId/history', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { userId } = req.params;

    const history = await resultsService.getUserTestHistory(userId);

    res.json({
      success: true,
      data: history,
      count: history.length,
    });
  } catch (error: any) {
    console.error('Error getting user test history:', error);

    if (error.message.includes('not found')) {
      return res.status(404).json({
        success: false,
        error: 'Not found',
        message: error.message,
      });
    }

    res.status(500).json({
      success: false,
      error: 'Failed to retrieve test history',
      message: error.message,
    });
  }
});

/**
 * GET /api/admin/results/session/:sessionId
 * Get detailed results for any session (admin override)
 */
router.get('/session/:sessionId', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { sessionId } = req.params;

    const results = await resultsService.getDetailedSessionResults(sessionId);

    res.json({
      success: true,
      data: results,
    });
  } catch (error: any) {
    console.error('Error getting session results:', error);

    if (error.message.includes('not found')) {
      return res.status(404).json({
        success: false,
        error: 'Not found',
        message: error.message,
      });
    }

    res.status(500).json({
      success: false,
      error: 'Failed to retrieve results',
      message: error.message,
    });
  }
});

/**
 * GET /api/admin/results/leaderboard
 * Get leaderboard with custom limit
 */
router.get('/leaderboard', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const limit = req.query.limit ? parseInt(req.query.limit as string) : 10;

    const leaderboard = await resultsService.getLeaderboard(limit);

    res.json({
      success: true,
      data: leaderboard,
      count: leaderboard.length,
    });
  } catch (error: any) {
    console.error('Error getting leaderboard:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to retrieve leaderboard',
      message: error.message,
    });
  }
});

export default router;
