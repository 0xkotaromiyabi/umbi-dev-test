import { pgTable, serial, varchar, text, boolean, timestamp, integer, decimal, json } from 'drizzle-orm/pg-core';

// Existing tables (keep these)
export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  address: varchar('address', { length: 42 }).notNull().unique(),
  signature: text('signature'),
  isSigned: boolean('is_signed').default(false),
  createdAt: timestamp('created_at').defaultNow(),
});

export const quests = pgTable('quests', {
  id: serial('id').primaryKey(),
  title: varchar('title', { length: 255 }).notNull(),
  description: text('description').notNull(),
  active: boolean('active').default(true),
  createdAt: timestamp('created_at').defaultNow(),
});

// New tables for Asset Management System
export const lands = pgTable('lands', {
  id: serial('id').primaryKey(),
  name: varchar('name', { length: 255 }).notNull(),
  area: decimal('area', { precision: 10, scale: 2 }).notNull(), // dalam hektar
  location: varchar('location', { length: 500 }).notNull(),
  soilType: varchar('soil_type', { length: 100 }).notNull(),
  coordinates: json('coordinates'), // { latitude: number, longitude: number }
  status: varchar('status', { length: 50 }).default('active'), // active, inactive, maintenance
  ownerAddress: varchar('owner_address', { length: 42 }).notNull(),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
});

export const plants = pgTable('plants', {
  id: serial('id').primaryKey(),
  name: varchar('name', { length: 255 }).notNull(),
  scientificName: varchar('scientific_name', { length: 255 }),
  variety: varchar('variety', { length: 255 }),
  plantingDate: timestamp('planting_date').notNull(),
  harvestDate: timestamp('harvest_date'),
  landId: integer('land_id').references(() => lands.id),
  quantity: integer('quantity').notNull(),
  status: varchar('status', { length: 50 }).default('seedling'), // seedling, growing, harvesting, harvested
  healthStatus: varchar('health_status', { length: 50 }).default('good'), // excellent, good, fair, poor
  ownerAddress: varchar('owner_address', { length: 42 }).notNull(),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
});

export const treatments = pgTable('treatments', {
  id: serial('id').primaryKey(),
  plantId: integer('plant_id').references(() => plants.id),
  landId: integer('land_id').references(() => lands.id),
  type: varchar('type', { length: 100 }).notNull(), // fertilization, pest_control, watering, pruning, harvesting, soil_treatment
  description: text('description').notNull(),
  date: timestamp('date').notNull(),
  materials: json('materials'), // array of strings
  quantityUsed: decimal('quantity_used', { precision: 10, scale: 2 }),
  unit: varchar('unit', { length: 50 }),
  cost: decimal('cost', { precision: 15, scale: 2 }),
  technician: varchar('technician', { length: 255 }),
  ownerAddress: varchar('owner_address', { length: 42 }).notNull(),
  createdAt: timestamp('created_at').defaultNow(),
});

export const assets = pgTable('assets', {
  id: serial('id').primaryKey(),
  name: varchar('name', { length: 255 }).notNull(),
  type: varchar('type', { length: 100 }).notNull(), // equipment, vehicle, building, tool
  description: text('description'),
  purchaseDate: timestamp('purchase_date'),
  purchaseCost: decimal('purchase_cost', { precision: 15, scale: 2 }),
  currentValue: decimal('current_value', { precision: 15, scale: 2 }),
  status: varchar('status', { length: 50 }).default('active'), // active, maintenance, retired
  location: varchar('location', { length: 500 }),
  ownerAddress: varchar('owner_address', { length: 42 }).notNull(),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
});

// Export types
export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;
export type Quest = typeof quests.$inferSelect;
export type NewQuest = typeof quests.$inferInsert;
export type Land = typeof lands.$inferSelect;
export type NewLand = typeof lands.$inferInsert;
export type Plant = typeof plants.$inferSelect;
export type NewPlant = typeof plants.$inferInsert;
export type Treatment = typeof treatments.$inferSelect;
export type NewTreatment = typeof treatments.$inferInsert;
export type Asset = typeof assets.$inferSelect;
export type NewAsset = typeof assets.$inferInsert;