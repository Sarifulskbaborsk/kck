import { createClient, type SupabaseClient } from '@supabase/supabase-js';

function stripSurroundingQuotes(raw: string): string {
  const trimmed = raw.trim();
  if (
    (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
    (trimmed.startsWith("'") && trimmed.endsWith("'"))
  ) {
    return trimmed.slice(1, -1).trim();
  }
  return trimmed;
}

/**
 * Important: Access import.meta.env.VITE_* statically so Vite injects values at build time.
 */
const rawUrlInput = stripSurroundingQuotes(
  (import.meta.env.VITE_SUPABASE_URL as string | undefined) ?? ''
);
const rawAnonKeyInput = stripSurroundingQuotes(
  ((import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined) ||
    (import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined)) ??
    ''
);

function normalizeSupabaseUrl(raw: string): {
  url: string;
  valid: boolean;
  reason: string | null;
  wasNormalized: boolean;
} {
  if (!raw) {
    return {
      url: '',
      valid: false,
      reason: 'VITE_SUPABASE_URL is empty or was not available during the Vite build.',
      wasNormalized: false,
    };
  }

  let candidate = raw;
  let wasNormalized = false;
  if (!/^https?:\/\//i.test(candidate)) {
    candidate = `https://${candidate}`;
    wasNormalized = true;
  }

  try {
    const parsed = new URL(candidate);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      return {
        url: '',
        valid: false,
        reason: 'VITE_SUPABASE_URL must use https://.',
        wasNormalized,
      };
    }
    if (parsed.pathname !== '/' && parsed.pathname !== '') {
      wasNormalized = true;
    }
    return {
      url: parsed.origin,
      valid: true,
      reason: null,
      wasNormalized,
    };
  } catch {
    return {
      url: '',
      valid: false,
      reason: 'VITE_SUPABASE_URL is not a valid URL (expected https://<project-ref>.supabase.co).',
      wasNormalized,
    };
  }
}

export type SupabaseKeyKind = 'publishable' | 'legacy_jwt' | 'secret_rejected' | 'unknown' | 'missing';

function inspectPublicKey(key: string): {
  key: string;
  kind: SupabaseKeyKind;
  valid: boolean;
  reason: string | null;
} {
  if (!key) {
    return {
      key: '',
      kind: 'missing',
      valid: false,
      reason: 'VITE_SUPABASE_ANON_KEY is empty or was not available during the Vite build.',
    };
  }

  // Never allow Supabase secret keys in browser code
  if (/^sb_secret_/i.test(key)) {
    return {
      key: '',
      kind: 'secret_rejected',
      valid: false,
      reason:
        'A Supabase secret key (sb_secret_...) was detected and blocked for security. Use the public Publishable key (sb_publishable_...) instead.',
    };
  }

  if (/^sb_publishable_/i.test(key)) {
    return {
      key,
      kind: 'publishable',
      valid: true,
      reason: null,
    };
  }

  if (key.startsWith('eyJ') && key.split('.').length === 3) {
    // Reject JWT service_role tokens if someone accidentally pasted one
    try {
      const payloadSegment = key.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
      const decoded = JSON.parse(atob(payloadSegment)) as { role?: string };
      if (decoded.role === 'service_role') {
        return {
          key: '',
          kind: 'secret_rejected',
          valid: false,
          reason:
            'A service_role key was detected and blocked for security. Use the public anon/publishable key instead.',
        };
      }
    } catch {
      // Non-decodable payload — allow Supabase server to validate
    }
    return {
      key,
      kind: 'legacy_jwt',
      valid: true,
      reason: null,
    };
  }

  // Non-empty public key format unknown — pass through to Supabase client rather than blocking silently
  return {
    key,
    kind: 'unknown',
    valid: true,
    reason: null,
  };
}

const urlInfo = normalizeSupabaseUrl(rawUrlInput);
const keyInfo = inspectPublicKey(rawAnonKeyInput);

const supabaseUrl = urlInfo.valid ? urlInfo.url : '';
const supabaseAnonKey = keyInfo.valid ? keyInfo.key : '';

/**
 * Only public Supabase URL + anon/publishable key are used in browser code.
 * Never place a Supabase service_role or secret key in client-side code.
 */
export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

export const supabaseDiagnostics = {
  urlPresent: Boolean(rawUrlInput),
  urlValid: urlInfo.valid,
  urlNormalized: urlInfo.wasNormalized,
  urlError: urlInfo.reason,
  keyPresent: Boolean(rawAnonKeyInput),
  keyValid: keyInfo.valid,
  keyKind: keyInfo.kind,
  keyError: keyInfo.reason,
  isConfigured: isSupabaseConfigured,
  buildMode: import.meta.env.MODE,
};

export const SUPABASE_MEDIA_BUCKET = 'kck-media';

/**
 * Builds an environment-safe absolute callback URL honoring Vite's BASE_URL.
 * Works identically on AI Studio preview, Cloudflare Pages, Netlify, and GitHub Pages.
 */
export function getAuthRedirectUrl(subPath = ''): string {
  const rawBase = import.meta.env.BASE_URL || '/';
  const base = rawBase.endsWith('/') ? rawBase : `${rawBase}/`;
  const cleanSub = subPath.replace(/^\/+/, '');
  return `${window.location.origin}${base}${cleanSub}`;
}

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    })
  : null;

export interface ConnectionTestResult {
  ok: boolean;
  authReachable: boolean;
  tablesReady: boolean;
  message: string;
}

/**
 * Runs a safe, read-only connectivity check against Supabase Auth and public.site_settings.
 * Never logs or returns keys or project secrets.
 */
export async function testSupabaseConnection(): Promise<ConnectionTestResult> {
  if (!isSupabaseConfigured || !supabase) {
    const reasons = [urlInfo.reason, keyInfo.reason].filter(Boolean).join(' ');
    return {
      ok: false,
      authReachable: false,
      tablesReady: false,
      message:
        reasons ||
        'VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY was missing during the build. Add them in your hosting environment variables and trigger a fresh redeploy.',
    };
  }

  let authReachable = false;
  try {
    const healthRes = await fetch(`${supabaseUrl}/auth/v1/health`, {
      headers: {
        apikey: supabaseAnonKey,
      },
    });
    authReachable = healthRes.ok || healthRes.status === 401;
  } catch {
    return {
      ok: false,
      authReachable: false,
      tablesReady: false,
      message:
        'Could not reach the Supabase project URL from the browser. Verify VITE_SUPABASE_URL and network access.',
    };
  }

  try {
    const { error } = await supabase.from('site_settings').select('id').limit(1);
    if (error) {
      if (error.code === 'PGRST205' || error.message.toLowerCase().includes('schema cache')) {
        return {
          ok: false,
          authReachable,
          tablesReady: false,
          message:
            'Connected to Supabase, but database tables are missing. Run supabase/schema.sql in Supabase SQL Editor.',
        };
      }
      return {
        ok: false,
        authReachable,
        tablesReady: false,
        message: `Supabase responded with an error: ${error.message}`,
      };
    }

    return {
      ok: true,
      authReachable,
      tablesReady: true,
      message: 'Supabase client, Auth endpoint, and database tables are connected and reachable.',
    };
  } catch (err) {
    return {
      ok: false,
      authReachable,
      tablesReady: false,
      message: err instanceof Error ? err.message : 'Unexpected connection test failure.',
    };
  }
}
