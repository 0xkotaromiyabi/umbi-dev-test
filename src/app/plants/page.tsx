'use client';

import { useState, useEffect } from 'react';
import { useAccount } from 'wagmi';

interface Plant {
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
  land_name?: string;
}

interface Land {
  id: number;
  name: string;
}

export default function PlantsPage() {
  const { address } = useAccount();
  const [plants, setPlants] = useState<Plant[]>([]);
  const [lands, setLands] = useState<Land[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showCreateForm, setShowCreateForm] = useState(false);

  useEffect(() => {
    if (address) {
      fetchPlants();
      fetchLands();
    }
  }, [address]);

  const fetchPlants = async () => {
    try {
      setError(null);
      setLoading(true);
      
      const response = await fetch(`/api/plants?address=${address}`);
      
      if (!response.ok) {
        throw new Error(`Gagal memuat data tanaman: ${response.status}`);
      }
      
      const data = await response.json();
      setPlants(data.data || []);
    } catch (error) {
      console.error('Error fetching plants:', error);
      setError('Gagal memuat data tanaman. Silakan coba lagi.');
    } finally {
      setLoading(false);
    }
  };

  const fetchLands = async () => {
    try {
      const response = await fetch(`/api/lands?address=${address}`);
      if (response.ok) {
        const data = await response.json();
        setLands(data.data || []);
      }
    } catch (error) {
      console.error('Error fetching lands:', error);
    }
  };

  const handleCreatePlant = async (plantData: any) => {
    try {
      setError(null);
      
      const response = await fetch('/api/plants', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...plantData, address }),
      });

      if (!response.ok) {
        throw new Error(`Gagal membuat tanaman: ${response.status}`);
      }

      setShowCreateForm(false);
      await fetchPlants(); // Refresh data
    } catch (error) {
      console.error('Error creating plant:', error);
      setError('Gagal membuat tanaman. Silakan coba lagi.');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="container mx-auto px-4">
          <div className="flex justify-center items-center h-64">
            <div className="text-lg text-gray-600">Memuat data tanaman...</div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">🌱 Manajemen Tanaman</h1>
            <p className="text-gray-600 mt-2">Kelola data tanaman pertanian Anda</p>
          </div>
          <button
            onClick={() => setShowCreateForm(true)}
            className="bg-green-500 text-white px-4 py-2 rounded-lg hover:bg-green-600 transition-colors"
          >
            + Tambah Tanaman
          </button>
        </div>

        {/* Error Display */}
        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-6">
            <p>{error}</p>
            <button 
              onClick={fetchPlants}
              className="mt-2 bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600"
            >
              Coba Lagi
            </button>
          </div>
        )}

        {/* Plants Grid */}
        {plants.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-gray-500 text-lg mb-4">Belum ada data tanaman</div>
            <button
              onClick={() => setShowCreateForm(true)}
              className="bg-green-500 text-white px-6 py-2 rounded-lg hover:bg-green-600 transition-colors"
            >
              Tambah Tanaman Pertama
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {plants.map((plant) => (
              <PlantCard key={plant.id} plant={plant} onUpdate={fetchPlants} />
            ))}
          </div>
        )}

        {/* Create Form Modal */}
        {showCreateForm && (
          <CreatePlantForm
            lands={lands}
            onClose={() => setShowCreateForm(false)}
            onSubmit={handleCreatePlant}
          />
        )}
      </div>
    </div>
  );
}

// Plant Card Component
function PlantCard({ plant, onUpdate }: { plant: Plant; onUpdate: () => void }) {
  const statusColors = {
    seedling: 'bg-blue-100 text-blue-800',
    growing: 'bg-green-100 text-green-800',
    harvesting: 'bg-yellow-100 text-yellow-800',
    harvested: 'bg-gray-100 text-gray-800',
  };

  const healthColors = {
    excellent: 'text-green-600',
    good: 'text-blue-600',
    fair: 'text-yellow-600',
    poor: 'text-red-600',
  };

  const statusLabels = {
    seedling: 'Bibit',
    growing: 'Tumbuh',
    harvesting: 'Panen',
    harvested: 'Dipanen',
  };

  const healthLabels = {
    excellent: 'Sangat Baik',
    good: 'Baik',
    fair: 'Cukup',
    poor: 'Buruk',
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow">
      <div className="flex justify-between items-start mb-4">
        <h3 className="text-xl font-semibold text-gray-900">{plant.name}</h3>
        <span className={`px-3 py-1 rounded-full text-sm font-medium ${statusColors[plant.status]}`}>
          {statusLabels[plant.status]}
        </span>
      </div>
      
      <div className="space-y-3">
        {plant.scientificName && (
          <div className="text-sm text-gray-600">
            <span className="font-medium">Nama Ilmiah:</span> {plant.scientificName}
          </div>
        )}
        
        {plant.variety && (
          <div className="text-sm text-gray-600">
            <span className="font-medium">Varietas:</span> {plant.variety}
          </div>
        )}

        <div className="text-sm text-gray-600">
          <span className="font-medium">Ditanam:</span> {new Date(plant.plantingDate).toLocaleDateString('id-ID')}
        </div>

        {plant.harvestDate && (
          <div className="text-sm text-gray-600">
            <span className="font-medium">Perkiraan Panen:</span> {new Date(plant.harvestDate).toLocaleDateString('id-ID')}
          </div>
        )}

        <div className="text-sm text-gray-600">
          <span className="font-medium">Kuantitas:</span> {plant.quantity} tanaman
        </div>

        {plant.land_name && (
          <div className="text-sm text-gray-600">
            <span className="font-medium">Lahan:</span> {plant.land_name}
          </div>
        )}

        <div className="text-sm">
          <span className="font-medium">Kesehatan:</span>{' '}
          <span className={healthColors[plant.healthStatus]}>
            {healthLabels[plant.healthStatus]}
          </span>
        </div>
      </div>

      <div className="flex space-x-3 mt-6">
        <button className="flex-1 bg-blue-500 text-white py-2 px-4 rounded-lg hover:bg-blue-600 transition-colors">
          Detail
        </button>
        <button className="flex-1 bg-red-500 text-white py-2 px-4 rounded-lg hover:bg-red-600 transition-colors">
          Hapus
        </button>
      </div>
    </div>
  );
}

// Create Plant Form Component
function CreatePlantForm({ lands, onClose, onSubmit }: { 
  lands: Land[]; 
  onClose: () => void; 
  onSubmit: (data: any) => void;
}) {
  const [formData, setFormData] = useState({
    name: '',
    scientificName: '',
    variety: '',
    plantingDate: new Date().toISOString().split('T')[0],
    harvestDate: '',
    landId: '',
    quantity: '1',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const plantData = {
      name: formData.name,
      scientificName: formData.scientificName || undefined,
      variety: formData.variety || undefined,
      plantingDate: formData.plantingDate,
      harvestDate: formData.harvestDate || undefined,
      landId: formData.landId ? parseInt(formData.landId) : undefined,