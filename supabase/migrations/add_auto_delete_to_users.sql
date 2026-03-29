-- Add auto_delete_days column to users table if it doesn't exist
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'users' AND column_name = 'auto_delete_days'
  ) THEN
    ALTER TABLE users ADD COLUMN auto_delete_days INTEGER DEFAULT 7;
  END IF;
END $$;

-- Create function to cleanup old consultations
CREATE OR REPLACE FUNCTION cleanup_old_consultations()
RETURNS INTEGER AS $$
DECLARE
  deleted_count INTEGER;
BEGIN
  DELETE FROM transcriptions
  WHERE created_at < NOW() - INTERVAL '1 day' * (
    SELECT COALESCE(auto_delete_days, 7)
    FROM users
    WHERE id = transcriptions.user_id
  );
  
  GET DIAGNOSTICS deleted_count = ROW_COUNT;
  RETURN deleted_count;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
