import { describe, it, expect, vi, beforeEach } from 'vitest';
import { CategoryService } from '../../services/CategoryService';
import { CategoryRepository } from '../../repositories/CategoryRepository';
import { Category, CreateCategoryDto, UpdateCategoryDto } from '../../types';

// Mock dependencies
vi.mock('../../repositories/CategoryRepository');

describe('CategoryService', () => {
  let categoryService: CategoryService;
  let mockCategoryRepository: vi.Mocked<CategoryRepository>;

  const mockCategory: Category = {
    id: 'category-123',
    name: 'Frontend',
    description: 'Frontend technologies',
    is_active: true,
    created_at: new Date(),
    updated_at: new Date()
  };

  beforeEach(() => {
    vi.clearAllMocks();
    categoryService = new CategoryService();
    mockCategoryRepository = vi.mocked(new CategoryRepository());
    (categoryService as any).categoryRepository = mockCategoryRepository;
  });

  describe('getAllCategories', () => {
    it('should return all categories', async () => {
      // Arrange
      const categories = [mockCategory];
      mockCategoryRepository.findAll.mockResolvedValue(categories);

      // Act
      const result = await categoryService.getAllCategories();

      // Assert
      expect(mockCategoryRepository.findAll).toHaveBeenCalled();
      expect(result).toEqual(categories);
    });

    it('should throw error on repository failure', async () => {
      // Arrange
      mockCategoryRepository.findAll.mockRejectedValue(new Error('Database error'));

      // Act & Assert
      await expect(categoryService.getAllCategories()).rejects.toThrow('Failed to retrieve categories');
    });
  });

  describe('getActiveCategories', () => {
    it('should return only active categories', async () => {
      // Arrange
      const activeCategories = [mockCategory];
      mockCategoryRepository.findActive.mockResolvedValue(activeCategories);

      // Act
      const result = await categoryService.getActiveCategories();

      // Assert
      expect(mockCategoryRepository.findActive).toHaveBeenCalled();
      expect(result).toEqual(activeCategories);
    });
  });

  describe('getCategoryById', () => {
    it('should return category by id', async () => {
      // Arrange
      mockCategoryRepository.findById.mockResolvedValue(mockCategory);

      // Act
      const result = await categoryService.getCategoryById('category-123');

      // Assert
      expect(mockCategoryRepository.findById).toHaveBeenCalledWith('category-123');
      expect(result).toEqual(mockCategory);
    });

    it('should return null if category not found', async () => {
      // Arrange
      mockCategoryRepository.findById.mockResolvedValue(null);

      // Act
      const result = await categoryService.getCategoryById('non-existent');

      // Assert
      expect(result).toBeNull();
    });
  });

  describe('createCategory', () => {
    const createDto: CreateCategoryDto = {
      name: 'Backend',
      description: 'Backend technologies'
    };

    it('should create a new category successfully', async () => {
      // Arrange
      mockCategoryRepository.findByName.mockResolvedValue(null);
      mockCategoryRepository.create.mockResolvedValue(mockCategory);

      // Act
      const result = await categoryService.createCategory(createDto);

      // Assert
      expect(mockCategoryRepository.findByName).toHaveBeenCalledWith(createDto.name);
      expect(mockCategoryRepository.create).toHaveBeenCalledWith({
        name: createDto.name,
        description: createDto.description,
        is_active: true
      });
      expect(result).toEqual(mockCategory);
    });

    it('should throw error if name is empty', async () => {
      // Arrange
      const invalidDto = { name: '', description: 'Test' };

      // Act & Assert
      await expect(categoryService.createCategory(invalidDto)).rejects.toThrow('Category name is required');
      expect(mockCategoryRepository.create).not.toHaveBeenCalled();
    });

    it('should throw error if category name already exists', async () => {
      // Arrange
      mockCategoryRepository.findByName.mockResolvedValue(mockCategory);

      // Act & Assert
      await expect(categoryService.createCategory(createDto)).rejects.toThrow('Category with this name already exists');
      expect(mockCategoryRepository.create).not.toHaveBeenCalled();
    });
  });

  describe('updateCategory', () => {
    const updateDto: UpdateCategoryDto = {
      name: 'Updated Frontend',
      description: 'Updated description'
    };

    it('should update category successfully', async () => {
      // Arrange
      mockCategoryRepository.findById.mockResolvedValue(mockCategory);
      mockCategoryRepository.findByName.mockResolvedValue(null);
      mockCategoryRepository.update.mockResolvedValue({ ...mockCategory, ...updateDto });

      // Act
      const result = await categoryService.updateCategory('category-123', updateDto);

      // Assert
      expect(mockCategoryRepository.findById).toHaveBeenCalledWith('category-123');
      expect(mockCategoryRepository.update).toHaveBeenCalled();
      expect(result.name).toBe(updateDto.name);
    });

    it('should throw error if category not found', async () => {
      // Arrange
      mockCategoryRepository.findById.mockResolvedValue(null);

      // Act & Assert
      await expect(categoryService.updateCategory('non-existent', updateDto)).rejects.toThrow('Category not found');
    });

    it('should throw error if new name already exists', async () => {
      // Arrange
      const anotherCategory = { ...mockCategory, id: 'another-123', name: 'Another' };
      mockCategoryRepository.findById.mockResolvedValue(mockCategory);
      mockCategoryRepository.findByName.mockResolvedValue(anotherCategory);

      // Act & Assert
      await expect(categoryService.updateCategory('category-123', updateDto)).rejects.toThrow('Category with this name already exists');
    });
  });

  describe('deleteCategory', () => {
    it('should delete category successfully', async () => {
      // Arrange
      mockCategoryRepository.findById.mockResolvedValue(mockCategory);
      mockCategoryRepository.delete.mockResolvedValue(true);

      // Act
      const result = await categoryService.deleteCategory('category-123');

      // Assert
      expect(mockCategoryRepository.findById).toHaveBeenCalledWith('category-123');
      expect(mockCategoryRepository.delete).toHaveBeenCalledWith('category-123');
      expect(result).toBe(true);
    });

    it('should throw error if category not found', async () => {
      // Arrange
      mockCategoryRepository.findById.mockResolvedValue(null);

      // Act & Assert
      await expect(categoryService.deleteCategory('non-existent')).rejects.toThrow('Category not found');
    });
  });

  describe('toggleCategoryStatus', () => {
    it('should toggle category status from active to inactive', async () => {
      // Arrange
      mockCategoryRepository.findById.mockResolvedValue(mockCategory);
      mockCategoryRepository.update.mockResolvedValue({ ...mockCategory, is_active: false });

      // Act
      const result = await categoryService.toggleCategoryStatus('category-123');

      // Assert
      expect(mockCategoryRepository.update).toHaveBeenCalledWith('category-123', { is_active: false });
      expect(result.is_active).toBe(false);
    });

    it('should toggle category status from inactive to active', async () => {
      // Arrange
      const inactiveCategory = { ...mockCategory, is_active: false };
      mockCategoryRepository.findById.mockResolvedValue(inactiveCategory);
      mockCategoryRepository.update.mockResolvedValue({ ...inactiveCategory, is_active: true });

      // Act
      const result = await categoryService.toggleCategoryStatus('category-123');

      // Assert
      expect(mockCategoryRepository.update).toHaveBeenCalledWith('category-123', { is_active: true });
      expect(result.is_active).toBe(true);
    });

    it('should throw error if category not found', async () => {
      // Arrange
      mockCategoryRepository.findById.mockResolvedValue(null);

      // Act & Assert
      await expect(categoryService.toggleCategoryStatus('non-existent')).rejects.toThrow('Category not found');
    });
  });
});
