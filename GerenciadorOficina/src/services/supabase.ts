import 'react-native-url-polyfill/auto';

import { createClient } from '@supabase/supabase-js';

export const SUPABASE_URL = 'https://seqfqmrgbxfnfubdgevq.supabase.co';

export const SUPABASE_ANON_KEY =
  'sb_publishable_tBQOeCoiWt5TJiWatc39vA_4ScVhyjs';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
  },
});