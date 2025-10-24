import {
  UserRepository,
  CategoryRepository,
  QuestionRepository,
  QuestionOptionRepository,
  TestSessionRepository,
  TestAnswerRepository
} from '../repositories';

export class DatabaseService {
  public users: UserRepository;
  public categories: CategoryRepository;
  public questions: QuestionRepository;
  public questionOptions: QuestionOptionRepository;
  public testSessions: TestSessionRepository;
  public testAnswers: TestAnswerRepository;

  constructor() {
    this.users = new UserRepository();
    this.categories = new CategoryRepository();
    this.questions = new QuestionRepository();
    this.questionOptions = new QuestionOptionRepository();
    this.testSessions = new TestSessionRepository();
    this.testAnswers = new TestAnswerRepository();
  }

  // Helper method to get all repositories
  getAllRepositories() {
    return {
      users: this.users,
      categories: this.categories,
      questions: this.questions,
      questionOptions: this.questionOptions,
      testSessions: this.testSessions,
      testAnswers: this.testAnswers
    };
  }
}

// Singleton instance
export const db = new DatabaseService();