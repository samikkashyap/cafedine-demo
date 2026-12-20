/* ===== CONFIG: the only file you edit to connect Supabase =====
   1. Paste your Project URL and Publishable key from Supabase:
      Dashboard > Project Settings > API Keys (publishable key starts with sb_publishable_).
   2. Change USE_SAMPLE_DATA to false.

   The publishable key is designed to be public, so it is safe in browser code
   (your database rules protect the data). NEVER put a secret or service_role
   key in this file or any other website file. */
const CONFIG = {
  USE_SAMPLE_DATA: false,   // true = sample menu + fake orders (no Supabase). false = live.
  SUPABASE_URL: "https://gjclkyuwxdpigfisytil.supabase.co/rest/v1/",
  SUPABASE_PUBLISHABLE_KEY: "sb_publishable_QdE_wI9sx3WacBzem3g7KA_v7CTcmih"
};
