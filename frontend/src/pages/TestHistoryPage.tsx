import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiClient } from '../services/api';
import type { TestSession } from '../types';
import './TestHistoryPage.css';

export const TestHistoryPage: React.FC = () => {
  const navigate = useNavigate();
  const [sessions, setSessions] = useState<TestSession[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    loadHistory();
  }, []);

  const loadHistory = async () => {
    try {
      setIsLoading(true);
      const data = await apiClient.getMyHistory();
      setSessions(data);
      setError('');
    } catch (err: any) {
      setError('履歴の読み込みに失敗しました');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleViewResults = (sessionId: string) => {
    navigate(`/results/${sessionId}`);
  };

  const handleResumeTest = () => {
    navigate('/test');
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'completed':
        return '完了';
      case 'in_progress':
        return '進行中';
      case 'abandoned':
        return '中断';
      default:
        return status;
    }
  };

  const getStatusClass = (status: string) => {
    switch (status) {
      case 'completed':
        return 'completed';
      case 'in_progress':
        return 'in-progress';
      case 'abandoned':
        return 'abandoned';
      default:
        return '';
    }
  };

  const getScoreClass = (score: number) => {
    if (score >= 80) return 'excellent';
    if (score >= 60) return 'good';
    if (score >= 40) return 'fair';
    return 'poor';
  };

  if (isLoading) {
    return <div className="loading">読み込み中...</div>;
  }

  return (
    <div className="test-history-page">
      <div className="page-header">
        <h1>受験履歴</h1>
        <button onClick={() => navigate('/test')} className="btn-primary">
          新しいテストを受ける
        </button>
      </div>

      {error && <div className="error-message">{error}</div>}

      {sessions.length === 0 ? (
        <div className="no-history">
          <p>まだテストを受けていません</p>
          <button onClick={() => navigate('/test')} className="btn-primary">
            最初のテストを受ける
          </button>
        </div>
      ) : (
        <div className="history-list">
          {sessions.map((session) => (
            <div key={session.id} className="history-card">
              <div className="history-header">
                <div className="history-date">
                  <div className="date-label">開始日時</div>
                  <div className="date-value">
                    {new Date(session.started_at).toLocaleString('ja-JP')}
                  </div>
                </div>
                <span className={`status-badge ${getStatusClass(session.status)}`}>
                  {getStatusLabel(session.status)}
                </span>
              </div>

              {session.status === 'completed' && (
                <div className="history-score">
                  <div className="score-label">総合スコア</div>
                  <div className={`score-value ${getScoreClass(session.total_score || 0)}`}>
                    {session.total_score?.toFixed(1)}%
                  </div>
                </div>
              )}

              {session.completed_at && (
                <div className="history-meta">
                  完了日時: {new Date(session.completed_at).toLocaleString('ja-JP')}
                </div>
              )}

              <div className="history-actions">
                {session.status === 'completed' && (
                  <button
                    onClick={() => handleViewResults(session.id)}
                    className="btn-view-results"
                  >
                    詳細を見る
                  </button>
                )}
                {session.status === 'in_progress' && (
                  <button
                    onClick={() => handleResumeTest()}
                    className="btn-resume"
                  >
                    再開する
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
