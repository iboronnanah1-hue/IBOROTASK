import {
  isSupabaseConfigured,
  supabase,
  supabaseEnvValidation,
} from './supabaseClient';

export type SupabaseConnectionStatus =
  | 'connected'
  | 'unconfigured'
  | 'unauthorized'
  | 'unreachable';

export type DiagnosticOutcome = 'PASS' | 'FAIL';

export interface DiagnosticCheckItem {
  status: DiagnosticOutcome;
  detail: string;
  httpStatus?: number;
}

export interface SupabaseDiagnosticReport {
  configuration: DiagnosticCheckItem;
  clientInitialization: DiagnosticCheckItem;
  authEndpoint: DiagnosticCheckItem;
  restApi: DiagnosticCheckItem;
  checkedAt: string;
}

export interface SupabaseConnectionResult {
  configured: boolean;
  reachable: boolean;
  status: SupabaseConnectionStatus;
  httpStatus?: number;
  checkedAt: string;
  message: string;
}

/**
 * Runs a non-destructive 4-step Supabase frontend diagnostic:
 * 1. Environment configuration validation (URL + Publishable Key presence)
 * 2. Supabase JS client initialization
 * 3. Auth endpoint reachability (/auth/v1/settings + auth.getSession)
 * 4. REST API reachability via PostgREST (distinguishing gateway auth from missing tables)
 *
 * Never logs or exposes API keys, and never creates or modifies database tables.
 */
export async function runSupabaseDiagnostics(
  timeoutMs = 6000
): Promise<SupabaseDiagnosticReport> {
  const checkedAt = new Date().toISOString();

  const configuration: DiagnosticCheckItem = isSupabaseConfigured
    ? {
        status: 'PASS',
        detail:
          'VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY are loaded and valid.',
      }
    : {
        status: 'FAIL',
        detail:
          supabaseEnvValidation.errors.join(' ') ||
          'Missing Supabase environment variables.',
      };

  const clientReady = Boolean(
    isSupabaseConfigured &&
      supabase &&
      typeof supabase.auth?.getSession === 'function' &&
      typeof supabase.from === 'function'
  );

  const clientInitialization: DiagnosticCheckItem = clientReady
    ? {
        status: 'PASS',
        detail:
          'Supabase JS client initialized from src/lib/supabaseClient.ts.',
      }
    : {
        status: 'FAIL',
        detail: isSupabaseConfigured
          ? 'Supabase client instance failed to initialize.'
          : 'Skipped because environment configuration is incomplete.',
      };

  if (!isSupabaseConfigured || !supabase) {
    return {
      configuration,
      clientInitialization,
      authEndpoint: {
        status: 'FAIL',
        detail: 'Not tested because Supabase configuration failed.',
      },
      restApi: {
        status: 'FAIL',
        detail: 'Not tested because Supabase configuration failed.',
      },
      checkedAt,
    };
  }

  const supabaseUrl = (import.meta.env.VITE_SUPABASE_URL ?? '')
    .trim()
    .replace(/\/+$/, '');
  const publishableKey = (
    import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ?? ''
  ).trim();

  // Check 3: Auth Endpoint (/auth/v1/settings + client getSession)
  let authEndpoint: DiagnosticCheckItem;
  const authController = new AbortController();
  const authTimer = globalThis.setTimeout(
    () => authController.abort(),
    timeoutMs
  );

  try {
    const authRes = await fetch(`${supabaseUrl}/auth/v1/settings`, {
      method: 'GET',
      headers: {
        apikey: publishableKey,
      },
      signal: authController.signal,
    });

    if (authRes.status === 401 || authRes.status === 403) {
      authEndpoint = {
        status: 'FAIL',
        httpStatus: authRes.status,
        detail: `Auth endpoint reachable, but publishable key was rejected (HTTP ${authRes.status}).`,
      };
    } else if (!authRes.ok) {
      authEndpoint = {
        status: 'FAIL',
        httpStatus: authRes.status,
        detail: `Auth endpoint returned HTTP ${authRes.status}.`,
      };
    } else {
      const { error: sessionError } = await supabase.auth.getSession();
      authEndpoint = sessionError
        ? {
            status: 'FAIL',
            httpStatus: authRes.status,
            detail:
              'Auth HTTP endpoint responded, but client session check reported an error.',
          }
        : {
            status: 'PASS',
            httpStatus: authRes.status,
            detail: `Auth endpoint reachable and publishable key accepted (HTTP ${authRes.status}).`,
          };
    }
  } catch (err) {
    const isTimeout = err instanceof DOMException && err.name === 'AbortError';
    authEndpoint = {
      status: 'FAIL',
      detail: isTimeout
        ? 'Auth endpoint check timed out.'
        : 'Network or CORS error reaching the Supabase Auth endpoint.',
    };
  } finally {
    globalThis.clearTimeout(authTimer);
  }

  // Check 4: REST API Endpoint via supabase.from() probe (no tables created/modified)
  // Note: New sb_publishable_* keys intentionally receive 401 on the /rest/v1/ OpenAPI root
  // to prevent unauthenticated schema enumeration, while table routes return PGRST205 (404)
  // once the API gateway validates the publishable key and reaches PostgREST.
  let restApi: DiagnosticCheckItem;
  try {
    const { error, status } = await supabase
      .from('__iborotask_diagnostic_probe__')
      .select('*')
      .limit(0);

    if (!error && (status === 200 || status === 204)) {
      restApi = {
        status: 'PASS',
        httpStatus: status,
        detail: `REST API reachable and responded cleanly (HTTP ${status}).`,
      };
    } else if (status === 404 || error?.code === 'PGRST205') {
      restApi = {
        status: 'PASS',
        httpStatus: status || 404,
        detail:
          'REST API (PostgREST) is reachable and accepted the publishable key (schema has no tables yet: PGRST205).',
      };
    } else if (status === 401 || status === 403) {
      restApi = {
        status: 'FAIL',
        httpStatus: status,
        detail: `REST API rejected the publishable key (HTTP ${status}).`,
      };
    } else {
      restApi = {
        status: 'FAIL',
        httpStatus: status || undefined,
        detail: error?.message || `REST API check returned status ${status}.`,
      };
    }
  } catch (err) {
    restApi = {
      status: 'FAIL',
      detail:
        err instanceof Error
          ? `Network or CORS error reaching REST API: ${err.message}`
          : 'Network or CORS error reaching the Supabase REST API.',
    };
  }

  return {
    configuration,
    clientInitialization,
    authEndpoint,
    restApi,
    checkedAt,
  };
}

/**
 * Reusable lightweight reachability check built on runSupabaseDiagnostics().
 */
export async function checkSupabaseConnection(
  timeoutMs = 6000
): Promise<SupabaseConnectionResult> {
  const report = await runSupabaseDiagnostics(timeoutMs);

  if (report.configuration.status === 'FAIL') {
    return {
      configured: false,
      reachable: false,
      status: 'unconfigured',
      checkedAt: report.checkedAt,
      message: report.configuration.detail,
    };
  }

  const authStatus = report.authEndpoint.httpStatus;
  if (authStatus === 401 || authStatus === 403) {
    return {
      configured: true,
      reachable: true,
      status: 'unauthorized',
      httpStatus: authStatus,
      checkedAt: report.checkedAt,
      message: report.authEndpoint.detail,
    };
  }

  const allPassed =
    report.authEndpoint.status === 'PASS' && report.restApi.status === 'PASS';

  return {
    configured: true,
    reachable: allPassed,
    status: allPassed ? 'connected' : 'unreachable',
    httpStatus: report.authEndpoint.httpStatus,
    checkedAt: report.checkedAt,
    message: allPassed
      ? 'Supabase Auth and REST API endpoints are reachable and publishable key is valid.'
      : report.authEndpoint.status === 'FAIL'
        ? report.authEndpoint.detail
        : report.restApi.detail,
  };
}
