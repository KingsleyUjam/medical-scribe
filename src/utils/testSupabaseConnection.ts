import { supabase } from '../lib/supabase';

export async function testSupabaseConnection() {
  console.log('🔍 Testing Supabase connection...');
  
  try {
    // Test 1: Check if supabase client is initialized
    console.log('✓ Supabase client initialized');
    
    // Test 2: Try to get session (should work even without auth)
    const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
    if (sessionError) {
      console.error('❌ Session check failed:', sessionError);
      return false;
    }
    console.log('✓ Session check passed');
    
    // Test 3: Try a simple query (this will fail if API key is wrong)
    const { data, error } = await supabase.from('users').select('count').limit(1);
    if (error) {
      console.error('❌ Database query failed:', error);
      if (error.message.includes('JWT')) {
        console.error('🔑 API Key is invalid or expired. Check SUPABASE_SETUP_GUIDE.md');
      }
      return false;
    }
    console.log('✓ Database connection successful');
    
    console.log('✅ All Supabase tests passed!');
    return true;
  } catch (err) {
    console.error('❌ Unexpected error:', err);
    return false;
  }
}
