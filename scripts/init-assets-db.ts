import Database from 'better-sqlite3';
import { join } from 'path';

function initAssetsDatabase() {
  console.log('🚀 Initializing Asset Management Database...');
  
  const dbPath = join(process.cwd(), 'dev.db');
  const db = new Database(dbPath);

  try {
    // Enable foreign keys and better performance
    db.pragma('journal_mode = WAL');
    db.pragma('foreign_keys = ON');

    // Create lands table
    db.exec(`
      CREATE TABLE IF NOT EXISTS lands (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        area REAL NOT NULL,
        location TEXT NOT NULL,
        soil_type TEXT NOT NULL,
        coordinates TEXT,
        status TEXT DEFAULT 'active',
        owner_address TEXT NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);
    console.log('✅ Lands table created');

    // Create plants table
    db.exec(`
      CREATE TABLE IF NOT EXISTS plants (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        scientific_name TEXT,
        variety TEXT,
        planting_date DATETIME NOT NULL,
        harvest_date DATETIME,
        land_id INTEGER,
        quantity INTEGER NOT NULL,
        status TEXT DEFAULT 'seedling',
        health_status TEXT DEFAULT 'good',
        owner_address TEXT NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (land_id) REFERENCES lands (id)
      )
    `);
    console.log('✅ Plants table created');

    // Create treatments table
    db.exec(`
      CREATE TABLE IF NOT EXISTS treatments (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        plant_id INTEGER,
        land_id INTEGER,
        type TEXT NOT NULL,
        description TEXT NOT NULL,
        date DATETIME NOT NULL,
        materials TEXT,
        quantity_used REAL,
        unit TEXT,
        cost REAL,
        technician TEXT,
        owner_address TEXT NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (plant_id) REFERENCES plants (id),
        FOREIGN KEY (land_id) REFERENCES lands (id)
      )
    `);
    console.log('✅ Treatments table created');

    // Create assets table
    db.exec(`
      CREATE TABLE IF NOT EXISTS assets (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        type TEXT NOT NULL,
        description TEXT,
        purchase_date DATETIME,
        purchase_cost REAL,
        current_value REAL,
        status TEXT DEFAULT 'active',
        location TEXT,
        owner_address TEXT NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);
    console.log('✅ Assets table created');

    // Insert sample data for demonstration
    const sampleLands = [
      ['Kebun Utama', 5.0, 'Desa Sukamaju', 'latosol', '{"latitude": -6.2088, "longitude": 106.8456}', 'active', '0x1234567890abcdef'],
      ['Lahan Eksperimen', 2.5, 'Desa Harapan', 'andosol', null, 'active', '0x1234567890abcdef'],
    ];

    const insertLand = db.prepare(`
      INSERT OR IGNORE INTO lands (name, area, location, soil_type, coordinates, status, owner_address) 
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);

    sampleLands.forEach(land => insertLand.run(land));
    console.log('✅ Sample lands inserted');

    console.log('🎉 Asset Management Database initialization completed!');
  } catch (error) {
    console.error('❌ Database initialization failed:', error);
    throw error;
  } finally {
    db.close();
  }
}

// Run if this file is executed directly
if (require.main === module) {
  initAssetsDatabase();
}

export { initAssetsDatabase };