import 'react-native-url-polyfill/auto';

import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = 'https://seqfqmrgbxfnfubdgevq.supabase.co';

const SUPABASE_ANON_KEY = 'sb_publishable_tBQOeCoiWt5TJiWatc39vA_4ScVhyjs';

const fetchSemCache: typeof fetch = (input, init) => {
  const headers = new Headers(init?.headers);

  headers.set('Cache-Control', 'no-cache, no-store, max-age=0');
  headers.set('Pragma', 'no-cache');

  return fetch(input, {
    ...init,
    headers,
  });
};

export const supabase = createClient(
  SUPABASE_URL,
  SUPABASE_ANON_KEY,
  {
    global: {
      fetch: fetchSemCache,
    },
  }
);
