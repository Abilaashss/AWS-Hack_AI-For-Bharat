/**
 * Database Initialization Script
 * Creates all DynamoDB tables
 * 
 * Usage: npx tsx scripts/init-db.ts
 */

import { createAllTables } from '../lib/db/schema';
import { validateEnv } from '../lib/config/env';

async function main() {
  console.log('🚀 Initializing database...\n');

  try {
    // Validate environment variables
    validateEnv();
    console.log('✓ Environment variables validated\n');

    // Create all tables
    await createAllTables();
    console.log('\n✅ Database initialization complete!');
  } catch (error) {
    console.error('\n❌ Database initialization failed:', error);
    process.exit(1);
  }
}

main();
