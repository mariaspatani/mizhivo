import { createClient } from '@supabase/supabase-js';
import type { Database } from './types';

function readEnvVar(key: 'VITE_SUPABASE_URL' | 'VITE_SUPABASE_ANON_KEY' | 'VITE_SUPABASE_PUBLISHABLE_KEY'): string | undefined {
  const fromVite = import.meta.env[key] as string | undefined;
  if (fromVite && fromVite.trim().length > 0) return fromVite.trim();
  if (typeof process !== 'undefined' && process.env) {
    const fromProcess = process.env[key];
    if (fromProcess && fromProcess.trim().length > 0) return fromProcess.trim();
  }
  return undefined;
}

const supabaseUrl = readEnvVar('VITE_SUPABASE_URL');
const supabaseAnonKey =
  readEnvVar('VITE_SUPABASE_ANON_KEY') ?? readEnvVar('VITE_SUPABASE_PUBLISHABLE_KEY');

if (!supabaseUrl || !supabaseAnonKey) {
  const missing = [
    ...(!supabaseUrl ? ['VITE_SUPABASE_URL'] : []),
    ...(!supabaseAnonKey ? ['VITE_SUPABASE_ANON_KEY'] : []),
  ];
  const message = `Missing Supabase environment variable(s): ${missing.join(', ')}. Please configure your .env.local or Netlify environment variables.`;
  console.error(`[Supabase] ${message}`);
}

function isNewSupabaseApiKey(value: string): boolean {
  return value.startsWith('sb_publishable_') || value.startsWith('sb_secret_');
}

function createSupabaseFetch(supabaseKey: string): typeof fetch {
  return (input, init) => {
    const headers = new Headers(
      typeof Request !== 'undefined' && input instanceof Request ? input.headers : undefined,
    );

    if (init?.headers) {
      new Headers(init.headers).forEach((value, key) => headers.set(key, value));
    }

    if (isNewSupabaseApiKey(supabaseKey) && headers.get('Authorization') === `Bearer ${supabaseKey}`) {
      headers.delete('Authorization');
    }

    headers.set('apikey', supabaseKey);
    return fetch(input, { ...init, headers });
  };
}

let _supabase: ReturnType<typeof createClient<Database>> | undefined;

function createSupabaseClient() {
  if (!supabaseUrl || !supabaseAnonKey) {
    const missing = [
      ...(!supabaseUrl ? ['VITE_SUPABASE_URL'] : []),
      ...(!supabaseAnonKey ? ['VITE_SUPABASE_ANON_KEY'] : []),
    ];
    throw new Error(
      `Missing Supabase environment variable(s): ${missing.join(', ')}. Please configure your .env.local or Netlify environment variables.`,
    );
  }

  return createClient<Database>(supabaseUrl, supabaseAnonKey, {
    global: {
      fetch: createSupabaseFetch(supabaseAnonKey),
    },
    auth: {
      storage: typeof window !== 'undefined' ? localStorage : undefined,
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true,
    },
  });
}

export const supabase = new Proxy({} as ReturnType<typeof createClient<Database>>, {
  get(_, prop, receiver) {
    if (!_supabase) _supabase = createSupabaseClient();
    return Reflect.get(_supabase, prop, receiver);
  },
});

/**
 * Returns a Supabase client bound explicitly to a verified user access token.
 * Prevents post-login / post-refresh races where PostgREST requests could
 * otherwise fall back to the anonymous key before storage hydration completes.
 */
export function createAuthedSupabaseClient(accessToken: string) {
  if (!supabaseUrl || !supabaseAnonKey) {
    throw new Error("Supabase environment variables are not configured.");
  }
  return createClient<Database>(supabaseUrl, supabaseAnonKey, {
    global: {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
      fetch: createSupabaseFetch(supabaseAnonKey),
    },
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  });
}
