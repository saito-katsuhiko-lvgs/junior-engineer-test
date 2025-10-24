import React, { useState, useEffect } from 'react';
import { apiClient } from '../../services/api';
import type { Category } from '../../types';
import './CategoryManagement.css';

export const CategoryManagement: React.FC = () => {
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [formData, setFormData] = useState({ name: '', description: '' });
  const [formError, setFormError] = useState('');

  useEffect(() => {
    loadCategories();
  }, []);

  const loadCategories = async () => {
    try {
      setIsLoading(true);
      const data = await apiClient.getCategories();
      setCategories(data);
      setError('');
    } catch (err: any) {
      setError('カテゴリの読み込みに失敗しました');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('このカテゴリを削除してもよろしいですか？関連する問題も削除されます。')) {
      return;
    }

    try {
      await apiClient.deleteCategory(id);
      await loadCategories();
    } catch (err: any) {
      setError('削除に失敗しました');
      console.error(err);
    }
  };

  const handleEdit = (category: Category) => {
    setEditingCategory(category);
    setFormData({
      name: category.name,
      description: category.description || '',
    });
    setShowForm(true);
  };

  const handleNewCategory = () => {
    setEditingCategory(null);
    setFormData({ name: '', description: '' });
    setShowForm(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (!formData.name.trim()) {
      setFormError('カテゴリ名を入力してください');
      return;
    }

    try {
      if (editingCategory) {
        await apiClient.updateCategory(editingCategory.id, formData);
      } else {
        await apiClient.createCategory(formData);
      }
      setShowForm(false);
      await loadCategories();
    } catch (err: any) {
      setFormError(err.response?.data?.message || '保存に失敗しました');
    }
  };

  const handleToggleStatus = async (category: Category) => {
    try {
      await apiClient.updateCategory(category.id, {
        is_active: !category.is_active,
      });
      await loadCategories();
    } catch (err: any) {
      setError('ステータスの更新に失敗しました');
    }
  };

  if (isLoading) {
    return <div className="loading">読み込み中...</div>;
  }

  return (
    <div className="category-management">
      <div className="page-header">
        <h1>カテゴリ管理</h1>
        <button onClick={handleNewCategory} className="btn-primary">
          新規カテゴリ作成
        </button>
      </div>

      {error && <div className="error-message">{error}</div>}

      <div className="categories-grid">
        {categories.map((category) => (
          <div key={category.id} className="category-card">
            <div className="category-header">
              <h3>{category.name}</h3>
              <span className={`status ${category.is_active ? 'active' : 'inactive'}`}>
                {category.is_active ? '有効' : '無効'}
              </span>
            </div>
            <p className="category-description">
              {category.description || '説明なし'}
            </p>
            <div className="category-actions">
              <button onClick={() => handleEdit(category)} className="btn-edit">
                編集
              </button>
              <button
                onClick={() => handleToggleStatus(category)}
                className="btn-toggle"
              >
                {category.is_active ? '無効化' : '有効化'}
              </button>
              <button onClick={() => handleDelete(category.id)} className="btn-delete">
                削除
              </button>
            </div>
          </div>
        ))}
      </div>

      {showForm && (
        <div className="modal-overlay" onClick={() => setShowForm(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h2>{editingCategory ? 'カテゴリを編集' : '新規カテゴリ作成'}</h2>

            {formError && <div className="error-message">{formError}</div>}

            <form onSubmit={handleSubmit} className="category-form">
              <div className="form-group">
                <label htmlFor="name">カテゴリ名 *</label>
                <input
                  id="name"
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="例: フロントエンド"
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="description">説明</label>
                <textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) =>
                    setFormData({ ...formData, description: e.target.value })
                  }
                  placeholder="カテゴリの説明を入力"
                  rows={3}
                />
              </div>

              <div className="form-actions">
                <button type="submit" className="btn-primary">
                  {editingCategory ? '更新' : '作成'}
                </button>
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="btn-secondary"
                >
                  キャンセル
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
