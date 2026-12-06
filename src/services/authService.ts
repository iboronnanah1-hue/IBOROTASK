import type { Session } from '@supabase/supabase-js';
import { getSupabaseClient, isSupabaseConfigured } from '../lib/supabaseClient';
import { AccountRole, AccountStatus } from '../types/database';

export interface AuthenticatedProfile {
  id: string;
  fullName: string;
  email: string;
  role: AccountRole;
  status: AccountStatus;
}

export type RegisterResult =
  | {
      status: 'authenticated';
      userId: string;
      session: Session;
    }
  | {
      status: 'confirmation_required';
      email: string;
      message: string;
    }
  | {
      status: 'error';
      message: string;
    };

export type LoginResult =
  | {
      status: 'authenticated';
      profile: AuthenticatedProfile;
      session: Session;
    }
  | {
      status: 'restricted';
      accountStatus: AccountStatus;
      message: string;
    }
  | {
      status: 'error';
      message: string;
    };

interface ProfileRow {
  id: string;
  full_name: string | null;
  email: string | null;
  role: string | null;
  status: string | null;
}

function parseAccountRole(raw: string | null): AccountRole | null {
  if (raw === AccountRole.WORKER) return AccountRole.WORKER;
  if (raw === AccountRole.ADVERTISER) return AccountRole.ADVERTISER;
  if (raw === AccountRole.ADMIN) return AccountRole.ADMIN;
  return null;
}

function parseAccountStatus(raw: string | null): AccountStatus | null {
  if (raw === AccountStatus.ACTIVE) return AccountStatus.ACTIVE;
  if (raw === AccountStatus.SUSPENDED) return AccountStatus.SUSPENDED;
  if (raw === AccountStatus.PENDING_VERIFICATION) {
    return AccountStatus.PENDING_VERIFICATION;
  }
  return null;
}

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => globalThis.setTimeout(resolve, ms));
}

export async function fetchUserProfile(userId: string): Promise<{
  profile: AuthenticatedProfile | null;
  error: string | null;
}> {
  if (!isSupabaseConfigured) {
    return {
      profile: null,
      error: 'Supabase authentication is not configured.',
    };
  }

  const supabase = getSupabaseClient();

  // Retry briefly in case handle_new_user() trigger is finishing right after signup
  for (let attempt = 0; attempt < 3; attempt += 1) {
    const { data, error } = await supabase
      .from('profiles')
      .select('id, full_name, email, role, status')
      .eq('id', userId)
      .maybeSingle<ProfileRow>();

    if (error) {
      return {
        profile: null,
        error:
          error.message ||
          'Unable to load your account profile from Supabase.',
      };
    }

    if (data) {
      const role = parseAccountRole(data.role);
      const status = parseAccountStatus(data.status);

      if (!role || !status) {
        return {
          profile: null,
          error:
            'Your account profile has an unrecognized role or status. Please contact support.',
        };
      }

      return {
        profile: {
          id: data.id,
          fullName: (data.full_name ?? '').trim() || 'IBOROTASK User',
          email: (data.email ?? '').trim(),
          role,
          status,
        },
        error: null,
      };
    }

    if (attempt < 2) {
      await delay(250);
    }
  }

  return {
    profile: null,
    error:
      'Account profile record was not found in public.profiles. Please contact support.',
  };
}

export async function registerUser(params: {
  fullName: string;
  email: string;
  password: string;
  role: AccountRole;
}): Promise<RegisterResult> {
  if (!isSupabaseConfigured) {
    return {
      status: 'error',
      message: 'Supabase authentication is not configured in this environment.',
    };
  }

  // Strictly enforce self-registration to worker or advertiser only
  if (
    params.role !== AccountRole.WORKER &&
    params.role !== AccountRole.ADVERTISER
  ) {
    return {
      status: 'error',
      message: 'Only Worker and Advertiser accounts can be registered publicly.',
    };
  }

  const supabase = getSupabaseClient();
  const trimmedName = params.fullName.trim();
  const trimmedEmail = params.email.trim();

  const { data, error } = await supabase.auth.signUp({
    email: trimmedEmail,
    password: params.password,
    options: {
      data: {
        full_name: trimmedName,
        role: params.role,
      },
    },
  });

  if (error) {
    return {
      status: 'error',
      message: error.message || 'Registration failed. Please try again.',
    };
  }

  if (!data.user) {
    return {
      status: 'error',
      message: 'Registration did not return a user record. Please try again.',
    };
  }

  // Supabase returns empty identities when email already exists and confirmation is enabled
  if (Array.isArray(data.user.identities) && data.user.identities.length === 0) {
    return {
      status: 'error',
      message:
        'An account with this email address is already registered. Please sign in instead.',
    };
  }

  if (!data.session) {
    return {
      status: 'confirmation_required',
      email: trimmedEmail,
      message: `Registration successful. Please check ${trimmedEmail} and click the verification link to confirm your account before signing in.`,
    };
  }

  return {
    status: 'authenticated',
    userId: data.user.id,
    session: data.session,
  };
}

export async function loginUser(params: {
  email: string;
  password: string;
}): Promise<LoginResult> {
  if (!isSupabaseConfigured) {
    return {
      status: 'error',
      message: 'Supabase authentication is not configured in this environment.',
    };
  }

  const supabase = getSupabaseClient();
  const { data, error } = await supabase.auth.signInWithPassword({
    email: params.email.trim(),
    password: params.password,
  });

  if (error || !data.user || !data.session) {
    return {
      status: 'error',
      message: error?.message || 'Invalid email or password.',
    };
  }

  const { profile, error: profileError } = await fetchUserProfile(data.user.id);

  if (profileError || !profile) {
    await supabase.auth.signOut();
    return {
      status: 'error',
      message:
        profileError ||
        'Unable to verify your account profile. Please try again or contact support.',
    };
  }

  if (profile.status !== AccountStatus.ACTIVE) {
    await supabase.auth.signOut();
    const restrictionMessage =
      profile.status === AccountStatus.SUSPENDED
        ? 'This account has been suspended and cannot access dashboard features. Contact support@iborotask.ng for review.'
        : 'This account is currently pending verification and cannot access restricted dashboard features yet.';

    return {
      status: 'restricted',
      accountStatus: profile.status,
      message: restrictionMessage,
    };
  }

  return {
    status: 'authenticated',
    profile,
    session: data.session,
  };
}

export async function logoutUser(): Promise<{ error: string | null }> {
  if (!isSupabaseConfigured) {
    return { error: null };
  }
  const supabase = getSupabaseClient();
  const { error } = await supabase.auth.signOut();
  return { error: error ? error.message : null };
}
