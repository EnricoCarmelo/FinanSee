
import { createClient } from "@supabase/supabase-js";

const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_KEY;

if (!url || !key) {
  throw new Error(
    "Faltam VITE_SUPABASE_URL e VITE_SUPABASE_KEY no arquivo .env.local. Reinicie o servidor após criá-lo."
  );
}

// Cliente único do Supabase, utilizado pelo aplicativo.
export const supabase = createClient(url, key);
