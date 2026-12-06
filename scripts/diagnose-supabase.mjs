import fs from 'node:fs';
import path from 'node:path';
import dns from 'node:dns/promises';

// 1. Load env files
function loadEnv() {
  const envFiles = ['.env.local', '.env'];
  for (const f of envFiles) {
    const fullPath = path.resolve(process.cwd(), f);
    if (fs.existsSync(fullPath)) {
      const content = fs.readFileSync(fullPath, 'utf8');
      for (const line of content.split('\n')) {
        const trimmed = line.trim();
        if (!trimmed || trimmed.startsWith('#')) continue;
        const match = trimmed.match(/^([^=]+)=(.*)$/);
        if (match) {
          const key = match[1].trim();
          let val = match[2].trim();
          if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
            val = val.slice(1, -1);
          }
          if (!process.env[key]) {
            process.env[key] = val;
          }
        }
      }
    }
  }
}

loadEnv();

console.log('=== SUPABASE DIAGNOSTIC REPORT ===');

const rawUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL || '';
const rawAnon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || '';
const rawService = process.env.SUPABASE_SERVICE_ROLE_KEY || '';

const cleanUrl = rawUrl.trim().replace(/^["']|["']$/g, '').replace(/\/+$/, '');
const cleanAnon = rawAnon.trim().replace(/^["']|["']$/g, '');
const cleanService = rawService.trim().replace(/^["']|["']$/g, '');

console.log('1. Environment Variables:');
console.log(`  NEXT_PUBLIC_SUPABASE_URL: ${cleanUrl ? cleanUrl : '(MISSING)'}`);
console.log(`  ANON/PUBLISHABLE KEY: ${cleanAnon ? 'Present' : '(MISSING)'}`);
console.log(`  SERVICE_ROLE KEY: ${cleanService ? 'Present' : '(MISSING)'}`);

if (!cleanUrl) {
  console.error('\nERROR: Supabase URL is not configured.');
  process.exit(1);
}

let host = '';
try {
  host = new URL(cleanUrl).hostname;
  console.log(`  Hostname extracted: ${host}`);
} catch (e) {
  console.error(`\nERROR: Invalid Supabase URL: ${cleanUrl}`);
  process.exit(1);
}

console.log('\n2. DNS Resolution Diagnostic:');
try {
  const addresses = await dns.resolve4(host);
  console.log(`  DNS Status: RESOLVED -> ${addresses.join(', ')}`);
} catch (dnsErr) {
  console.log(`  DNS Status: UNRESOLVED / ENOTFOUND (${dnsErr.code || dnsErr.message})`);
  console.log('  -> DIAGNOSTIC: Hostname cannot be found in DNS.');
  console.log('  -> CAUSE: The Supabase project is on the Free Tier and has been PAUSED due to inactivity.');
  console.log('  -> ACTION REQUIRED: Restore the project at https://supabase.com/dashboard');
}

console.log('\n3. Direct REST Reachability Test:');
try {
  const res = await fetch(`${cleanUrl}/rest/v1/`, {
    headers: {
      apikey: cleanAnon || cleanService,
      Authorization: `Bearer ${cleanAnon || cleanService}`,
    },
    signal: AbortSignal.timeout(5000),
  });
  console.log(`  HTTP Status: ${res.status} ${res.statusText}`);
} catch (fetchErr) {
  console.log(`  Fetch Status: FAILED ("${fetchErr.message}")`);
  console.log(`  Error Cause: ${fetchErr.cause?.message || 'Host unreachable'}`);
}

console.log('\n=== DIAGNOSTIC CHECK COMPLETED ===');
