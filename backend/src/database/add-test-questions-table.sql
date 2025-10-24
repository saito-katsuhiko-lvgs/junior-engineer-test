-- Add test_questions table to track which questions are assigned to each test session
-- This ensures that when a user resumes a test, they see the same questions

CREATE TABLE IF NOT EXISTS test_questions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    test_session_id UUID NOT NULL REFERENCES test_sessions(id) ON DELETE CASCADE,
    question_id UUID NOT NULL REFERENCES questions(id) ON DELETE CASCADE,
    question_order INTEGER NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(test_session_id, question_id),
    UNIQUE(test_session_id, question_order)
);

-- Add index for efficient querying
CREATE INDEX IF NOT EXISTS idx_test_questions_session ON test_questions(test_session_id);
CREATE INDEX IF NOT EXISTS idx_test_questions_question ON test_questions(question_id);
