import { connectDB, getConnectionState } from './mongoose';

export async function initDB() {
  if (typeof window !== 'undefined') return;

  const cached = global.mongoose;
  if (cached?.conn || cached?.promise) {
    console.log('📦 DB already initialized');
    return;
  }

  console.log('');
  console.log('╭───────────────────────────────────────────────╮');
  console.log('│ 🚀 INITIALIZING MONGODB CONNECTION            │');
  console.log('╰───────────────────────────────────────────────╯');

  try {
    // Check if env vars exist
    if (!process.env.MONGODB_URI) {
      throw new Error('MONGODB_URI is missing from .env.local');
    }
    if (!process.env.DATABASE_NAME) {
      throw new Error('DATABASE_NAME is missing from .env.local');
    }

    await connectDB();
    const state = getConnectionState();
    
    if (state.isConnected) {
      console.log('✅ DATABASE CONNECTION SUCCESSFUL');
      console.log(`📊 Status: ${state.stateString.toUpperCase()}`);
    }
    
    console.log('╰───────────────────────────────────────────────╯');
    console.log('');
  } catch (error: any) {
    console.error('❌ DATABASE INITIALIZATION ERROR:');
    console.error(`   ${error.message}`);
    
    // Provide helpful hints for common errors
    if (error.message.includes('authentication failed')) {
      console.error('');
      console.error('💡 HINT: Check your MongoDB Atlas credentials:');
      console.error('   1. Verify username/password in .env.local');
      console.error('   2. Check Network Access IP whitelist');
      console.error('   3. Ensure user has Database Access permissions');
    }
    
    if (process.env.NODE_ENV === 'production') {
      process.exit(1);
    }
    
    // In dev mode, continue without DB (optional)
    console.warn('⚠️  Continuing without database connection...');
  }
}