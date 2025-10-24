import express, { Response } from 'express';
import { ResultsService } from '../services/ResultsService';
import authMiddleware, { AuthenticatedRequest } from '../middleware/auth';

const router = express.Router();
const resultsService = new ResultsService();

// All routes require authentication
router.use(authMiddleware);

/**
 * GET /api/results/session/:sessionId
 * Get detailed results for a specific session
 */
router.get('/session/:sessionId', async (req: AuthenticatedRequest, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        error: 'Unauthorized',
      });
    }

    const { sessionId } = req.params;

    const results = await resultsService.getDetailedSessionResults(sessionId);

    // Check authorization (users can only see their own results unless admin)
    if (results.session.userId !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        error: 'Forbidden',
        message: 'You cannot access these results',
      });
    }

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
 * GET /api/results/my-statistics
 * Get current user's statistics
 */
router.get('/my-statistics', async (req: AuthenticatedRequest, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        error: 'Unauthorized',
      });
    }

    const statistics = await resultsService.getUserStatistics(req.user.id);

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
      error: 'Failed to retrieve statistics',
      message: error.message,
    });
  }
});

/**
 * GET /api/results/my-history
 * Get current user's test history
 */
router.get('/my-history', async (req: AuthenticatedRequest, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        error: 'Unauthorized',
      });
    }

    const history = await resultsService.getUserTestHistory(req.user.id);

    res.json({
      success: true,
      data: history,
      count: history.length,
    });
  } catch (error: any) {
    console.error('Error getting test history:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to retrieve test history',
      message: error.message,
    });
  }
});

/**
 * GET /api/results/compare
 * Compare user's performance to system average
 */
router.get('/compare', async (req: AuthenticatedRequest, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        error: 'Unauthorized',
      });
    }

    const comparison = await resultsService.compareUserToAverage(req.user.id);

    res.json({
      success: true,
      data: comparison,
    });
  } catch (error: any) {
    console.error('Error comparing performance:', error);

    if (error.message.includes('not found')) {
      return res.status(404).json({
        success: false,
        error: 'Not found',
        message: error.message,
      });
    }

    res.status(500).json({
      success: false,
      error: 'Failed to compare performance',
      message: error.message,
    });
  }
});

/**
 * GET /api/results/leaderboard
 * Get leaderboard (top performers)
 */
router.get('/leaderboard', async (req: AuthenticatedRequest, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        error: 'Unauthorized',
      });
    }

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
