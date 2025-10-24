import React, { useState, useEffect } from 'react';
import { apiClient } from '../services/api';
import type { Question, QuestionOption, Category } from '../types';
import './QuestionForm.css';

interface QuestionFormProps {
  question?: Question & { options?: QuestionOption[] };
  onSuccess: () => void;
  onCancel: () => void;
}

interface OptionFormData {
  id?: string;
  text: string;
  is_correct: boolean;
}

export const QuestionForm: React.FC<QuestionFormProps> = ({
  question,
  onSuccess,
  onCancel,
}) => {
  const [categories, setCategories] = useState<Category[]>([]);
  const [formData, setFormData] = useState({
    question_text: question?.question_text || '',
    category_id: question?.category_id || '',
  });
  const [options, setOptions] = useState<OptionFormData[]>(
    question?.options?.map(opt => ({
      id: opt.id,
      text: opt.option_text,
      is_correct: opt.is_correct,
    })) || [
      { text: '', is_correct: true },
      { text: '', is_correct: false },
    ]
  );
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    loadCategories();
  }, []);

  const loadCategories = async () => {
    try {
      const data = await apiClient.getCategories();
      setCategories(data.filter(cat => cat.is_active));
    } catch (err) {
      console.error('Failed to load categories:', err);
    }
  };

  const handleOptionChange = (index: number, field: 'text' | 'is_correct', value: string | boolean) => {
    const newOptions = [...options];
    if (field === 'is_correct' && value === true) {
      // Ensure only one option is marked as correct
      newOptions.forEach((opt, i) => {
        opt.is_correct = i === index;
      });
    } else {
      newOptions[index] = { ...newOptions[index], [field]: value };
    }
    setOptions(newOptions);
  };

  const addOption = () => {
    setOptions([...options, { text: '', is_correct: false }]);
  };

  const removeOption = (index: number) => {
    if (options.length <= 2) {
      setError('最低2つの選択肢が必要です');
      return;
    }
    const newOptions = options.filter((_, i) => i !== index);
    // If we removed the correct answer, make the first option correct
    if (options[index].is_correct && newOptions.length > 0) {
      newOptions[0].is_correct = true;
    }
    setOptions(newOptions);
  };

  const validateForm = (): boolean => {
    setError('');

    if (!formData.question_text.trim()) {
      setError('問題文を入力してください');
      return false;
    }

    if (!formData.category_id) {
      setError('カテゴリを選択してください');
      return false;
    }

    if (options.length < 2) {
      setError('最低2つの選択肢が必要です');
      return false;
    }

    const hasEmptyOption = options.some(opt => !opt.text.trim());
    if (hasEmptyOption) {
      setError('すべての選択肢に内容を入力してください');
      return false;
    }

    const correctCount = options.filter(opt => opt.is_correct).length;
    if (correctCount !== 1) {
      setError('正解の選択肢を1つだけ選んでください');
      return false;
    }

    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);
    try {
      const payload = {
        ...formData,
        options: options.map((opt, index) => ({
          option_text: opt.text.trim(),
          is_correct: opt.is_correct,
          option_order: index + 1,
        })),
      };

      if (question) {
        await apiClient.updateQuestion(question.id, payload);
      } else {
        await apiClient.createQuestion(payload);
      }

      onSuccess();
    } catch (err: any) {
      setError(err.response?.data?.message || '保存に失敗しました');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="question-form-container">
      <h2>{question ? '問題を編集' : '新規問題作成'}</h2>

      {error && <div className="error-message">{error}</div>}

      <form onSubmit={handleSubmit} className="question-form">
        <div className="form-group">
          <label htmlFor="question_text">問題文 *</label>
          <textarea
            id="question_text"
            value={formData.question_text}
            onChange={(e) => setFormData({ ...formData, question_text: e.target.value })}
            placeholder="問題文を入力してください"
            rows={3}
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="category_id">カテゴリ *</label>
          <select
            id="category_id"
            value={formData.category_id}
            onChange={(e) => setFormData({ ...formData, category_id: e.target.value })}
            required
          >
            <option value="">カテゴリを選択</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
          </select>
        </div>

        <div className="options-section">
          <div className="options-header">
            <h3>選択肢</h3>
            <button type="button" onClick={addOption} className="btn-add-option">
              + 選択肢を追加
            </button>
          </div>

          <div className="options-list">
            {options.map((option, index) => (
              <div key={index} className="option-item">
                <div className="option-number">{index + 1}</div>
                <input
                  type="text"
                  value={option.text}
                  onChange={(e) => handleOptionChange(index, 'text', e.target.value)}
                  placeholder={`選択肢 ${index + 1}`}
                  className="option-text"
                  required
                />
                <label className="option-correct">
                  <input
                    type="radio"
                    name="correct_answer"
                    checked={option.is_correct}
                    onChange={() => handleOptionChange(index, 'is_correct', true)}
                  />
                  <span>正解</span>
                </label>
                {options.length > 2 && (
                  <button
                    type="button"
                    onClick={() => removeOption(index)}
                    className="btn-remove-option"
                    title="削除"
                  >
                    ×
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="form-actions">
          <button type="submit" className="btn-primary" disabled={isSubmitting}>
            {isSubmitting ? '保存中...' : question ? '更新' : '作成'}
          </button>
          <button type="button" onClick={onCancel} className="btn-secondary" disabled={isSubmitting}>
            キャンセル
          </button>
        </div>
      </form>
    </div>
  );
};
