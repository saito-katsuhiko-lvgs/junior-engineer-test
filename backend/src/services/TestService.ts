import pool from '../database/config';
import { QuestionRepository } from '../repositories/QuestionRepository';
import { QuestionOptionRepository } from '../repositories/QuestionOptionRepository';
import { TestAnswerRepository } from '../repositories/TestAnswerRepository';
import { TestSessionRepository } from '../repositories/TestSessionRepository';
import { CategoryRepository } from '../repositories/CategoryRepository';
import { Question, QuestionOption, TestAnswer, CreateTestAnswerDto } from '../types';

interface QuestionWithOptions {
  id: string;
  category_id: string;
  question_text: string;
  options: QuestionOption[];
}

interface TestQuestionSet {
  sessionId: string;
  questions: QuestionWithOptions[];
  totalQuestions: number;
}

export class TestService {
  private questionRepository: QuestionRepository;
  private optionRepository: QuestionOptionRepository;
  private testAnswerRepository: TestAnswerRepository;
  private testSessionRepository: TestSessionRepository;
  private categoryRepository: CategoryRepository;

  // Number of questions per category for a test
  private readonly QUESTIONS_PER_CATEGORY = 5;

  constructor() {
    this.questionRepository = new QuestionRepository();
    this.optionRepository = new QuestionOptionRepository();
    this.testAnswerRepository = new TestAnswerRepository();
    this.testSessionRepository = new TestSessionRepository();
    this.categoryRepository = new CategoryRepository();
  }

  /**
   * Get random questions for a test session
   * Returns questions from all active categories
   */
  async getTestQuestions(sessionId: string): Promise<TestQuestionSet> {
    const client = await pool.connect();

    try {
      // Verify session exists and is in progress
      const session = await this.testSessionRepository.findById(sessionId);
      if (!session) {
        throw new Error('Session not found');
      }

      if (session.status !== 'in_progress') {
        throw new Error('Session is not in progress');
      }

      // Check if questions already exist for this session
      const existingQuestionsQuery = await client.query(
        `SELECT tq.question_id, tq.question_order
         FROM test_questions tq
         WHERE tq.test_session_id = $1
         ORDER BY tq.question_order`,
        [sessionId]
      );

      let questionIds: string[];

      if (existingQuestionsQuery.rows.length > 0) {
        // Use existing questions
        questionIds = existingQuestionsQuery.rows.map(row => row.question_id);
      } else {
        // Generate new question set
        await client.query('BEGIN');

        // Get all active categories
        const categories = await this.categoryRepository.findActive();
        if (categories.length === 0) {
          throw new Error('No active categories available');
        }

        const allQuestionIds: string[] = [];

        // Get random questions from each category
        for (const category of categories) {
          const questions = await this.questionRepository.findRandomByCategory(
            category.id,
            this.QUESTIONS_PER_CATEGORY
          );
          allQuestionIds.push(...questions.map(q => q.id));
        }

        // Shuffle questions for randomness
        const shuffledIds = this.shuffleArray(allQuestionIds);

        // Save questions to test_questions table
        for (let i = 0; i < shuffledIds.length; i++) {
          await client.query(
            `INSERT INTO test_questions (test_session_id, question_id, question_order)
             VALUES ($1, $2, $3)`,
            [sessionId, shuffledIds[i], i + 1]
          );
        }

        await client.query('COMMIT');
        questionIds = shuffledIds;
      }

      // Fetch full question details with options
      const allQuestions: QuestionWithOptions[] = [];

      for (const questionId of questionIds) {
        const question = await this.questionRepository.findById(questionId);
        if (!question) continue;

        const options = await this.optionRepository.findByQuestionId(question.id);

        // Don't include the is_correct flag in the response
        const sanitizedOptions = options.map(opt => ({
          id: opt.id,
          question_id: opt.question_id,
          option_text: opt.option_text,
          option_order: opt.option_order,
          created_at: opt.created_at,
          is_correct: false, // Hide correct answer from examinee
        }));

        allQuestions.push({
          id: question.id,
          category_id: question.category_id,
          question_text: question.question_text,
          options: sanitizedOptions as QuestionOption[],
        });
      }

      return {
        sessionId,
        questions: allQuestions,
        totalQuestions: allQuestions.length,
      };
    } catch (error) {
      await client.query('ROLLBACK');
      console.error('Error getting test questions:', error);
      throw error;
    } finally {
      client.release();
    }
  }

  /**
   * Submit an answer to a question
   */
  async submitAnswer(
    sessionId: string,
    questionId: string,
    selectedOptionId: string,
    userId: string
  ): Promise<TestAnswer> {
    const client = await pool.connect();

    try {
      await client.query('BEGIN');

      // Verify session exists and belongs to user
      const session = await this.testSessionRepository.findById(sessionId);
      if (!session) {
        throw new Error('Session not found');
      }

      if (session.user_id !== userId) {
        throw new Error('Unauthorized to answer for this session');
      }

      if (session.status !== 'in_progress') {
        throw new Error('Session is not in progress');
      }

      // Check if question exists
      const question = await this.questionRepository.findById(questionId);
      if (!question) {
        throw new Error('Question not found');
      }

      // Check if option exists and belongs to the question
      const option = await this.optionRepository.findById(selectedOptionId);
      if (!option || option.question_id !== questionId) {
        throw new Error('Invalid option for this question');
      }

      // Check if answer already exists for this question in this session
      const existingAnswer = await this.testAnswerRepository.findBySessionAndQuestion(
        sessionId,
        questionId
      );

      if (existingAnswer) {
        // Update existing answer
        const updateData: Partial<TestAnswer> = {
          selected_option_id: selectedOptionId,
          is_correct: option.is_correct,
          answered_at: new Date(),
        };

        const updatedAnswer = await this.testAnswerRepository.update(existingAnswer.id, updateData);

        await client.query('COMMIT');

        if (!updatedAnswer) {
          throw new Error('Failed to update answer');
        }

        return updatedAnswer;
      } else {
        // Create new answer
        const answerData: Partial<TestAnswer> = {
          test_session_id: sessionId,
          question_id: questionId,
          selected_option_id: selectedOptionId,
          is_correct: option.is_correct,
          answered_at: new Date(),
        };

        const answer = await this.testAnswerRepository.create(answerData);

        await client.query('COMMIT');

        return answer;
      }
    } catch (error) {
      await client.query('ROLLBACK');
      console.error('Error submitting answer:', error);
      throw error;
    } finally {
      client.release();
    }
  }

  /**
   * Get all answers for a session
   */
  async getSessionAnswers(sessionId: string, userId: string): Promise<TestAnswer[]> {
    try {
      // Verify session belongs to user
      const session = await this.testSessionRepository.findById(sessionId);
      if (!session) {
        throw new Error('Session not found');
      }

      if (session.user_id !== userId) {
        throw new Error('Unauthorized to view these answers');
      }

      return await this.testAnswerRepository.findBySessionId(sessionId);
    } catch (error) {
      console.error('Error getting session answers:', error);
      throw error;
    }
  }

  /**
   * Get detailed results for a completed session
   * Includes questions, selected answers, and correct answers
   */
  async getSessionResults(sessionId: string, userId: string): Promise<{
    session: any;
    results: any[];
    summary: {
      totalQuestions: number;
      correctAnswers: number;
      incorrectAnswers: number;
      score: number;
    };
  }> {
    try {
      // Verify session belongs to user and is completed
      const session = await this.testSessionRepository.findById(sessionId);
      if (!session) {
        throw new Error('Session not found');
      }

      if (session.user_id !== userId) {
        throw new Error('Unauthorized to view these results');
      }

      if (session.status !== 'completed') {
        throw new Error('Session is not completed yet');
      }

      // Get all answers
      const answers = await this.testAnswerRepository.findBySessionId(sessionId);

      // Build detailed results
      const results = [];
      for (const answer of answers) {
        const question = await this.questionRepository.findById(answer.question_id);
        const options = await this.optionRepository.findByQuestionId(answer.question_id);
        const selectedOption = options.find(opt => opt.id === answer.selected_option_id);
        const correctOption = options.find(opt => opt.is_correct);

        results.push({
          question: question?.question_text,
          questionId: answer.question_id,
          selectedAnswer: selectedOption?.option_text,
          correctAnswer: correctOption?.option_text,
          isCorrect: answer.is_correct,
          explanation: question?.explanation,
        });
      }

      const correctAnswers = answers.filter(a => a.is_correct).length;
      const incorrectAnswers = answers.length - correctAnswers;

      return {
        session: {
          id: session.id,
          started_at: session.started_at,
          completed_at: session.completed_at,
          total_score: session.total_score,
        },
        results,
        summary: {
          totalQuestions: answers.length,
          correctAnswers,
          incorrectAnswers,
          score: session.total_score || 0,
        },
      };
    } catch (error) {
      console.error('Error getting session results:', error);
      throw error;
    }
  }

  /**
   * Shuffle array using Fisher-Yates algorithm
   */
  private shuffleArray<T>(array: T[]): T[] {
    const shuffled = [...array];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
  }
}
