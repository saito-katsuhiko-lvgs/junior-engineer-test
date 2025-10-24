import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { apiClient } from '../services/api';
import type { SessionResults } from '../types';
import './MyResultsPage.css';

export const MyResultsPage: React.FC = () => {
  const { sessionId } = useParams<{ sessionId: string }>();
  const navigate = useNavigate();
  const [results, setResults] = useState<SessionResults | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (sessionId) {
      loadResults();
    }
  }, [sessionId]);

  const loadResults = async () => {
    if (!sessionId) return;

    try {
      setIsLoading(true);
      const data = await apiClient.getSessionResults(sessionId);
      setResults(data);
      setError('');
    } catch (err: any) {
      setError('結果の読み込みに失敗しました');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return <div className="loading">読み込み中...</div>;
  }

  if (error || !results) {
    return (
      <div className="results-error">
        <p>{error || '結果が見つかりませんでした'}</p>
        <button onClick={() => navigate('/dashboard')} className="btn-primary">
          ダッシュボードに戻る
        </button>
      </div>
    );
  }

  const getScoreClass = (score: number) => {
    if (score >= 80) return 'excellent';
    if (score >= 60) return 'good';
    if (score >= 40) return 'fair';
    return 'poor';
  };

  return (
    <div className="my-results-page">
      <div className="page-header">
        <h1>テスト結果</h1>
        <button onClick={() => navigate('/history')} className="btn-secondary">
          受験履歴を見る
        </button>
      </div>

      <div className="results-summary">
        <div className="summary-card total-score">
          <div className="card-label">総合スコア</div>
          <div className={`card-value ${getScoreClass(results.summary.overallScore)}`}>
            {results.summary.overallScore.toFixed(1)}%
          </div>
          <div className="card-details">
            {results.summary.totalCorrect} / {results.summary.totalQuestions} 問正解
          </div>
        </div>

        <div className="summary-card">
          <div className="card-label">正解数</div>
          <div className="card-value correct">{results.summary.totalCorrect}</div>
        </div>

        <div className="summary-card">
          <div className="card-label">不正解数</div>
          <div className="card-value incorrect">{results.summary.totalIncorrect}</div>
        </div>

        <div className="summary-card">
          <div className="card-label">完了日時</div>
          <div className="card-value-small">
            {results.session.completedAt
              ? new Date(results.session.completedAt).toLocaleString('ja-JP')
              : '-'}
          </div>
        </div>
      </div>

      <div className="category-breakdown">
        <h2>カテゴリ別成績</h2>
        <div className="category-grid">
          {results.categoryScores.map((category) => (
            <div key={category.categoryId} className="category-card">
              <div className="category-header">
                <h3>{category.categoryName}</h3>
                <span className={`score-badge ${getScoreClass(category.score)}`}>
                  {category.score.toFixed(1)}%
                </span>
              </div>
              <div className="category-stats">
                <div className="stat-item">
                  <span className="stat-label">正解</span>
                  <span className="stat-value">{category.correctAnswers}</span>
                </div>
                <div className="stat-separator">/</div>
                <div className="stat-item">
                  <span className="stat-label">全体</span>
                  <span className="stat-value">{category.totalQuestions}</span>
                </div>
              </div>
              <div className="category-progress">
                <div
                  className="category-progress-bar"
                  style={{ width: `${category.score}%` }}
                ></div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="result-actions">
        <button onClick={() => navigate('/test')} className="btn-primary">
          新しいテストを受ける
        </button>
        <button onClick={() => navigate('/dashboard')} className="btn-secondary">
          ダッシュボードに戻る
        </button>
      </div>
    </div>
  );
};
