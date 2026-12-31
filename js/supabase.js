// GANTI dengan Project URL & anon public key dari Supabase
// Dashboard → Project Settings → API
const SUPABASE_URL = "https://iqdmbrwsyztuvtlsjkrg.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_sOuwZ1q3PsGaK1GrIxCGHg_7TKiHSMM";

window.supabaseClient = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
