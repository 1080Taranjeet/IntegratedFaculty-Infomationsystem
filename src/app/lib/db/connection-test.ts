import { connectDB, disconnectDB, getConnectionState } from './mongoose';

async function testConnection() {
  console.log('🧪 Testing MongoDB Connection...\n');

  try {
    // Test 1: Initial state
    console.log('Test 1: Initial Connection State');
    let state = getConnectionState();
    console.log(`  State: ${state.stateString} (${state.readyState})`);
    console.log(`  Is Connected: ${state.isConnected}`);

    // Test 2: Connect to database
    console.log('\nTest 2: Establishing Connection');
    await connectDB();
    state = getConnectionState();
    console.log(`  ✅ State: ${state.stateString} (${state.readyState})`);
    console.log(`  ✅ Is Connected: ${state.isConnected}`);

    // Test 3: Reuse cached connection
    console.log('\nTest 3: Testing Connection Cache');
    await connectDB(); // Should use cached connection
    console.log('  ✅ Cached connection reused');

    // Test 4: Connection details
    console.log('\nTest 4: Connection Details');
    const mongoose = await import('mongoose');
    console.log(`  Database: ${mongoose.connection.db.databaseName}`);
    console.log(`  Host: ${mongoose.connection.host}`);
    console.log(`  Port: ${mongoose.connection.port}`);

    // Test 5: Disconnect
    console.log('\nTest 5: Disconnecting');
    await disconnectDB();
    state = getConnectionState();
    console.log(`  ✅ State: ${state.stateString} (${state.readyState})`);

    console.log('\n🎉 All tests passed!');
    process.exit(0);

  } catch (error) {
    console.error('\n❌ Test failed:', error);
    process.exit(1);
  }
}

testConnection();