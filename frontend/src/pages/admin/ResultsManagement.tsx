import React, { useState, useEffect } from 'react';
import { apiClient } from '../../services/api';
import type { UserStatistics } from '../../types';
import './ResultsManagement.css';

export const ResultsManagement: React.FC = () => {
  const [usersStats, setUsersStats] = useState<UserStatistics[]>([]);
  const [systemStats, setSystemStats] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [view, setView] = useState<'users' | 'system'>('users');

  useEffect(() => {
    loadData();
  }, [view]);

  const loadData = async () => {
    try {
      setIsLoading(true);
      if (view === 'users') {
        const data = await apiClient.getAllUsersStatistics();
        setUsersStats(data);
      } else {
        const data = await apiClient.getSystemStatistics();
        setSystemStats(data);
      }
      setError('');
    } catch (err: any) {
      setError('データの読み込みに失敗しました');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return <div className="loading">読み込み中...</div>;
  }

  return (
    <div className="results-management">
      <div className="page-header">
        <h1>結果管理</h1>
      </div>

      {error && <div className="error-message">{error}</div>}

      <div className="view-tabs">
        <button
          className={`tab ${view === 'users' ? 'active' : ''}`}
          onClick={() => setView('users')}
        >
          ユーザー別結果
        </button>
        <button
          className={`tab ${view === 'system' ? 'active' : ''}`}
          onClick={() => setView('system')}
        >
          システム統計
        </button>
      </div>

      {view === 'users' ? (
        <div className="users-stats">
          {usersStats.length === 0 ? (
            <p className="no-data">データがありません</p>
          ) : (
            <table className="data-table">
              <thead>
                <tr>
                  <th>ユーザー名</th>
                  <th>メール</th>
                  <th>総受験数</th>
                  <th>完了数</th>
                  <th>平均スコア</th>
                  <th>最高スコア</th>
                  <th>最終受験日</th>
                </tr>
              </thead>
              <tbody>
                {usersStats.map((stat) => (
                  <tr key={stat.userId}>
                    <td>{stat.userName}</td>
                    <td>{stat.email}</td>
                    <td>{stat.totalTests}</td>
                    <td>{stat.completedTests}</td>
                    <td>
                      <span className="score">{stat.averageScore.toFixed(1)}%</span>
                    </td>
                    <td>
                      <span className="score">{stat.bestScore.toFixed(1)}%</span>
                    </td>
                    <td>
                      {stat.latestTestDate
                        ? new Date(stat.latestTestDate).toLocaleDateString('ja-JP')
                        : '-'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      ) : (
        <div className="system-stats">
          {systemStats && (
            <>
              <div className="stats-cards">
                <div className="stat-card">
                  <div className="stat-label">総ユーザー数</div>
                  <div className="stat-value">{systemStats.totalUsers}</div>
                </div>
                <div className="stat-card">
                  <div className="stat-label">総セッション数</div>
                  <div className="stat-value">{systemStats.totalSessions}</div>
                </div>
                <div className="stat-card">
                  <div className="stat-label">完了セッション</div>
                  <div className="stat-value">{systemStats.completedSessions}</div>
                </div>
                <div className="stat-card">
                  <div className="stat-label">進行中</div>
                  <div className="stat-value">{systemStats.inProgressSessions}</div>
                </div>
                <div className="stat-card">
                  <div className="stat-label">中断</div>
                  <div className="stat-value">{systemStats.abandonedSessions}</div>
                </div>
                <div className="stat-card highlight">
                  <div className="stat-label">平均スコア</div>
                  <div className="stat-value">{systemStats.averageScore.toFixed(1)}%</div>
                </div>
              </div>

              <div className="category-stats">
                <h2>カテゴリ別統計</h2>
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>カテゴリ</th>
                      <th>平均スコア</th>
                      <th>受験回数</th>
                    </tr>
                  </thead>
                  <tbody>
                    {systemStats.categoryStatistics.map((cat: any) => (
                      <tr key={cat.categoryId}>
                        <td>{cat.categoryName}</td>
                        <td>
                          <span className="score">{cat.averageScore.toFixed(1)}%</span>
                        </td>
                        <td>{cat.totalAttempts}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
};
