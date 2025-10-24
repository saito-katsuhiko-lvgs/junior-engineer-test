import { vi } from 'vitest';

// Mock the database pool
const mockPool = {
  query: vi.fn(),
  connect: vi.fn(),
  end: vi.fn(),
};

// Mock the database config module
vi.mock('../database/config', () => ({
  default: mockPool,
}));

// Export the mock for use in tests
export { mockPool };