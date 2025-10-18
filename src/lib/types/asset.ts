// Land types
export interface Land {
  id: number;
  name: string;
  area: number;
  location: string;
  soilType: string;
  coordinates?: {
    latitude: number;
    longitude: number;
  };
  status: 'active' | 'inactive' | 'maintenance';
  ownerAddress: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateLandRequest {
  name: string;
  area: number;
  location: string;
  soilType: string;
  coordinates?: {
    latitude: number;
    longitude: number;
  };
}

export interface UpdateLandRequest {
  name?: string;
  area?: number;
  location?: string;
  soilType?: string;
  coordinates?: {
    latitude: number;
    longitude: number;
  };
  status?: 'active' | 'inactive' | 'maintenance';
}

// Plant types
export interface Plant {
  id: number;
  name: string;
  scientificName?: string;
  variety?: string;
  plantingDate: string;
  harvestDate?: string;
  landId?: number;
  quantity: number;
  status: 'seedling' | 'growing' | 'harvesting' | 'harvested';
  healthStatus: 'excellent' | 'good' | 'fair' | 'poor';
  ownerAddress: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreatePlantRequest {
  name: string;
  scientificName?: string;
  variety?: string;
  plantingDate: string;
  harvestDate?: string;
  landId?: number;
  quantity: number;
}

export interface UpdatePlantRequest {
  name?: string;
  scientificName?: string;
  variety?: string;
  plantingDate?: string;
  harvestDate?: string;
  landId?: number;
  quantity?: number;
  status?: 'seedling' | 'growing' | 'harvesting' | 'harvested';
  healthStatus?: 'excellent' | 'good' | 'fair' | 'poor';
}

// Treatment types
export interface Treatment {
  id: number;
  plantId?: number;
  landId?: number;
  type: 'fertilization' | 'pest_control' | 'watering' | 'pruning' | 'harvesting' | 'soil_treatment';
  description: string;
  date: string;
  materials: string[];
  quantityUsed?: number;
  unit?: string;
  cost?: number;
  technician?: string;
  ownerAddress: string;
  createdAt: string;
}

export interface CreateTreatmentRequest {
  plantId?: number;
  landId?: number;
  type: 'fertilization' | 'pest_control' | 'watering' | 'pruning' | 'harvesting' | 'soil_treatment';
  description: string;
  date: string;
  materials: string[];
  quantityUsed?: number;
  unit?: string;
  cost?: number;
  technician?: string;
}

// Asset types
export interface Asset {
  id: number;
  name: string;
  type: 'equipment' | 'vehicle' | 'building' | 'tool';
  description?: string;
  purchaseDate?: string;
  purchaseCost?: number;
  currentValue?: number;
  status: 'active' | 'maintenance' | 'retired';
  location?: string;
  ownerAddress: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateAssetRequest {
  name: string;
  type: 'equipment' | 'vehicle' | 'building' | 'tool';
  description?: string;
  purchaseDate?: string;
  purchaseCost?: number;
  currentValue?: number;
  location?: string;
}

// Report types
export interface FarmSummary {
  totalLands: number;
  totalArea: number;
  totalPlants: number;
  totalTreatments: number;
  totalAssets: number;
  activePlants: number;
  upcomingHarvests: number;
}

export interface LandReport {
  land: Land;
  plantCount: number;
  treatmentCount: number;
  plants: Plant[];
}

export interface PlantReport {
  plant: Plant;
  treatmentCount: number;
  totalTreatmentCost: number;
  land?: Land;
}