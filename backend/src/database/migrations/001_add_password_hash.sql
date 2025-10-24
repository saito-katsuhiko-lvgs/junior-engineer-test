-- Migration: Add password_hash column to users table
-- This migration adds the password_hash field required for authentication

-- Add password_hash column if it doesn't exist
DO $$ 
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'users' AND column_name = 'password_hash'
    ) THEN
        ALTER TABLE users ADD COLUMN password_hash VARCHAR(255);
        
        -- For existing users without password_hash, set a temporary hash
        -- In production, these users would need to reset their passwords
        UPDATE users 
        SET password_hash = '$2a$12$dummy.hash.for.existing.users.without.password'
        WHERE password_hash IS NULL;
        
        -- Make the column NOT NULL after setting default values
        ALTER TABLE users ALTER COLUMN password_hash SET NOT NULL;
    END IF;
END $$;