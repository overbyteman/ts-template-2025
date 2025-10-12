// Load environment variables FIRST, before any other imports
import { config } from 'dotenv';
import { join } from 'path';

// Load .env file from the apps/auth directory
const envPath = join(__dirname, '..', '.env');
const result = config({ path: envPath, override: true });

if (result.error) {
  console.error(`❌ Failed to load .env file: ${result.error.message}`);
} else {
  console.log(`✅ Environment loaded from: ${envPath}`);
}

// Validate critical variables
const critical = ['PQC_PASSWORD_ALGORITHM', 'JWT_SECRET', 'AUTH_SECRET'];
const missing = critical.filter(v => !process.env[v]);
if (missing.length > 0) {
  console.error(`❌ Missing critical environment variables: ${missing.join(', ')}`);
  console.error('Current PQC_PASSWORD_ALGORITHM:', process.env.PQC_PASSWORD_ALGORITHM);
} else {
  console.log('✅ All critical environment variables loaded');
  console.log('   PQC_PASSWORD_ALGORITHM:', process.env.PQC_PASSWORD_ALGORITHM);
}

// PQC service will be initialized when needed

// Export so this module must be imported first
export const ENV_LOADED = true;

