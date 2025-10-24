import express, { Request, Response } from 'express';
import { QuestionService } from '../../services/QuestionService';
import authMiddleware, { requireAdmin } from '../../middleware/auth';
import { CreateQuestionDto, UpdateQuestionDto, CreateQuestionOptionDto } from '../../types';

const router = express.Router();
const questionService = new QuestionService();

// All routes require admin authentication
router.use(authMiddleware);
router.use(requireAdmin);

/**
 * GET /api/admin/questions
 * Get all questions
 */
router.get('/', async (req: Request, res: Response) => {
  try {
    const { category_id } = req.query;

    let questions;
    if (category_id && typeof category_id === 'string') {
      questions = await questionService.getQuestionsByCategory(category_id);
    } else {
      questions = await questionService.getAllQuestions();
    }

    res.json({
      success: true,
      data: questions,
      count: questions.length,
    });
  } catch (error: any) {
    console.error('Error fetching questions:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch questions',
      message: error.message,
    });
  }
});

/**
 * GET /api/admin/questions/:id
 * Get a specific question with options
 */
router.get('/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const result = await questionService.getQuestionWithOptions(id);

    if (!result) {
      return res.status(404).json({
        success: false,
        error: 'Question not found',
      });
    }

    res.json({
      success: true,
      data: result,
    });
  } catch (error: any) {
    console.error('Error fetching question:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch question',
      message: error.message,
    });
  }
});

/**
 * POST /api/admin/questions
 * Create a new question with options
 */
router.post('/', async (req: Request, res: Response) => {
  try {
    const questionData: CreateQuestionDto = req.body;

    // Validation
    if (!questionData.category_id || questionData.category_id.trim() === '') {
      return res.status(400).json({
        success: false,
        error: 'Validation error',
        message: 'Category ID is required',
      });
    }

    if (!questionData.question_text || questionData.question_text.trim() === '') {
      return res.status(400).json({
        success: false,
        error: 'Validation error',
        message: 'Question text is required',
      });
    }

    if (!questionData.options || questionData.options.length < 2) {
      return res.status(400).json({
        success: false,
        error: 'Validation error',
        message: 'At least 2 options are required',
      });
    }

    const correctOptionsCount = questionData.options.filter(opt => opt.is_correct).length;
    if (correctOptionsCount !== 1) {
      return res.status(400).json({
        success: false,
        error: 'Validation error',
        message: 'Exactly one option must be marked as correct',
      });
    }

    const result = await questionService.createQuestion(questionData);

    res.status(201).json({
      success: true,
      data: result,
      message: 'Question created successfully',
    });
  } catch (error: any) {
    console.error('Error creating question:', error);

    if (error.message.includes('not found') || error.message.includes('Category')) {
      return res.status(404).json({
        success: false,
        error: 'Not found',
        message: error.message,
      });
    }

    res.status(500).json({
      success: false,
      error: 'Failed to create question',
      message: error.message,
    });
  }
});

/**
 * PUT /api/admin/questions/:id
 * Update a question (without options)
 */
router.put('/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const updateData: UpdateQuestionDto = req.body;

    const question = await questionService.updateQuestion(id, updateData);

    res.json({
      success: true,
      data: question,
      message: 'Question updated successfully',
    });
  } catch (error: any) {
    console.error('Error updating question:', error);

    if (error.message === 'Question not found' || error.message === 'Category not found') {
      return res.status(404).json({
        success: false,
        error: 'Not found',
        message: error.message,
      });
    }

    res.status(500).json({
      success: false,
      error: 'Failed to update question',
      message: error.message,
    });
  }
});

/**
 * PUT /api/admin/questions/:id/options
 * Update question options
 */
router.put('/:id/options', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const options: CreateQuestionOptionDto[] = req.body.options;

    if (!options || options.length < 2) {
      return res.status(400).json({
        success: false,
        error: 'Validation error',
        message: 'At least 2 options are required',
      });
    }

    const correctOptionsCount = options.filter(opt => opt.is_correct).length;
    if (correctOptionsCount !== 1) {
      return res.status(400).json({
        success: false,
        error: 'Validation error',
        message: 'Exactly one option must be marked as correct',
      });
    }

    const updatedOptions = await questionService.updateQuestionOptions(id, options);

    res.json({
      success: true,
      data: updatedOptions,
      message: 'Question options updated successfully',
    });
  } catch (error: any) {
    console.error('Error updating question options:', error);

    if (error.message === 'Question not found') {
      return res.status(404).json({
        success: false,
        error: 'Question not found',
      });
    }

    res.status(500).json({
      success: false,
      error: 'Failed to update question options',
      message: error.message,
    });
  }
});

/**
 * DELETE /api/admin/questions/:id
 * Delete a question
 */
router.delete('/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const success = await questionService.deleteQuestion(id);

    if (!success) {
      return res.status(404).json({
        success: false,
        error: 'Question not found',
      });
    }

    res.json({
      success: true,
      message: 'Question deleted successfully',
    });
  } catch (error: any) {
    console.error('Error deleting question:', error);

    if (error.message === 'Question not found') {
      return res.status(404).json({
        success: false,
        error: 'Question not found',
      });
    }

    res.status(500).json({
      success: false,
      error: 'Failed to delete question',
      message: error.message,
    });
  }
});

/**
 * PATCH /api/admin/questions/:id/toggle
 * Toggle question active status
 */
router.patch('/:id/toggle', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const question = await questionService.toggleQuestionStatus(id);

    res.json({
      success: true,
      data: question,
      message: `Question ${question.is_active ? 'activated' : 'deactivated'} successfully`,
    });
  } catch (error: any) {
    console.error('Error toggling question status:', error);

    if (error.message === 'Question not found') {
      return res.status(404).json({
        success: false,
        error: 'Question not found',
      });
    }

    res.status(500).json({
      success: false,
      error: 'Failed to toggle question status',
      message: error.message,
    });
  }
});

export default router;
