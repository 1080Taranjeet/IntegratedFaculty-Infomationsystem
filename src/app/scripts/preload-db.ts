import * as dotenv from 'dotenv';
import path from 'path';

// Load environment variables from project root .env.local
const envPath = path.resolve(process.cwd(), '.env.local');
dotenv.config({ path: envPath });

console.log('');
console.log('╔═══════════════════════════════════════════════╗');
console.log('║   PRELOADING DATABASE MODULE                 ║');
console.log('╚═══════════════════════════════════════════════╝');
console.log(`📍 Loading env from: ${envPath}`);

// Debug: Show if vars are loaded
console.log(`🔑 MONGODB_URI: ${process.env.MONGODB_URI ? '✅ SET' : '❌ MISSING'}`);
console.log(`📊 DATABASE_NAME: ${process.env.DATABASE_NAME || '❌ MISSING'}`);
console.log('');

// Now import and run initDB
import { initDB } from '../lib/db/init';

async function preload() {
  try {
    // Double-check environment variables
    if (!process.env.MONGODB_URI) {
      throw new Error('MONGODB_URI is not defined in .env.local');
    }
    if (!process.env.DATABASE_NAME) {
      throw new Error('DATABASE_NAME is not defined in .env.local');
    }
    
    await initDB();
    console.log('✅ Database preloaded successfully');
    process.exit(0);
  } catch (error) {
    console.error('❌ Database preload failed:', error);
    process.exit(1);
  }
}

preload();