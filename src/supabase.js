import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://fjnrtarltcumdfuypbwg.supabase.co/rest/v1/'
const supabaseKey = 'sb_publishable_bXHG37hK-kycvZw5LBdDKw_qRkt1euX'

export const supabase = createClient(
  supabaseUrl,
  supabaseKey
)