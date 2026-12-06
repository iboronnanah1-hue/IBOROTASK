import { createClient, SupabaseClient } from '@supabase/supabase-js';

export interface SupabaseEnvValidation {
  isValid: boolean;
  hasUrl: boolean;
  hasPublishableKey: boolean;
  errors: string[];
}

const rawSupabaseUrl = (import.meta.env.VITE_SUPABASE_URL ?? '').trim();
const rawPublishableKey = (
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ?? ''
).trim();

function validateSupabaseEnv(
  url: string,
  publishableKey: string
): SupabaseEnvValidation {
  const errors: string[] = [];
  const hasUrl = url.length > 0;
  const hasPublishableKey = publishableKey.length > 0;

  if (!hasUrl) {
    errors.push('Missing VITE_SUPABASE_URL environment variable.');
  } else {
    try {
      const parsed = new URL(url);
      const isHttps = parsed.protocol === 'https:';
      const isLocalHttp =
        parsed.protocol === 'http:' &&
        (parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1');

      if (!isHttps && !isLocalHttp) {
        errors.push(
          'VITE_SUPABASE_URL must be a valid https:// URL (or http://localhost for local development).'
        );
      }
    } catch {
      errors.push('VITE_SUPABASE_URL is not a valid URL.');
    }
  }

  if (!hasPublishableKey) {
    errors.push('Missing VITE_SUPABASE_PUBLISHABLE_KEY environment variable.');
  } else if (publishableKey.startsWith('sb_secret_')) {
    errors.push(
      'Invalid key type: never use a Supabase secret key in VITE_SUPABASE_PUBLISHABLE_KEY.'
    );
  }

  return {
    isValid: errors.length === 0,
    hasUrl,
    hasPublishableKey,
    errors,
  };
}

export const supabaseEnvValidation: SupabaseEnvValidation = validateSupabaseEnv(
  rawSupabaseUrl,
  rawPublishableKey
);

export const isSupabaseConfigured: boolean = supabaseEnvValidation.isValid;

export const supabase: SupabaseClient | null = supabaseEnvValidation.isValid
  ? createClient(rawSupabaseUrl, rawPublishableKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    })
  : null;

export function getSupabaseClient(): SupabaseClient {
  if (!supabase) {
    throw new Error(
      `Supabase client is not configured: ${supabaseEnvValidation.errors.join(' ')}`
    );
  }
  return supabase;
}
