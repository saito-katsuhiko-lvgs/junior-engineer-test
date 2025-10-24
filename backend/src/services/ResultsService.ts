import { TestSessionRepository } from '../repositories/TestSessionRepository';
import { TestAnswerRepository } from '../repositories/TestAnswerRepository';
import { QuestionRepository } from '../repositories/QuestionRepository';
import { CategoryRepository } from '../repositories/CategoryRepository';
import { UserRepository } from '../repositories/UserRepository';
import { TestSession } from '../types';

interface CategoryScore {
  categoryId: string;
  categoryName: string;
  totalQuestions: number;
  correctAnswers: number;
  score: number;
}

interface DetailedResults {
  session: {
    id: string;
    userId: string;
    userName: string;
    startedAt: Date;
    completedAt?: Date;
    totalScore?: number;
    status: string;
  };
  categoryScores: CategoryScore[];
  summary: {
    totalQuestions: number;
    totalCorrect: number;
    totalIncorrect: number;
    overallScore: number;
  };
}

interface UserStatistics {
  userId: string;
  userName: string;
  email: string;
  totalTests: number;
  completedTests: number;
  averageScore: number;
  bestScore: number;
  latestTestDate?: Date;
}

interface SystemStatistics {
  totalUsers: number;
  totalSessions: number;
  completedSessions: number;
  inProgressSessions: number;
  abandonedSessions: number;
  averageScore: number;
  categoryStatistics: {
    categoryId: string;
    categoryName: string;
    averageScore: number;
    totalAttempts: number;
  }[];
}

export class ResultsService {
  private testSessionRepository: TestSessionRepository;
  private testAnswerRepository: TestAnswerRepository;
  private questionRepository: QuestionRepository;
  private categoryRepository: CategoryRepository;
  private userRepository: UserRepository;

  constructor() {
    this.testSessionRepository = new TestSessionRepository();
    this.testAnswerRepository = new TestAnswerRepository();
    this.questionRepository = new QuestionRepository();
    this.categoryRepository = new CategoryRepository();
    this.userRepository = new UserRepository();
  }

  /**
   * Get detailed results for a specific session with category breakdown
   */
  async getDetailedSessionResults(sessionId: string): Promise<DetailedResults> {
    try {
      // Get session
      const session = await this.testSessionRepository.findById(sessionId);
      if (!session) {
        throw new Error('Session not found');
      }

      // Get user info
      const user = await this.userRepository.findById(session.user_id);
      if (!user) {
        throw new Error('User not found');
      }

      // Get all answers for this session
      const answers = await this.testAnswerRepository.findBySessionId(sessionId);

      // Group answers by category
      const categoryMap = new Map<string, { correct: number; total: number }>();

      for (const answer of answers) {
        const question = await this.questionRepository.findById(answer.question_id);
        if (question) {
          const categoryId = question.category_id;

          if (!categoryMap.has(categoryId)) {
            categoryMap.set(categoryId, { correct: 0, total: 0 });
          }

          const categoryData = categoryMap.get(categoryId)!;
          categoryData.total += 1;
          if (answer.is_correct) {
            categoryData.correct += 1;
          }
        }
      }

      // Calculate category scores
      const categoryScores: CategoryScore[] = [];
      for (const [categoryId, data] of categoryMap.entries()) {
        const category = await this.categoryRepository.findById(categoryId);
        if (category) {
          const score = data.total > 0 ? (data.correct / data.total) * 100 : 0;
          categoryScores.push({
            categoryId,
            categoryName: category.name,
            totalQuestions: data.total,
            correctAnswers: data.correct,
            score: parseFloat(score.toFixed(2)),
          });
        }
      }

      // Calculate overall summary
      const totalCorrect = answers.filter(a => a.is_correct).length;
      const totalIncorrect = answers.length - totalCorrect;
      const overallScore = answers.length > 0 ? (totalCorrect / answers.length) * 100 : 0;

      return {
        session: {
          id: session.id,
          userId: session.user_id,
          userName: user.name,
          startedAt: session.started_at,
          completedAt: session.completed_at,
          totalScore: session.total_score,
          status: session.status,
        },
        categoryScores,
        summary: {
          totalQuestions: answers.length,
          totalCorrect,
          totalIncorrect,
          overallScore: parseFloat(overallScore.toFixed(2)),
        },
      };
    } catch (error) {
      console.error('Error getting detailed session results:', error);
      throw error;
    }
  }

  /**
   * Get user statistics across all their tests
   */
  async getUserStatistics(userId: string): Promise<UserStatistics> {
    try {
      // Get user
      const user = await this.userRepository.findById(userId);
      if (!user) {
        throw new Error('User not found');
      }

      // Get all user sessions
      const sessions = await this.testSessionRepository.findByUserId(userId);

      const completedSessions = sessions.filter(s => s.status === 'completed');

      // Calculate statistics
      const scores = completedSessions
        .map(s => s.total_score)
        .filter((score): score is number => score !== undefined);

      const averageScore = scores.length > 0
        ? scores.reduce((sum, score) => sum + score, 0) / scores.length
        : 0;

      const bestScore = scores.length > 0
        ? Math.max(...scores)
        : 0;

      const latestTest = sessions.length > 0
        ? sessions.sort((a, b) => b.created_at.getTime() - a.created_at.getTime())[0]
        : null;

      return {
        userId: user.id,
        userName: user.name,
        email: user.email,
        totalTests: sessions.length,
        completedTests: completedSessions.length,
        averageScore: parseFloat(averageScore.toFixed(2)),
        bestScore: parseFloat(bestScore.toFixed(2)),
        latestTestDate: latestTest?.started_at,
      };
    } catch (error) {
      console.error('Error getting user statistics:', error);
      throw error;
    }
  }

  /**
   * Get all test results for a user
   */
  async getUserTestHistory(userId: string): Promise<TestSession[]> {
    try {
      const sessions = await this.testSessionRepository.findByUserId(userId);
      return sessions.sort((a, b) => b.created_at.getTime() - a.created_at.getTime());
    } catch (error) {
      console.error('Error getting user test history:', error);
      throw new Error('Failed to retrieve test history');
    }
  }

  /**
   * Get system-wide statistics (admin only)
   */
  async getSystemStatistics(): Promise<SystemStatistics> {
    try {
      // Get all users
      const users = await this.userRepository.findAll();
      const examinees = users.filter(u => u.role === 'examinee');

      // Get all sessions
      const allSessions = await this.testSessionRepository.findAll();
      const completedSessions = allSessions.filter(s => s.status === 'completed');
      const inProgressSessions = allSessions.filter(s => s.status === 'in_progress');
      const abandonedSessions = allSessions.filter(s => s.status === 'abandoned');

      // Calculate average score
      const scores = completedSessions
        .map(s => s.total_score)
        .filter((score): score is number => score !== undefined);

      const averageScore = scores.length > 0
        ? scores.reduce((sum, score) => sum + score, 0) / scores.length
        : 0;

      // Calculate category statistics
      const categories = await this.categoryRepository.findAll();
      const categoryStatistics = [];

      for (const category of categories) {
        const categoryScores: number[] = [];
        let totalAttempts = 0;

        for (const session of completedSessions) {
          const answers = await this.testAnswerRepository.findBySessionId(session.id);

          const categoryAnswers = [];
          for (const answer of answers) {
            const question = await this.questionRepository.findById(answer.question_id);
            if (question && question.category_id === category.id) {
              categoryAnswers.push(answer);
            }
          }

          if (categoryAnswers.length > 0) {
            totalAttempts += 1;
            const correct = categoryAnswers.filter(a => a.is_correct).length;
            const categoryScore = (correct / categoryAnswers.length) * 100;
            categoryScores.push(categoryScore);
          }
        }

        const avgCategoryScore = categoryScores.length > 0
          ? categoryScores.reduce((sum, score) => sum + score, 0) / categoryScores.length
          : 0;

        categoryStatistics.push({
          categoryId: category.id,
          categoryName: category.name,
          averageScore: parseFloat(avgCategoryScore.toFixed(2)),
          totalAttempts,
        });
      }

      return {
        totalUsers: examinees.length,
        totalSessions: allSessions.length,
        completedSessions: completedSessions.length,
        inProgressSessions: inProgressSessions.length,
        abandonedSessions: abandonedSessions.length,
        averageScore: parseFloat(averageScore.toFixed(2)),
        categoryStatistics,
      };
    } catch (error) {
      console.error('Error getting system statistics:', error);
      throw new Error('Failed to retrieve system statistics');
    }
  }

  /**
   * Get all users' statistics (admin only)
   */
  async getAllUsersStatistics(): Promise<UserStatistics[]> {
    try {
      const users = await this.userRepository.findByRole('examinee');

      const statistics: UserStatistics[] = [];
      for (const user of users) {
        const userStats = await this.getUserStatistics(user.id);
        statistics.push(userStats);
      }

      // Sort by average score descending
      return statistics.sort((a, b) => b.averageScore - a.averageScore);
    } catch (error) {
      console.error('Error getting all users statistics:', error);
      throw new Error('Failed to retrieve users statistics');
    }
  }

  /**
   * Get leaderboard (top performers)
   */
  async getLeaderboard(limit: number = 10): Promise<UserStatistics[]> {
    try {
      const allStats = await this.getAllUsersStatistics();

      // Filter users with at least one completed test
      const qualifiedUsers = allStats.filter(stat => stat.completedTests > 0);

      // Return top performers
      return qualifiedUsers.slice(0, limit);
    } catch (error) {
      console.error('Error getting leaderboard:', error);
      throw new Error('Failed to retrieve leaderboard');
    }
  }

  /**
   * Compare user performance against average
   */
  async compareUserToAverage(userId: string): Promise<{
    userStats: UserStatistics;
    systemAverage: number;
    comparison: 'above' | 'below' | 'equal';
    difference: number;
  }> {
    try {
      const userStats = await this.getUserStatistics(userId);
      const systemStats = await this.getSystemStatistics();

      let comparison: 'above' | 'below' | 'equal';
      const difference = userStats.averageScore - systemStats.averageScore;

      if (difference > 0) {
        comparison = 'above';
      } else if (difference < 0) {
        comparison = 'below';
      } else {
        comparison = 'equal';
      }

      return {
        userStats,
        systemAverage: systemStats.averageScore,
        comparison,
        difference: parseFloat(Math.abs(difference).toFixed(2)),
      };
    } catch (error) {
      console.error('Error comparing user to average:', error);
      throw new Error('Failed to compare performance');
    }
  }
}
