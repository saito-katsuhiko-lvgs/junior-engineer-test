import { CategoryRepository } from '../repositories/CategoryRepository';
import { Category, CreateCategoryDto, UpdateCategoryDto } from '../types';

export class CategoryService {
  private categoryRepository: CategoryRepository;

  constructor() {
    this.categoryRepository = new CategoryRepository();
  }

  async getAllCategories(): Promise<Category[]> {
    try {
      return await this.categoryRepository.findAll();
    } catch (error) {
      console.error('Error getting all categories:', error);
      throw new Error('Failed to retrieve categories');
    }
  }

  async getActiveCategories(): Promise<Category[]> {
    try {
      return await this.categoryRepository.findActive();
    } catch (error) {
      console.error('Error getting active categories:', error);
      throw new Error('Failed to retrieve active categories');
    }
  }

  async getCategoryById(id: string): Promise<Category | null> {
    try {
      const category = await this.categoryRepository.findById(id);
      if (!category) {
        return null;
      }
      return category;
    } catch (error) {
      console.error('Error getting category by id:', error);
      throw new Error('Failed to retrieve category');
    }
  }

  async createCategory(data: CreateCategoryDto): Promise<Category> {
    try {
      // Validate required fields
      if (!data.name || data.name.trim() === '') {
        throw new Error('Category name is required');
      }

      // Check if category with same name already exists
      const existingCategory = await this.categoryRepository.findByName(data.name);
      if (existingCategory) {
        throw new Error('Category with this name already exists');
      }

      const categoryData: Partial<Category> = {
        name: data.name.trim(),
        description: data.description?.trim(),
        is_active: true,
      };

      return await this.categoryRepository.create(categoryData);
    } catch (error) {
      console.error('Error creating category:', error);
      throw error;
    }
  }

  async updateCategory(id: string, data: UpdateCategoryDto): Promise<Category> {
    try {
      // Check if category exists
      const existingCategory = await this.categoryRepository.findById(id);
      if (!existingCategory) {
        throw new Error('Category not found');
      }

      // If name is being updated, check for duplicates
      if (data.name && data.name !== existingCategory.name) {
        const duplicateCategory = await this.categoryRepository.findByName(data.name);
        if (duplicateCategory) {
          throw new Error('Category with this name already exists');
        }
      }

      const updateData: Partial<Category> = {};
      if (data.name !== undefined) updateData.name = data.name.trim();
      if (data.description !== undefined) updateData.description = data.description?.trim();
      if (data.is_active !== undefined) updateData.is_active = data.is_active;

      const updatedCategory = await this.categoryRepository.update(id, updateData);
      if (!updatedCategory) {
        throw new Error('Failed to update category');
      }

      return updatedCategory;
    } catch (error) {
      console.error('Error updating category:', error);
      throw error;
    }
  }

  async deleteCategory(id: string): Promise<boolean> {
    try {
      // Check if category exists
      const category = await this.categoryRepository.findById(id);
      if (!category) {
        throw new Error('Category not found');
      }

      return await this.categoryRepository.delete(id);
    } catch (error) {
      console.error('Error deleting category:', error);
      throw error;
    }
  }

  async toggleCategoryStatus(id: string): Promise<Category> {
    try {
      const category = await this.categoryRepository.findById(id);
      if (!category) {
        throw new Error('Category not found');
      }

      const updatedCategory = await this.categoryRepository.update(id, {
        is_active: !category.is_active,
      });

      if (!updatedCategory) {
        throw new Error('Failed to toggle category status');
      }

      return updatedCategory;
    } catch (error) {
      console.error('Error toggling category status:', error);
      throw error;
    }
  }
}
