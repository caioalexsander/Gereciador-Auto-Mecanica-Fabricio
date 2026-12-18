import 'react-native-url-polyfill/auto';

import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = 'https://seqfqmrgbxfnfubdgevq.supabase.co';

const SUPABASE_ANON_KEY = 'sb_publishable_tBQOeCoiWt5TJiWatc39vA_4ScVhyjs';

export const supabase = createClient(
  SUPABASE_URL,
  SUPABASE_ANON_KEY
);