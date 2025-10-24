import express, { Request, Response } from 'express';
import { CategoryService } from '../../services/CategoryService';
import authMiddleware, { requireAdmin } from '../../middleware/auth';
import { CreateCategoryDto, UpdateCategoryDto } from '../../types';

const router = express.Router();
const categoryService = new CategoryService();

// All routes require admin authentication
router.use(authMiddleware);
router.use(requireAdmin);

/**
 * GET /api/admin/categories
 * Get all categories (including inactive)
 */
router.get('/', async (req: Request, res: Response) => {
  try {
    const categories = await categoryService.getAllCategories();
    res.json({
      success: true,
      data: categories,
      count: categories.length,
    });
  } catch (error: any) {
    console.error('Error fetching categories:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch categories',
      message: error.message,
    });
  }
});

/**
 * GET /api/admin/categories/active
 * Get only active categories
 */
router.get('/active', async (req: Request, res: Response) => {
  try {
    const categories = await categoryService.getActiveCategories();
    res.json({
      success: true,
      data: categories,
      count: categories.length,
    });
  } catch (error: any) {
    console.error('Error fetching active categories:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch active categories',
      message: error.message,
    });
  }
});

/**
 * GET /api/admin/categories/:id
 * Get a specific category by ID
 */
router.get('/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const category = await categoryService.getCategoryById(id);

    if (!category) {
      return res.status(404).json({
        success: false,
        error: 'Category not found',
      });
    }

    res.json({
      success: true,
      data: category,
    });
  } catch (error: any) {
    console.error('Error fetching category:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch category',
      message: error.message,
    });
  }
});

/**
 * POST /api/admin/categories
 * Create a new category
 */
router.post('/', async (req: Request, res: Response) => {
  try {
    const categoryData: CreateCategoryDto = req.body;

    // Validation
    if (!categoryData.name || categoryData.name.trim() === '') {
      return res.status(400).json({
        success: false,
        error: 'Validation error',
        message: 'Category name is required',
      });
    }

    const category = await categoryService.createCategory(categoryData);

    res.status(201).json({
      success: true,
      data: category,
      message: 'Category created successfully',
    });
  } catch (error: any) {
    console.error('Error creating category:', error);

    if (error.message.includes('already exists')) {
      return res.status(409).json({
        success: false,
        error: 'Conflict',
        message: error.message,
      });
    }

    res.status(500).json({
      success: false,
      error: 'Failed to create category',
      message: error.message,
    });
  }
});

/**
 * PUT /api/admin/categories/:id
 * Update a category
 */
router.put('/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const updateData: UpdateCategoryDto = req.body;

    const category = await categoryService.updateCategory(id, updateData);

    res.json({
      success: true,
      data: category,
      message: 'Category updated successfully',
    });
  } catch (error: any) {
    console.error('Error updating category:', error);

    if (error.message === 'Category not found') {
      return res.status(404).json({
        success: false,
        error: 'Category not found',
      });
    }

    if (error.message.includes('already exists')) {
      return res.status(409).json({
        success: false,
        error: 'Conflict',
        message: error.message,
      });
    }

    res.status(500).json({
      success: false,
      error: 'Failed to update category',
      message: error.message,
    });
  }
});

/**
 * DELETE /api/admin/categories/:id
 * Delete a category
 */
router.delete('/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const success = await categoryService.deleteCategory(id);

    if (!success) {
      return res.status(404).json({
        success: false,
        error: 'Category not found',
      });
    }

    res.json({
      success: true,
      message: 'Category deleted successfully',
    });
  } catch (error: any) {
    console.error('Error deleting category:', error);

    if (error.message === 'Category not found') {
      return res.status(404).json({
        success: false,
        error: 'Category not found',
      });
    }

    res.status(500).json({
      success: false,
      error: 'Failed to delete category',
      message: error.message,
    });
  }
});

/**
 * PATCH /api/admin/categories/:id/toggle
 * Toggle category active status
 */
router.patch('/:id/toggle', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const category = await categoryService.toggleCategoryStatus(id);

    res.json({
      success: true,
      data: category,
      message: `Category ${category.is_active ? 'activated' : 'deactivated'} successfully`,
    });
  } catch (error: any) {
    console.error('Error toggling category status:', error);

    if (error.message === 'Category not found') {
      return res.status(404).json({
        success: false,
        error: 'Category not found',
      });
    }

    res.status(500).json({
      success: false,
      error: 'Failed to toggle category status',
      message: error.message,
    });
  }
});

export default router;
