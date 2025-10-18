import Database from 'better-sqlite3';
import { join } from 'path';

const dbPath = join(process.cwd(), 'dev.db');

function getDB() {
  return new Database(dbPath);
}

// Helper functions
export const database = {
  // Existing functions (keep these)
  getUserByAddress(address: string) {
    const db = getDB();
    try {
      const stmt = db.prepare('SELECT * FROM users WHERE address = ?');
      return stmt.get(address) as any;
    } finally {
      db.close();
    }
  },

  createUser(address: string, signature: string) {
    const db = getDB();
    try {
      const stmt = db.prepare(`
        INSERT INTO users (address, signature, is_signed) 
        VALUES (?, ?, 1)
        ON CONFLICT(address) 
        DO UPDATE SET signature = ?, is_signed = 1
      `);
      stmt.run(address, signature, signature);
    } finally {
      db.close();
    }
  },

  getQuests() {
    const db = getDB();
    try {
      const stmt = db.prepare('SELECT * FROM quests WHERE active = 1 ORDER BY id LIMIT 5');
      return stmt.all() as any[];
    } finally {
      db.close();
    }
  },

  // Land functions
  getLandsByOwner(address: string) {
    const db = getDB();
    try {
      const stmt = db.prepare('SELECT * FROM lands WHERE owner_address = ? ORDER BY created_at DESC');
      return stmt.all(address) as any[];
    } finally {
      db.close();
    }
  },

  getLandById(id: number) {
    const db = getDB();
    try {
      const stmt = db.prepare('SELECT * FROM lands WHERE id = ?');
      return stmt.get(id) as any;
    } finally {
      db.close();
    }
  },

  createLand(land: any) {
    const db = getDB();
    try {
      const stmt = db.prepare(`
        INSERT INTO lands (name, area, location, soil_type, coordinates, status, owner_address) 
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `);
      const result = stmt.run(
        land.name,
        land.area,
        land.location,
        land.soilType,
        JSON.stringify(land.coordinates || null),
        land.status || 'active',
        land.ownerAddress
      );
      return result.lastInsertRowid;
    } finally {
      db.close();
    }
  },

  updateLand(id: number, updates: any) {
    const db = getDB();
    try {
      const setClause = Object.keys(updates)
        .map(key => `${key} = ?`)
        .join(', ');
      
      const stmt = db.prepare(`
        UPDATE lands 
        SET ${setClause}, updated_at = CURRENT_TIMESTAMP 
        WHERE id = ?
      `);
      
      const values = Object.values(updates);
      values.push(id);
      
      stmt.run(...values);
      return true;
    } finally {
      db.close();
    }
  },

  deleteLand(id: number) {
    const db = getDB();
    try {
      const stmt = db.prepare('DELETE FROM lands WHERE id = ?');
      stmt.run(id);
      return true;
    } finally {
      db.close();
    }
  },

  // Plant functions
  getPlantsByOwner(address: string) {
    const db = getDB();
    try {
      const stmt = db.prepare(`
        SELECT p.*, l.name as land_name 
        FROM plants p 
        LEFT JOIN lands l ON p.land_id = l.id 
        WHERE p.owner_address = ? 
        ORDER BY p.created_at DESC
      `);
      return stmt.all(address) as any[];
    } finally {
      db.close();
    }
  },

  getPlantsByLand(landId: number) {
    const db = getDB();
    try {
      const stmt = db.prepare('SELECT * FROM plants WHERE land_id = ? ORDER BY created_at DESC');
      return stmt.all(landId) as any[];
    } finally {
      db.close();
    }
  },

  createPlant(plant: any) {
    const db = getDB();
    try {
      const stmt = db.prepare(`
        INSERT INTO plants (name, scientific_name, variety, planting_date, harvest_date, land_id, quantity, status, health_status, owner_address) 
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `);
      const result = stmt.run(
        plant.name,
        plant.scientificName,
        plant.variety,
        plant.plantingDate,
        plant.harvestDate,
        plant.landId,
        plant.quantity,
        plant.status || 'seedling',
        plant.healthStatus || 'good',
        plant.ownerAddress
      );
      return result.lastInsertRowid;
    } finally {
      db.close();
    }
  },

  // NEW: Update plant function
  updatePlant(id: number, updates: any) {
    const db = getDB();
    try {
      const setClause = Object.keys(updates)
        .map(key => `${key} = ?`)
        .join(', ');
      
      const stmt = db.prepare(`
        UPDATE plants 
        SET ${setClause}, updated_at = CURRENT_TIMESTAMP 
        WHERE id = ?
      `);
      
      const values = Object.values(updates);
      values.push(id);
      
      stmt.run(...values);
      return true;
    } finally {
      db.close();
    }
  },

  // NEW: Delete plant function
  deletePlant(id: number) {
    const db = getDB();
    try {
      // Check if plant has treatments
      const treatmentsStmt = db.prepare('SELECT COUNT(*) as count FROM treatments WHERE plant_id = ?');
      const treatments = treatmentsStmt.get(id) as any;
      
      if (treatments.count > 0) {
        throw new Error('Cannot delete plant that has treatments');
      }

      const stmt = db.prepare('DELETE FROM plants WHERE id = ?');
      stmt.run(id);
      return true;
    } finally {
      db.close();
    }
  },

  // Treatment functions
  getTreatmentsByOwner(address: string) {
    const db = getDB();
    try {
      const stmt = db.prepare(`
        SELECT t.*, p.name as plant_name, l.name as land_name 
        FROM treatments t 
        LEFT JOIN plants p ON t.plant_id = p.id 
        LEFT JOIN lands l ON t.land_id = l.id 
        WHERE t.owner_address = ? 
        ORDER BY t.date DESC
      `);
      return stmt.all(address) as any[];
    } finally {
      db.close();
    }
  },

  createTreatment(treatment: any) {
    const db = getDB();
    try {
      const stmt = db.prepare(`
        INSERT INTO treatments (plant_id, land_id, type, description, date, materials, quantity_used, unit, cost, technician, owner_address) 
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `);
      const result = stmt.run(
        treatment.plantId,
        treatment.landId,
        treatment.type,
        treatment.description,
        treatment.date,
        JSON.stringify(treatment.materials || []),
        treatment.quantityUsed,
        treatment.unit,
        treatment.cost,
        treatment.technician,
        treatment.ownerAddress
      );
      return result.lastInsertRowid;
    } finally {
      db.close();
    }
  },

  // NEW: Get treatment by ID
  getTreatmentById(id: number) {
    const db = getDB();
    try {
      const stmt = db.prepare('SELECT * FROM treatments WHERE id = ?');
      return stmt.get(id) as any;
    } finally {
      db.close();
    }
  },

  // NEW: Update treatment function
  updateTreatment(id: number, updates: any) {
    const db = getDB();
    try {
      const setClause = Object.keys(updates)
        .map(key => `${key} = ?`)
        .join(', ');
      
      const stmt = db.prepare(`
        UPDATE treatments 
        SET ${setClause} 
        WHERE id = ?
      `);
      
      const values = Object.values(updates);
      values.push(id);
      
      stmt.run(...values);
      return true;
    } finally {
      db.close();
    }
  },

  // NEW: Delete treatment function
  deleteTreatment(id: number) {
    const db = getDB();
    try {
      const stmt = db.prepare('DELETE FROM treatments WHERE id = ?');
      stmt.run(id);
      return true;
    } finally {
      db.close();
    }
  },

  // Asset functions
  getAssetsByOwner(address: string) {
    const db = getDB();
    try {
      const stmt = db.prepare('SELECT * FROM assets WHERE owner_address = ? ORDER BY created_at DESC');
      return stmt.all(address) as any[];
    } finally {
      db.close();
    }
  },

  createAsset(asset: any) {
    const db = getDB();
    try {
      const stmt = db.prepare(`
        INSERT INTO assets (name, type, description, purchase_date, purchase_cost, current_value, status, location, owner_address) 
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
      `);
      const result = stmt.run(
        asset.name,
        asset.type,
        asset.description,
        asset.purchaseDate,
        asset.purchaseCost,
        asset.currentValue,
        asset.status || 'active',
        asset.location,
        asset.ownerAddress
      );
      return result.lastInsertRowid;
    } finally {
      db.close();
    }
  },

  // NEW: Update asset function
  updateAsset(id: number, updates: any) {
    const db = getDB();
    try {
      const setClause = Object.keys(updates)
        .map(key => `${key} = ?`)
        .join(', ');
      
      const stmt = db.prepare(`
        UPDATE assets 
        SET ${setClause}, updated_at = CURRENT_TIMESTAMP 
        WHERE id = ?
      `);
      
      const values = Object.values(updates);
      values.push(id);
      
      stmt.run(...values);
      return true;
    } finally {
      db.close();
    }
  },

  // NEW: Delete asset function
  deleteAsset(id: number) {
    const db = getDB();
    try {
      const stmt = db.prepare('DELETE FROM assets WHERE id = ?');
      stmt.run(id);
      return true;
    } finally {
      db.close();
    }
  },

  // Report functions
  getFarmSummary(address: string) {
    const db = getDB();
    try {
      const landsStmt = db.prepare('SELECT COUNT(*) as count, COALESCE(SUM(area), 0) as total_area FROM lands WHERE owner_address = ? AND status = "active"');
      const lands = landsStmt.get(address) as any;
      
      const plantsStmt = db.prepare('SELECT COUNT(*) as count FROM plants WHERE owner_address = ?');
      const plants = plantsStmt.get(address) as any;
      
      const treatmentsStmt = db.prepare('SELECT COUNT(*) as count FROM treatments WHERE owner_address = ?');
      const treatments = treatmentsStmt.get(address) as any;
      
      const assetsStmt = db.prepare('SELECT COUNT(*) as count FROM assets WHERE owner_address = ? AND status = "active"');
      const assets = assetsStmt.get(address) as any;
      
      const activePlantsStmt = db.prepare('SELECT COUNT(*) as count FROM plants WHERE owner_address = ? AND status != "harvested"');
      const activePlants = activePlantsStmt.get(address) as any;
      
      const upcomingHarvestsStmt = db.prepare('SELECT COUNT(*) as count FROM plants WHERE owner_address = ? AND harvest_date > date("now")');
      const upcomingHarvests = upcomingHarvestsStmt.get(address) as any;

      return {
        totalLands: lands.count,
        totalArea: lands.total_area,
        totalPlants: plants.count,
        totalTreatments: treatments.count,
        totalAssets: assets.count,
        activePlants: activePlants.count,
        upcomingHarvests: upcomingHarvests.count,
      };
    } finally {
      db.close();
    }
  },
};