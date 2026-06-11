import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://olppnytgmfqciqdbngdc.supabase.co';
const supabaseAnonKey = 'sb_publishable_3nQK7LWGJJwjGO-AweQfTA_x0kAUrTr';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);