const fs = require('node:fs');
const path = require('node:path');
const { createClient } = require('@supabase/supabase-js');

const envFile = path.resolve(__dirname, '../.env');
const loadEnv = () => {
  try {
    const content = fs.readFileSync(envFile, 'utf8');
    for (const line of content.split(/\r?\n/)) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('#')) continue;
      const [key, ...rest] = trimmed.split('=');
      const value = rest.join('=').trim();
      if (key && value !== undefined && process.env[key] === undefined) {
        process.env[key] = value.replace(/^"|"$/g, '');
      }
    }
  } catch {
    // ignore missing .env
  }
};

loadEnv();

const SUPABASE_URL = process.env.EXPO_PUBLIC_SUPABASE_URL || 'https://qlhccjufofrfxxfcigpv.supabase.co';
const SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || process.argv[3];

if (!SERVICE_ROLE_KEY) {
  console.error('ERROR: SUPABASE_SERVICE_ROLE_KEY is not set.');
  console.error('Set the service role key in the environment or pass it as the second argument.');
  console.error('Example (PowerShell): $env:SUPABASE_SERVICE_ROLE_KEY="<your-key>"; node scripts/insert-profile.js vivas5555@inbox.ru');
  process.exit(1);
}

const email = process.argv[2] || 'vivas5555@inbox.ru';
const full_name = 'Сергей';
const level = 'Начальный';
const balance = 1000;
const is_admin = false;

const supabase = createClient(SUPABASE_URL, SERVICE_ROLE_KEY);

(async () => {
  const userResult = await supabase.auth.admin.getUserByEmail(email);
  if (userResult.error) {
    console.error('ERROR fetching auth user by email:', userResult.error);
    process.exit(1);
  }

  const user = userResult.data.user;
  if (!user) {
    console.error('ERROR: Auth user not found for email', email);
    process.exit(1);
  }

  const id = user.id;
  const exists = await supabase.from('profiles').select('id').eq('id', id).maybeSingle();
  if (exists.error) {
    console.error('CHECK ERROR', exists.error);
    process.exit(1);
  }

  if (exists.data) {
    console.log('Profile already exists for', id);
    process.exit(0);
  }

  const { data, error } = await supabase.from('profiles').insert({
    id,
    email,
    full_name,
    level,
    balance,
    is_admin,
    created_at: new Date().toISOString(),
  });

  if (error) {
    console.error('ERROR inserting profile:', error);
    process.exit(1);
  }

  console.log('INSERTED', data);
})();
