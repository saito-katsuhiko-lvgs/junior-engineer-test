import express, { Response } from 'express';
import { TestSessionService } from '../services/TestSessionService';
import { TestService } from '../services/TestService';
import authMiddleware, { AuthenticatedRequest } from '../middleware/auth';

const router = express.Router();
const testSessionService = new TestSessionService();
const testService = new TestService();

// All routes require authentication
router.use(authMiddleware);

/**
 * POST /api/test/start
 * Start a new test session
 */
router.post('/start', async (req: AuthenticatedRequest, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        error: 'Unauthorized',
        message: 'Authentication required',
      });
    }

    const userId = req.user.id;

    // Check if user can start a new test
    const canStart = await testSessionService.canStartNewTest(userId);
    if (!canStart) {
      return res.status(409).json({
        success: false,
        error: 'Conflict',
        message: 'You already have an active test session',
      });
    }

    // Start new session
    const session = await testSessionService.startTestSession(userId);

    // Get questions for the test
    const testQuestions = await testService.getTestQuestions(session.id);

    res.status(201).json({
      success: true,
      data: {
        session: {
          id: session.id,
          status: session.status,
          started_at: session.started_at,
        },
        questions: testQuestions.questions,
        totalQuestions: testQuestions.totalQuestions,
      },
      message: 'Test session started successfully',
    });
  } catch (error: any) {
    console.error('Error starting test:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to start test',
      message: error.message,
    });
  }
});

/**
 * GET /api/test/session/:id
 * Get test session details
 */
router.get('/session/:id', async (req: AuthenticatedRequest, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        error: 'Unauthorized',
      });
    }

    const { id } = req.params;
    const session = await testSessionService.getSessionById(id);

    if (!session) {
      return res.status(404).json({
        success: false,
        error: 'Session not found',
      });
    }

    // Verify ownership (unless admin)
    if (session.user_id !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        error: 'Forbidden',
        message: 'You cannot access this session',
      });
    }

    // Get progress
    const progress = await testSessionService.getSessionProgress(id);

    // Get questions for the session
    const testQuestions = await testService.getTestQuestions(id);

    // Get answers
    const answers = await testService.getSessionAnswers(id, req.user.id);

    res.json({
      success: true,
      data: {
        session,
        progress,
        questions: testQuestions.questions,
        totalQuestions: testQuestions.totalQuestions,
        answers,
      },
    });
  } catch (error: any) {
    console.error('Error getting session:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to retrieve session',
      message: error.message,
    });
  }
});

/**
 * GET /api/test/active
 * Get user's active test session
 */
router.get('/active', async (req: AuthenticatedRequest, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        error: 'Unauthorized',
      });
    }

    const session = await testSessionService.getActiveSession(req.user.id);

    if (!session) {
      return res.json({
        success: true,
        data: null,
        message: 'No active session',
      });
    }

    // Get progress and questions
    const progress = await testSessionService.getSessionProgress(session.id);
    const testQuestions = await testService.getTestQuestions(session.id);

    res.json({
      success: true,
      data: {
        session,
        progress,
        questions: testQuestions.questions,
      },
    });
  } catch (error: any) {
    console.error('Error getting active session:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to retrieve active session',
      message: error.message,
    });
  }
});

/**
 * POST /api/test/answer
 * Submit an answer to a question
 */
router.post('/answer', async (req: AuthenticatedRequest, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        error: 'Unauthorized',
      });
    }

    const { sessionId, questionId, selectedOptionId } = req.body;

    // Validation
    if (!sessionId || !questionId || !selectedOptionId) {
      return res.status(400).json({
        success: false,
        error: 'Validation error',
        message: 'sessionId, questionId, and selectedOptionId are required',
      });
    }

    const answer = await testService.submitAnswer(
      sessionId,
      questionId,
      selectedOptionId,
      req.user.id
    );

    res.json({
      success: true,
      data: {
        id: answer.id,
        questionId: answer.question_id,
        answered: true,
      },
      message: 'Answer submitted successfully',
    });
  } catch (error: any) {
    console.error('Error submitting answer:', error);

    if (error.message.includes('not found') || error.message.includes('Invalid')) {
      return res.status(404).json({
        success: false,
        error: 'Not found',
        message: error.message,
      });
    }

    if (error.message.includes('Unauthorized')) {
      return res.status(403).json({
        success: false,
        error: 'Forbidden',
        message: error.message,
      });
    }

    res.status(500).json({
      success: false,
      error: 'Failed to submit answer',
      message: error.message,
    });
  }
});

/**
 * POST /api/test/complete
 * Complete a test session
 */
router.post('/complete', async (req: AuthenticatedRequest, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        error: 'Unauthorized',
      });
    }

    const { sessionId } = req.body;

    if (!sessionId) {
      return res.status(400).json({
        success: false,
        error: 'Validation error',
        message: 'sessionId is required',
      });
    }

    const completedSession = await testSessionService.completeSession(sessionId, req.user.id);

    res.json({
      success: true,
      data: {
        session: completedSession,
      },
      message: 'Test completed successfully',
    });
  } catch (error: any) {
    console.error('Error completing test:', error);

    if (error.message.includes('not found')) {
      return res.status(404).json({
        success: false,
        error: 'Not found',
        message: error.message,
      });
    }

    if (error.message.includes('Unauthorized')) {
      return res.status(403).json({
        success: false,
        error: 'Forbidden',
        message: error.message,
      });
    }

    res.status(500).json({
      success: false,
      error: 'Failed to complete test',
      message: error.message,
    });
  }
});

/**
 * GET /api/test/results/:sessionId
 * Get detailed results for a completed test
 */
router.get('/results/:sessionId', async (req: AuthenticatedRequest, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        error: 'Unauthorized',
      });
    }

    const { sessionId } = req.params;

    const results = await testService.getSessionResults(sessionId, req.user.id);

    res.json({
      success: true,
      data: results,
    });
  } catch (error: any) {
    console.error('Error getting results:', error);

    if (error.message.includes('not found')) {
      return res.status(404).json({
        success: false,
        error: 'Not found',
        message: error.message,
      });
    }

    if (error.message.includes('Unauthorized')) {
      return res.status(403).json({
        success: false,
        error: 'Forbidden',
        message: error.message,
      });
    }

    if (error.message.includes('not completed')) {
      return res.status(400).json({
        success: false,
        error: 'Bad Request',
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
 * GET /api/test/history
 * Get user's test history
 */
router.get('/history', async (req: AuthenticatedRequest, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        error: 'Unauthorized',
      });
    }

    const sessions = await testSessionService.getUserSessions(req.user.id);

    res.json({
      success: true,
      data: sessions,
      count: sessions.length,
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
 * POST /api/test/abandon
 * Abandon a test session
 */
router.post('/abandon', async (req: AuthenticatedRequest, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        error: 'Unauthorized',
      });
    }

    const { sessionId } = req.body;

    if (!sessionId) {
      return res.status(400).json({
        success: false,
        error: 'Validation error',
        message: 'sessionId is required',
      });
    }

    const abandonedSession = await testSessionService.abandonSession(sessionId, req.user.id);

    res.json({
      success: true,
      data: {
        session: abandonedSession,
      },
      message: 'Test session abandoned',
    });
  } catch (error: any) {
    console.error('Error abandoning test:', error);

    if (error.message.includes('not found')) {
      return res.status(404).json({
        success: false,
        error: 'Not found',
        message: error.message,
      });
    }

    if (error.message.includes('Unauthorized')) {
      return res.status(403).json({
        success: false,
        error: 'Forbidden',
        message: error.message,
      });
    }

    res.status(500).json({
      success: false,
      error: 'Failed to abandon test',
      message: error.message,
    });
  }
});

export default router;
