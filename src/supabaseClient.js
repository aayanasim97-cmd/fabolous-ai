import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://hzneclemlvkeceuhwvok.supabase.co';
const supabaseAnonKey = 'sb_publishable_-zQgMREM_m8MMf4dm2kWfQ_3zVYYcBk';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
