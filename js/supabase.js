// GANTI dengan Project URL & anon public key dari Supabase
// Dashboard → Project Settings → API
const SUPABASE_URL = "https://xxxxxxxxxxxxxxxx.supabase.co";
const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9....";

window.supabaseClient = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
