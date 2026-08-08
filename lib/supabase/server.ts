import { createClient } from '@supabase/supabase-js';
import { env } from '@/env.mjs';

// Initialize Supabase client with the Service Role key for secure server-side operations
export const supabase = createClient(
  env.SUPABASE_URL,
  env.SUPABASE_SERVICE_ROLE_KEY,
  {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  }
);
