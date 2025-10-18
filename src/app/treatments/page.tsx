'use client';

import { useState, useEffect } from 'react';
import { useAccount } from 'wagmi';

interface Treatment {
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
  plant_name?: string;
  land_name?: string;
}

interface Plant {
  id: number;
  name: string;
}

interface Land {
  id: number;
  name: string;
}

export default function TreatmentsPage() {
  const { address } = useAccount();
  const [treatments, setTreatments] = useState<Treatment[]>([]);
  const [plants, setPlants] = useState<Plant[]>([]);
  const [lands, setLands] = useState<Land[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showCreateForm, setShowCreateForm] = useState(false);

  useEffect(() => {
    if (address) {
      fetchTreatments();
      fetchPlants();
      fetchLands();
    }
  }, [address]);

  const fetchTreatments = async () => {
    try {
      setError(null);
      setLoading(true);
      
      const response = await fetch(`/api/treatments?address=${address}`);
      
      if (!response.ok) {
        throw new Error(`Gagal memuat data penanganan: ${response.status}`);
      }
      
      const data = await response.json();
      setTreatments(data.data || []);
    } catch (error) {
      console.error('Error fetching treatments:', error);
      setError('Gagal memuat data penanganan. Silakan coba lagi.');
    } finally {
      setLoading(false);
    }
  };

  const fetchPlants = async () => {
    try {
      const response = await fetch(`/api/plants?address=${address}`);
      if (response.ok) {
        const data = await response.json();
        setPlants(data.data || []);
      }
    } catch (error) {
      console.error('Error fetching plants:', error);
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

  const handleCreateTreatment = async (treatmentData: any) => {
    try {
      setError(null);
      
      const response = await fetch('/api/treatments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...treatmentData, address }),
      });

      if (!response.ok) {
        throw new Error(`Gagal membuat penanganan: ${response.status}`);
      }

      setShowCreateForm(false);
      await fetchTreatments(); // Refresh data
    } catch (error) {
      console.error('Error creating treatment:', error);
      setError('Gagal membuat penanganan. Silakan coba lagi.');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="container mx-auto px-4">
          <div className="flex justify-center items-center h-64">
            <div className="text-lg text-gray-600">Memuat data penanganan...</div>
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
            <h1 className="text-3xl font-bold text-gray-900">🔧 Manajemen Penanganan</h1>
            <p className="text-gray-600 mt-2">Kelola aktivitas penanganan pertanian</p>
          </div>
          <button
            onClick={() => setShowCreateForm(true)}
            className="bg-green-500 text-white px-4 py-2 rounded-lg hover:bg-green-600 transition-colors"
          >
            + Tambah Penanganan
          </button>
        </div>

        {/* Error Display */}
        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-6">
            <p>{error}</p>
            <button 
              onClick={fetchTreatments}
              className="mt-2 bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600"
            >
              Coba Lagi
            </button>
          </div>
        )}

        {/* Treatments List */}
        {treatments.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-gray-500 text-lg mb-4">Belum ada data penanganan</div>
            <button
              onClick={() => setShowCreateForm(true)}
              className="bg-green-500 text-white px-6 py-2 rounded-lg hover:bg-green-600 transition-colors"
            >
              Tambah Penanganan Pertama
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {treatments.map((treatment) => (
              <TreatmentCard key={treatment.id} treatment={treatment} />
            ))}
          </div>
        )}

        {/* Create Form Modal */}
        {showCreateForm && (
          <CreateTreatmentForm
            plants={plants}
            lands={lands}
            onClose={() => setShowCreateForm(false)}
            onSubmit={handleCreateTreatment}
          />
        )}
      </div>
    </div>
  );
}

// Treatment Card Component
function TreatmentCard({ treatment }: { treatment: Treatment }) {
  const typeIcons = {
    fertilization: '🧪',
    pest_control: '🐛',
    watering: '💧',
    pruning: '✂️',
    harvesting: '🌾',
    soil_treatment: '🌱',
  };

  const typeLabels = {
    fertilization: 'Pemupukan',
    pest_control: 'Pengendalian Hama',
    watering: 'Penyiraman',
    pruning: 'Pemangkasan',
    harvesting: 'Panen',
    soil_treatment: 'Perawatan Tanah',
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow">
      <div className="flex justify-between items-start mb-4">
        <div className="flex items-center space-x-3">
          <span className="text-2xl">{typeIcons[treatment.type]}</span>
          <div>
            <h3 className="text-lg font-semibold text-gray-900">
              {typeLabels[treatment.type]}
            </h3>
            <p className="text-sm text-gray-600">
              {new Date(treatment.date).toLocaleDateString('id-ID', {
                weekday: 'long',
                year: 'numeric',
                month: 'long',
                day: 'numeric'
              })}
            </p>
          </div>
        </div>
        {treatment.cost && (
          <span className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm font-medium">
            Rp {treatment.cost.toLocaleString('id-ID')}
          </span>
        )}
      </div>
      
      <div className="space-y-3">
        <p className="text-gray-700">{treatment.description}</p>
        
        {treatment.materials && treatment.materials.length > 0 && (
          <div className="text-sm text-gray-600">
            <span className="font-medium">Bahan:</span>{' '}
            {treatment.materials.join(', ')}
          </div>
        )}

        {(treatment.quantityUsed && treatment.unit) && (
          <div className="text-sm text-gray-600">
            <span className="font-medium">Jumlah:</span> {treatment.quantityUsed} {treatment.unit}
          </div>
        )}

        {treatment.technician && (
          <div className="text-sm text-gray-600">
            <span className="font-medium">Teknisi:</span> {treatment.technician}
          </div>
        )}

        <div className="flex space-x-4 text-sm text-gray-600">
          {treatment.plant_name && (
            <span>🌱 {treatment.plant_name}</span>
          )}
          {treatment.land_name && (
            <span>🏞️ {treatment.land_name}</span>
          )}
        </div>
      </div>
    </div>
  );
}

// Create Treatment Form Component
function CreateTreatmentForm({ plants, lands, onClose, onSubmit }: { 
  plants: Plant[];
  lands: Land[];
  onClose: () => void;
  onSubmit: (data: any) => void;
}) {
  const [formData, setFormData] = useState({
    type: 'fertilization',
    description: '',
    date: new Date().toISOString().split('T')[0],
    plantId: '',
    landId: '',
    materials: [''],
    quantityUsed: '',
    unit: '',
    cost: '',
    technician: '',
  });

  const treatmentTypes = [
    { value: 'fertilization', label: 'Pemupukan', icon: '🧪' },
    { value: 'pest_control', label: 'Pengendalian Hama', icon: '🐛' },
    { value: 'watering', label: 'Penyiraman', icon: '💧' },
    { value: 'pruning', label: 'Pemangkasan', icon: '✂️' },
    { value: 'harvesting', label: 'Panen', icon: '🌾' },
    { value: 'soil_treatment', label: 'Perawatan Tanah', icon: '🌱' },
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const treatmentData = {
      type: formData.type,
      description: formData.description,
      date: formData.date,
      plantId: formData.plantId ? parseInt(formData.plantId) : undefined,
      landId: formData.landId ? parseInt(formData.landId) : undefined,
      materials: formData.materials.filter(m => m.trim() !== ''),
      quantityUsed: formData.quantityUsed ? parseFloat(formData.quantityUsed) : undefined,
      unit: formData.unit || undefined,
      cost: formData.cost ? parseFloat(formData.cost) : undefined,
      technician: formData.technician || undefined,
    };

    onSubmit(treatmentData);
  };

  const addMaterial = () => {
    setFormData({ ...formData, materials: [...formData.materials, ''] });
  };

  const updateMaterial = (index: number, value: string) => {
    const newMaterials = [...formData.materials];
    newMaterials[index] = value;
    setFormData({ ...formData, materials: newMaterials });
  };

  const removeMaterial = (index: number) => {
    const newMaterials = formData.materials.filter((_, i) => i !== index);
    setFormData({ ...formData, materials: newMaterials });
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-20">
      <div className="bg-white rounded-lg p-6 max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
        <h3 className="text-xl font-semibold mb-4">Tambah Penanganan Baru</h3>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Jenis Penanganan *
            </label>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
              {treatmentTypes.map((type) => (
                <button
                  key={type.value}
                  type="button"
                  onClick={() => setFormData({ ...formData, type: type.value })}
                  className={`p-3 border rounded-lg text-center transition-colors ${
                    formData.type === type.value
                      ? 'border-green-500 bg-green-50 text-green-700'
                      : 'border-gray-300 hover:border-gray-400'
                  }`}
                >
                  <div className="text-lg mb-1">{type.icon}</div>
                  <div className="text-sm">{type.label}</div>
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Deskripsi *
            </label>
            <textarea
              required
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
              rows={3}
              placeholder="Jelaskan aktivitas penanganan yang dilakukan..."
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Tanggal *
            </label>
            <input
              type="date"
              required
              value={formData.date}
              onChange={(e) => setFormData({ ...formData, date: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Tanaman (opsional)
              </label>
              <select
                value={formData.plantId}
                onChange={(e) => setFormData({ ...formData, plantId: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
              >
                <option value="">Pilih Tanaman</option>
                {plants.map(plant => (
                  <option key={plant.id} value={plant.id}>
                    {plant.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Lahan (opsional)
              </label>
              <select
                value={formData.landId}
                onChange={(e) => setFormData({ ...formData, landId: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
              >
                <option value="">Pilih Lahan</option>
                {lands.map(land => (
                  <option key={land.id} value={land.id}>
                    {land.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Bahan yang Digunakan
            </label>
            <div className="space-y-2">
              {formData.materials.map((material, index) => (
                <div key={index} className="flex space-x-2">
                  <input
                    type="text"
                    value={material}
                    onChange={(e) => updateMaterial(index, e.target.value)}
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                    placeholder="Nama bahan..."
                  />
                  {formData.materials.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeMaterial(index)}
                      className="px-3 py-2 bg-red-500 text-white rounded-md hover:bg-red-600"
                    >
                      Hapus
                    </button>
                  )}
                </div>
              ))}
              <button
                type="button"
                onClick={addMaterial}
                className="px-4 py-2 bg-gray-500 text-white rounded-md hover:bg-gray-600"
              >
                + Tambah Bahan
              </button>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Jumlah (opsional)
              </label>
              <input
                type="number"
                step="0.01"
                value={formData.quantityUsed}
                onChange={(e) => setFormData({ ...formData, quantityUsed: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                placeholder="0.00"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Satuan (opsional)
              </label>
              <input
                type="text"
                value={formData.unit}
                onChange={(e) => setFormData({ ...formData, unit: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                placeholder="kg, liter, etc"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Biaya (opsional)
              </label>
              <input
                type="number"
                value={formData.cost}
                onChange={(e) => setFormData({ ...formData, cost: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                placeholder="0"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Teknisi (opsional)
            </label>
            <input
              type="text"
              value={formData.technician}
              onChange={(e) => setFormData({ ...formData, technician: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
              placeholder="Nama teknisi..."
            />
          </div>

          <div className="flex space-x-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 bg-gray-500 text-white py-2 rounded hover:bg-gray-600 transition-colors"
            >
              Batal
            </button>
            <button
              type="submit"
              className="flex-1 bg-green-500 text-white py-2 rounded hover:bg-green-600 transition-colors"
            >
              Simpan
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}