import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://gqntsnikmxcntluanvqt.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImdxbnRzbmlrbXhjbnRsdWFudnF0Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjAzMDk2NzUsImV4cCI6MjA3NTg4NTY3NX0.YGBvBSKXPDhfP5-Oi8FqBxS_lJhvHCqBXdWmqPPMxVg';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
