import { createClient } from '@supabase/supabase-js'

export const supabase = createClient(
  'https://qpyzftjwqojexxbfpwdb.supabase.co',
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InFweXpmdGp3cW9qZXh4YmZwd2RiIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzY0NTQzNDAsImV4cCI6MjA5MjAzMDM0MH0.0-zYVwt-HgqW3FBvVV7p294Dq76XV42Ea28xHCyxgdI'
)