import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiClient } from '../services/api';
import type { TestSession, TestQuestion } from '../types';
import './TestTakingPage.css';

interface QuestionWithAnswer extends TestQuestion {
  selectedOptionId?: string;
}

export const TestTakingPage: React.FC = () => {
  const navigate = useNavigate();
  const [session, setSession] = useState<TestSession | null>(null);
  const [questions, setQuestions] = useState<QuestionWithAnswer[]>([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    initializeTest();
  }, []);

  const initializeTest = async () => {
    try {
      setIsLoading(true);

      // Check for existing in-progress session
      const history = await apiClient.getTestHistory();
      const inProgressSession = history.find(s => s.status === 'in_progress');

      let currentSession: TestSession;
      let testQuestions: TestQuestion[];

      if (inProgressSession) {
        // Resume existing session
        currentSession = inProgressSession;
        const testData = await apiClient.getTestQuestions(currentSession.id);
        testQuestions = testData.questions;
      } else {
        // Start new session
        const startData = await apiClient.startTest();
        currentSession = startData.session;
        testQuestions = startData.questions;
      }

      setSession(currentSession);

      // Load answers
      const answers = await apiClient.getSessionAnswers(currentSession.id);

      // Merge answers with questions
      const questionsWithAnswers: QuestionWithAnswer[] = testQuestions.map(q => ({
        ...q,
        selectedOptionId: answers.find((a: any) => a.question_id === q.id)?.selected_option_id,
      }));

      setQuestions(questionsWithAnswers);
      setError('');
    } catch (err: any) {
      setError(err.response?.data?.message || 'テストの読み込みに失敗しました');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleAnswerSelect = async (optionId: string) => {
    if (!session || isSubmitting) return;

    const currentQuestion = questions[currentQuestionIndex];

    try {
      setIsSubmitting(true);

      await apiClient.submitAnswer({
        sessionId: session.id,
        questionId: currentQuestion.id,
        selectedOptionId: optionId,
      });

      // Update local state
      const updatedQuestions = [...questions];
      updatedQuestions[currentQuestionIndex].selectedOptionId = optionId;
      setQuestions(updatedQuestions);

      setError('');
    } catch (err: any) {
      setError('回答の保存に失敗しました');
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleNext = () => {
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    }
  };

  const handlePrevious = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(currentQuestionIndex - 1);
    }
  };

  const handleQuestionJump = (index: number) => {
    setCurrentQuestionIndex(index);
  };

  const handleAbandon = async () => {
    if (!session) return;

    if (!window.confirm('テストを中断しますか？後で再開できます。')) {
      return;
    }

    try {
      await apiClient.abandonTest(session.id);
      navigate('/dashboard');
    } catch (err: any) {
      setError('中断に失敗しました');
      console.error(err);
    }
  };

  const handleComplete = async () => {
    if (!session) return;

    const unansweredCount = questions.filter(q => !q.selectedOptionId).length;

    if (unansweredCount > 0) {
      if (!window.confirm(`${unansweredCount}問未回答です。このまま完了しますか？`)) {
        return;
      }
    }

    try {
      setIsLoading(true);
      const result = await apiClient.completeTest(session.id);
      navigate(`/results/${result.id}`);
    } catch (err: any) {
      setError('完了処理に失敗しました');
      console.error(err);
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return <div className="loading">読み込み中...</div>;
  }

  if (!session || questions.length === 0) {
    return (
      <div className="test-error">
        <p>テストを開始できませんでした</p>
        {error && <p className="error-message">{error}</p>}
        <button onClick={() => navigate('/dashboard')} className="btn-primary">
          ダッシュボードに戻る
        </button>
      </div>
    );
  }

  const currentQuestion = questions[currentQuestionIndex];
  const answeredCount = questions.filter(q => q.selectedOptionId).length;
  const progress = (answeredCount / questions.length) * 100;

  return (
    <div className="test-taking-page">
      <div className="test-header">
        <div className="test-title">
          <h1>ジュニアエンジニア試験</h1>
          <p className="test-meta">
            開始時刻: {new Date(session.started_at).toLocaleString('ja-JP')}
          </p>
        </div>
        <button onClick={handleAbandon} className="btn-abandon">
          中断
        </button>
      </div>

      {error && <div className="error-message">{error}</div>}

      <div className="progress-section">
        <div className="progress-bar-container">
          <div className="progress-bar" style={{ width: `${progress}%` }}></div>
        </div>
        <div className="progress-text">
          {answeredCount} / {questions.length} 問回答済み
        </div>
      </div>

      <div className="test-content">
        <div className="question-navigation">
          <h3>問題一覧</h3>
          <div className="question-grid">
            {questions.map((q, index) => (
              <button
                key={q.id}
                className={`question-nav-item ${
                  index === currentQuestionIndex ? 'active' : ''
                } ${q.selectedOptionId ? 'answered' : ''}`}
                onClick={() => handleQuestionJump(index)}
              >
                {index + 1}
              </button>
            ))}
          </div>
        </div>

        <div className="question-area">
          <div className="question-header">
            <h2>問題 {currentQuestionIndex + 1}</h2>
          </div>

          <div className="question-text">
            {currentQuestion.question_text}
          </div>

          <div className="options-list">
            {currentQuestion.options.map((option) => (
              <label
                key={option.id}
                className={`option-item ${
                  currentQuestion.selectedOptionId === option.id ? 'selected' : ''
                }`}
              >
                <input
                  type="radio"
                  name={`question-${currentQuestion.id}`}
                  value={option.id}
                  checked={currentQuestion.selectedOptionId === option.id}
                  onChange={() => handleAnswerSelect(option.id)}
                  disabled={isSubmitting}
                />
                <span className="option-text">{option.option_text}</span>
              </label>
            ))}
          </div>

          <div className="question-controls">
            <button
              onClick={handlePrevious}
              disabled={currentQuestionIndex === 0}
              className="btn-secondary"
            >
              ← 前の問題
            </button>

            {currentQuestionIndex < questions.length - 1 ? (
              <button onClick={handleNext} className="btn-primary">
                次の問題 →
              </button>
            ) : (
              <button onClick={handleComplete} className="btn-complete">
                テストを完了
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
