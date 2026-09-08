/**
 * Environment configuration validator and getter
 * Ensures type-safe access to production and development environment variables
 * without exposing sensitive server-only secrets.
 */

export interface AppEnvConfig {
  siteUrl: string;
  isProduction: boolean;
  isDevelopment: boolean;
  supabase: {
    url?: string;
    anonKey?: string;
    hasServiceKey: boolean;
  };
  admin: {
    email: string;
    hasCustomPassword: boolean;
    hasSessionSecret: boolean;
  };
  analytics: {
    gaId?: string;
  };
}

/**
 * Get sanitized runtime environment config (safe for logging & diagnostic display)
 */
export function getSanitizedEnvConfig(): AppEnvConfig {
  const isProduction = process.env.NODE_ENV === 'production';
  const isDevelopment = process.env.NODE_ENV === 'development';
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://happiee-cakez.com';

  return {
    siteUrl,
    isProduction,
    isDevelopment,
    supabase: {
      url: process.env.NEXT_PUBLIC_SUPABASE_URL,
      anonKey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ? '[CONFIGURED]' : undefined,
      hasServiceKey: Boolean(process.env.SUPABASE_SERVICE_ROLE_KEY),
    },
    admin: {
      email: (process.env.ADMIN_EMAIL || 'admin@happiee-cakez.com').toLowerCase().trim(),
      hasCustomPassword: Boolean(process.env.ADMIN_PASSWORD || process.env.ADMIN_SECRET_PASSCODE),
      hasSessionSecret: Boolean(process.env.SESSION_SECRET),
    },
    analytics: {
      gaId: process.env.NEXT_PUBLIC_GA_ID,
    },
  };
}

/**
 * Validate production environment variables on server-side startup.
 * Logs actionable guidance if recommended variables are missing.
 */
export function validateServerEnvironment(): { valid: boolean; warnings: string[] } {
  const warnings: string[] = [];

  if (process.env.NODE_ENV === 'production') {
    if (!process.env.NEXT_PUBLIC_SITE_URL) {
      warnings.push('NEXT_PUBLIC_SITE_URL is not set. Defaulting to https://happiee-cakez.com.');
    }

    if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
      warnings.push('Supabase credentials (NEXT_PUBLIC_SUPABASE_URL / ANON_KEY) not provided. Running in resilient in-memory fallback mode.');
    }

    if (!process.env.SESSION_SECRET || process.env.SESSION_SECRET === 'happiee_cakez_secret_salt_2026') {
      warnings.push('SESSION_SECRET is using default development salt. Configure a unique 32+ character SESSION_SECRET in Vercel.');
    }
  }

  return {
    valid: true,
    warnings,
  };
}
