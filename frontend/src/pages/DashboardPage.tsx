import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { apiClient } from '../services/api';
import type { UserStatistics, TestSession } from '../types';
import './DashboardPage.css';

export const DashboardPage: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [statistics, setStatistics] = useState<UserStatistics | null>(null);
  const [inProgressSession, setInProgressSession] = useState<TestSession | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (user?.role === 'examinee') {
      loadExamineeData();
    } else {
      setIsLoading(false);
    }
  }, [user]);

  const loadExamineeData = async () => {
    try {
      const [stats, history] = await Promise.all([
        apiClient.getMyStatistics(),
        apiClient.getTestHistory(),
      ]);
      setStatistics(stats);
      const inProgress = history.find(s => s.status === 'in_progress');
      setInProgressSession(inProgress || null);
    } catch (err) {
      console.error('Failed to load statistics:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleStartTest = () => {
    navigate('/test');
  };

  return (
    <div className="dashboard">
      <h1>ダッシュボード</h1>
      <p className="welcome-message">ようこそ、{user?.name}さん！</p>

      {user?.role === 'examinee' ? (
        <>
          {!isLoading && statistics && (
            <div className="stats-overview">
              <div className="stat-card">
                <div className="stat-label">受験回数</div>
                <div className="stat-value">{statistics.completedTests}</div>
              </div>
              <div className="stat-card">
                <div className="stat-label">平均スコア</div>
                <div className="stat-value">{statistics.averageScore.toFixed(1)}%</div>
              </div>
              <div className="stat-card">
                <div className="stat-label">最高スコア</div>
                <div className="stat-value">{statistics.bestScore.toFixed(1)}%</div>
              </div>
            </div>
          )}

          {inProgressSession && (
            <div className="resume-test-banner">
              <div className="banner-content">
                <h3>進行中のテストがあります</h3>
                <p>開始時刻: {new Date(inProgressSession.started_at).toLocaleString('ja-JP')}</p>
              </div>
              <button onClick={handleStartTest} className="btn-resume-test">
                テストを再開
              </button>
            </div>
          )}

          <div className="dashboard-cards">
            <Link to="/test" className="dashboard-card">
              <div className="card-icon">📝</div>
              <h2>テスト受験</h2>
              <p>新しいテストを開始するか、進行中のテストを再開します</p>
            </Link>

            <Link to="/history" className="dashboard-card">
              <div className="card-icon">📊</div>
              <h2>受験履歴</h2>
              <p>過去のテスト結果と統計情報を確認します</p>
            </Link>

            <Link to="/statistics" className="dashboard-card">
              <div className="card-icon">📈</div>
              <h2>統計情報</h2>
              <p>カテゴリ別の成績と傾向を確認します</p>
            </Link>
          </div>
        </>
      ) : (
        <div className="dashboard-cards">
          <Link to="/admin/questions" className="dashboard-card">
            <h2>問題管理</h2>
            <p>問題の作成、編集、削除を行います</p>
          </Link>

          <Link to="/admin/results" className="dashboard-card">
            <h2>結果管理</h2>
            <p>全ユーザーの結果とシステム統計を確認します</p>
          </Link>

          <Link to="/admin/categories" className="dashboard-card">
            <h2>カテゴリ管理</h2>
            <p>カテゴリの管理を行います</p>
          </Link>
        </div>
      )}
    </div>
  );
};
