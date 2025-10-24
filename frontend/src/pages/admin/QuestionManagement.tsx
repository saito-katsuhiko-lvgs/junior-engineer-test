import React, { useState, useEffect } from 'react';
import { apiClient } from '../../services/api';
import type { Question, QuestionOption, Category } from '../../types';
import { QuestionForm } from '../../components/QuestionForm';
import './QuestionManagement.css';

export const QuestionManagement: React.FC = () => {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingQuestion, setEditingQuestion] = useState<(Question & { options?: QuestionOption[] }) | null>(null);

  useEffect(() => {
    loadData();
  }, [selectedCategory]);

  const loadData = async () => {
    try {
      setIsLoading(true);
      const [questionsData, categoriesData] = await Promise.all([
        apiClient.getQuestions(selectedCategory || undefined),
        apiClient.getCategories(),
      ]);
      setQuestions(questionsData);
      setCategories(categoriesData);
      setError('');
    } catch (err: any) {
      setError('データの読み込みに失敗しました');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('この問題を削除してもよろしいですか？')) {
      return;
    }

    try {
      await apiClient.deleteQuestion(id);
      await loadData();
    } catch (err: any) {
      setError('削除に失敗しました');
      console.error(err);
    }
  };

  const handleEdit = async (question: Question) => {
    try {
      // Fetch question details with options
      const data = await apiClient.getQuestion(question.id);
      const questionWithOptions = {
        ...data.question,
        options: data.options,
      };
      setEditingQuestion(questionWithOptions);
      setShowForm(true);
    } catch (err: any) {
      setError('問題の詳細取得に失敗しました');
      console.error(err);
    }
  };

  const handleCloseForm = () => {
    setShowForm(false);
    setEditingQuestion(null);
    loadData();
  };

  const getCategoryName = (categoryId: string) => {
    const category = categories.find((c) => c.id === categoryId);
    return category?.name || '不明';
  };

  if (isLoading) {
    return <div className="loading">読み込み中...</div>;
  }

  return (
    <div className="question-management">
      <div className="page-header">
        <h1>問題管理</h1>
        <button onClick={() => setShowForm(true)} className="btn-primary">
          新規問題作成
        </button>
      </div>

      {error && <div className="error-message">{error}</div>}

      <div className="filters">
        <label>
          カテゴリで絞り込み:
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
          >
            <option value="">すべて</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="questions-list">
        {questions.length === 0 ? (
          <p className="no-data">問題がありません</p>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th>問題文</th>
                <th>カテゴリ</th>
                <th>状態</th>
                <th>作成日</th>
                <th>操作</th>
              </tr>
            </thead>
            <tbody>
              {questions.map((question) => (
                <tr key={question.id}>
                  <td className="question-text">{question.question_text}</td>
                  <td>{getCategoryName(question.category_id)}</td>
                  <td>
                    <span className={`status ${question.is_active ? 'active' : 'inactive'}`}>
                      {question.is_active ? '有効' : '無効'}
                    </span>
                  </td>
                  <td>{new Date(question.created_at).toLocaleDateString('ja-JP')}</td>
                  <td className="actions">
                    <button onClick={() => handleEdit(question)} className="btn-edit">
                      編集
                    </button>
                    <button onClick={() => handleDelete(question.id)} className="btn-delete">
                      削除
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {showForm && (
        <div className="modal-overlay" onClick={handleCloseForm}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <QuestionForm
              question={editingQuestion || undefined}
              onSuccess={handleCloseForm}
              onCancel={handleCloseForm}
            />
          </div>
        </div>
      )}
    </div>
  );
};
