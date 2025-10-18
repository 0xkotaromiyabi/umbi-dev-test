import Database from 'better-sqlite3';
import { join } from 'path';

function initDatabase() {
  console.log('🚀 Initializing SQLite database...');
  
  const dbPath = join(process.cwd(), 'dev.db');
  const db = new Database(dbPath);

  try {
    // Enable foreign keys and better performance
    db.pragma('journal_mode = WAL');
    db.pragma('foreign_keys = ON');

    // Create users table
    db.exec(`
      CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        address TEXT UNIQUE NOT NULL,
        signature TEXT,
        is_signed BOOLEAN DEFAULT 0,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);
    console.log('✅ Users table created');

    // Create quests table
    db.exec(`
      CREATE TABLE IF NOT EXISTS quests (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        description TEXT NOT NULL,
        active BOOLEAN DEFAULT 1,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);
    console.log('✅ Quests table created');

    // Insert sample quests
    const insertQuest = db.prepare(`
      INSERT OR IGNORE INTO quests (title, description, active) 
      VALUES (?, ?, ?)
    `);

    const quests = [
      ['Complete Profile Setup', 'Set up your complete profile with bio and social links', 1],
      ['First Transaction', 'Make your first on-chain transaction', 1],
      ['NFT Collector', 'Collect your first NFT from our collection', 1],
      ['Community Participant', 'Join our Discord and introduce yourself', 1],
      ['Referral Master', 'Refer 3 friends to the platform', 1],
    ];

    quests.forEach(quest => insertQuest.run(quest));
    console.log('✅ Sample quests inserted');

    console.log('🎉 Database initialization completed!');
    console.log(`📁 Database file: ${dbPath}`);
  } catch (error) {
    console.error('❌ Database initialization failed:', error);
    throw error;
  } finally {
    db.close();
  }
}

// Run if this file is executed directly
if (require.main === module) {
  initDatabase();
}

export { initDatabase };