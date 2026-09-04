import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://hzneclemlvkeceuhwvok.supabase.co';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'sb_publishable_-zQgMREM_m8MMf4dm2kWfQ_3zVYYcBk';

if (!import.meta.env.VITE_SUPABASE_URL) {
  console.warn('⚠️ VITE_SUPABASE_URL is not set in environment variables. Falling back to default.');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

