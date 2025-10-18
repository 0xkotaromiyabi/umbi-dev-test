'use client';

import { useState, useEffect } from 'react';
import { useAccount } from 'wagmi';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';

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

interface Treatment {
  id: number;
  type: string;
  description: string;
  date: string;
  materials: string[];
  quantityUsed?: number;
  unit?: string;
  cost?: number;
  technician?: string;
}

interface Land {
  id: number;
  name: string;
}

export default function PlantDetailPage() {
  const { address } = useAccount();
  const params = useParams();
  const router = useRouter();
  const plantId = parseInt(params.id as string);
  
  const [plant, setPlant] = useState<Plant | null>(null);
  const [treatments, setTreatments] = useState<Treatment[]>([]);
  const [lands, setLands] = useState<Land[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showEditForm, setShowEditForm] = useState(false);

  useEffect(() => {
    if (address && plantId) {
      fetchPlantDetail();
      fetchTreatments();
      fetchLands();
    }
  }, [address, plantId]);

  const fetchPlantDetail = async () => {
    try {
      setError(null);
      setLoading(true);
      
      const response = await fetch(`/api/plants?address=${address}`);
      
      if (!response.ok) {
        throw new Error(`Gagal memuat data tanaman: ${response.status}`);
      }
      
      const data = await response.json();
      const foundPlant = data.data.find((p: Plant) => p.id === plantId);
      
      if (!foundPlant) {
        throw new Error('Tanaman tidak ditemukan');
      }
      
      setPlant(foundPlant);
    } catch (error) {
      console.error('Error fetching plant detail:', error);
      setError(error instanceof Error ? error.message : 'Gagal memuat data tanaman');
    } finally {
      setLoading(false);
    }
  };

  const fetchTreatments = async () => {
    try {
      const response = await fetch(`/api/treatments?address=${address}`);
      if (response.ok) {
        const data = await response.json();
        const plantTreatments = data.data.filter((t: any) => t.plantId === plantId);
        setTreatments(plantTreatments);
      }
    } catch (error) {
      console.error('Error fetching treatments:', error);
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

  const handleUpdatePlant = async (updates: any) => {
    try {
      setError(null);
      
      const response = await fetch(`/api/plants/${plantId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...updates, address }),
      });

      if (!response.ok) {
        throw new Error(`Gagal mengupdate tanaman: ${response.status}`);
      }

      setShowEditForm(false);
      await fetchPlantDetail(); // Refresh data
    } catch (error) {
      console.error('Error updating plant:', error);
      setError('Gagal mengupdate tanaman. Silakan coba lagi.');
    }
  };

  const handleDeletePlant = async () => {
    if (!confirm('Apakah Anda yakin ingin menghapus tanaman ini? Tindakan ini tidak dapat dibatalkan.')) {
      return;
    }

    try {
      setError(null);
      
      const response = await fetch(`/api/plants/${plantId}?address=${address}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        throw new Error(`Gagal menghapus tanaman: ${response.status}`);
      }

      router.push('/plants');
    } catch (error) {
      console.error('Error deleting plant:', error);
      setError('Gagal menghapus tanaman. Pastikan tidak ada penanganan yang terkait dengan tanaman ini.');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="container mx-auto px-4">
          <div className="flex justify-center items-center h-64">
            <div className="text-lg text-gray-600">Memuat detail tanaman...</div>
          </div>
        </div>
      </div>
    );
  }

  if (error && !plant) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="container mx-auto px-4">
          <div className="text-center py-12">
            <div className="text-red-600 text-lg mb-4">{error}</div>
            <Link href="/plants" className="bg-blue-500 text-white px-6 py-2 rounded-lg hover:bg-blue-600">
              Kembali ke Daftar Tanaman
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (!plant) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="container mx-auto px-4">
          <div className="text-center py-12">
            <div className="text-gray-600 text-lg mb-4">Tanaman tidak ditemukan</div>
            <Link href="/plants" className="bg-blue-500 text-white px-6 py-2 rounded-lg hover:bg-blue-600">
              Kembali ke Daftar Tanaman
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const statusColors = {
    seedling: 'bg-blue-100 text-blue-800',
    growing: 'bg-green-100 text-green-800',
    harvesting: 'bg-yellow-100 text-yellow-800',
    harvested: 'bg-gray-100 text-gray-800',
  };

  const statusLabels = {
    seedling: 'Bibit',
    growing: 'Sedang Tumbuh',
    harvesting: 'Siap Panen',
    harvested: 'Sudah Dipanen',
  };

  const healthColors = {
    excellent: 'text-green-600',
    good: 'text-blue-600',
    fair: 'text-yellow-600',
    poor: 'text-red-600',
  };

  const healthLabels = {
    excellent: 'Sangat Baik',
    good: 'Baik',
    fair: 'Cukup',
    poor: 'Buruk',
  };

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
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="flex justify-between items-start mb-8">
          <div>
            <Link href="/plants" className="text-blue-500 hover:text-blue-600 mb-4 inline-block">
              ← Kembali ke Daftar Tanaman
            </Link>
            <h1 className="text-3xl font-bold text-gray-900">{plant.name}</h1>
            <p className="text-gray-600 mt-2">Detail informasi tanaman</p>
          </div>
          <div className="flex space-x-3">
            <button
              onClick={() => setShowEditForm(true)}
              className="bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600 transition-colors"
            >
              Edit
            </button>
            <button
              onClick={handleDeletePlant}
              className="bg-red-500 text-white px-4 py-2 rounded-lg hover:bg-red-600 transition-colors"
            >
              Hapus
            </button>
          </div>
        </div>

        {/* Error Display */}
        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-6">
            <p>{error}</p>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Plant Information */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white rounded-lg shadow-md p-6">
              <h2 className="text-xl font-semibold mb-4">Informasi Tanaman</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">Nama Tanaman</label>
                  <p className="mt-1 text-gray-900">{plant.name}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Status</label>
                  <span className={`mt-1 px-3 py-1 rounded-full text-sm font-medium ${statusColors[plant.status]}`}>
                    {statusLabels[plant.status]}
                  </span>
                </div>
                {plant.scientificName && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Nama Ilmiah</label>
                    <p className="mt-1 text-gray-900 italic">{plant.scientificName}</p>
                  </div>
                )}
                {plant.variety && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Varietas</label>
                    <p className="mt-1 text-gray-900">{plant.variety}</p>
                  </div>
                )}
                <div>
                  <label className="block text-sm font-medium text-gray-700">Tanggal Tanam</label>
                  <p className="mt-1 text-gray-900">
                    {new Date(plant.plantingDate).toLocaleDateString('id-ID', {
                      weekday: 'long',
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric'
                    })}
                  </p>
                </div>
                {plant.harvestDate && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Perkiraan Panen</label>
                    <p className="mt-1 text-gray-900">
                      {new Date(plant.harvestDate).toLocaleDateString('id-ID', {
                        weekday: 'long',
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric'
                      })}
                    </p>
                  </div>
                )}
                <div>
                  <label className="block text-sm font-medium text-gray-700">Kuantitas</label>
                  <p className="mt-1 text-gray-900">{plant.quantity} tanaman</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Kesehatan</label>
                  <p className={`mt-1 font-medium ${healthColors[plant.healthStatus]}`}>
                    {healthLabels[plant.healthStatus]}
                  </p>
                </div>
                {plant.land_name && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Lahan</label>
                    <Link 
                      href={`/lands/${plant.landId}`}
                      className="mt-1 text-blue-500 hover:text-blue-600"
                    >
                      {plant.land_name}
                    </Link>
                  </div>
                )}
                <div>
                  <label className="block text-sm font-medium text-gray-700">Dibuat</label>
                  <p className="mt-1 text-gray-900">
                    {new Date(plant.createdAt).toLocaleDateString('id-ID')}
                  </p>
                </div>
              </div>
            </div>

            {/* Treatments Section */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-semibold">Riwayat Penanganan</h2>
                <Link
                  href={`/treatments?plantId=${plant.id}`}
                  className="bg-yellow-500 text-white px-4 py-2 rounded-lg hover:bg-yellow-600 transition-colors"
                >
                  + Tambah Penanganan
                </Link>
              </div>

              {treatments.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  Belum ada penanganan untuk tanaman ini
                </div>
              ) : (
                <div className="space-y-4">
                  {treatments.map((treatment) => (
                    <div key={treatment.id} className="border rounded-lg p-4 hover:bg-gray-50">
                      <div className="flex justify-between items-start">
                        <div className="flex items-center space-x-3">
                          <span className="text-2xl">{typeIcons[treatment.type as keyof typeof typeIcons]}</span>
                          <div>
                            <h3 className="font-semibold text-gray-900">
                              {typeLabels[treatment.type as keyof typeof typeLabels]}
                            </h3>
                            <p className="text-sm text-gray-600">
                              {new Date(treatment.date).toLocaleDateString('id-ID')}
                            </p>
                          </div>
                        </div>
                        {treatment.cost && (
                          <span className="px-2 py-1 bg-green-100 text-green-800 rounded text-sm">
                            Rp {treatment.cost.toLocaleString('id-ID')}
                          </span>
                        )}
                      </div>
                      <p className="mt-2 text-gray-700">{treatment.description}</p>
                      {treatment.materials && treatment.materials.length > 0 && (
                        <p className="mt-1 text-sm text-gray-600">
                          <span className="font-medium">Bahan:</span> {treatment.materials.join(', ')}
                        </p>
                      )}
                      {(treatment.quantityUsed && treatment.unit) && (
                        <p className="mt-1 text-sm text-gray-600">
                          <span className="font-medium">Jumlah:</span> {treatment.quantityUsed} {treatment.unit}
                        </p>
                      )}
                      {treatment.technician && (
                        <p className="mt-1 text-sm text-gray-600">
                          <span className="font-medium">Teknisi:</span> {treatment.technician}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Quick Actions Sidebar */}
          <div className="space-y-6">
            <div className="bg-white rounded-lg shadow-md p-6">
              <h3 className="text-lg font-semibold mb-4">Aksi Cepat</h3>
              <div className="space-y-3">
                <Link
                  href={`/treatments?plantId=${plant.id}`}
                  className="block w-full bg-yellow-500 text-white text-center py-2 rounded-lg hover:bg-yellow-600 transition-colors"
                >
                  🔧 Tambah Penanganan
                </Link>
                <button
                  onClick={() => setShowEditForm(true)}
                  className="block w-full bg-blue-500 text-white text-center py-2 rounded-lg hover:bg-blue-600 transition-colors"
                >
                  ✏️ Edit Tanaman
                </button>
                {plant.landId && (
                  <Link
                    href={`/lands/${plant.landId}`}
                    className="block w-full bg-green-500 text-white text-center py-2 rounded-lg hover:bg-green-600 transition-colors"
                  >
                    🏞️ Lihat Lahan
                  </Link>
                )}
              </div>
            </div>

            {/* Statistics */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <h3 className="text-lg font-semibold mb-4">Statistik</h3>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span>Total Penanganan</span>
                  <span className="font-semibold">{treatments.length}</span>
                </div>
                <div className="flex justify-between">
                  <span>Kuantitas</span>
                  <span className="font-semibold">{plant.quantity}</span>
                </div>
                <div className="flex justify-between">
                  <span>Status</span>
                  <span className={`font-semibold ${statusColors[plant.status]}`}>
                    {statusLabels[plant.status]}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Kesehatan</span>
                  <span className={`font-semibold ${healthColors[plant.healthStatus]}`}>
                    {healthLabels[plant.healthStatus]}
                  </span>
                </div>
              </div>
            </div>

            {/* Health Status */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <h3 className="text-lg font-semibold mb-4">Status Kesehatan</h3>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span>Kondisi Saat Ini</span>
                  <span className={`font-semibold ${healthColors[plant.healthStatus]}`}>
                    {healthLabels[plant.healthStatus]}
                  </span>
                </div>
                {plant.healthStatus === 'poor' && (
                  <div className="bg-red-50 border border-red-200 rounded p-3">
                    <p className="text-red-800 text-sm">
                      ⚠️ Tanaman membutuhkan perhatian segera. Pertimbangkan untuk melakukan penanganan.
                    </p>
                  </div>
                )}
                {plant.healthStatus === 'fair' && (
                  <div className="bg-yellow-50 border border-yellow-200 rounded p-3">
                    <p className="text-yellow-800 text-sm">
                      ℹ️ Tanaman dalam kondisi cukup. Pantau perkembangan secara rutin.
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Edit Form Modal */}
        {showEditForm && (
          <EditPlantForm
            plant={plant}
            lands={lands}
            onClose={() => setShowEditForm(false)}
            onSubmit={handleUpdatePlant}
          />
        )}
      </div>
    </div>
  );
}

// Edit Plant Form Component
function EditPlantForm({ plant, lands, onClose, onSubmit }: { 
  plant: Plant;
  lands: Land[];
  onClose: () => void;
  onSubmit: (data: any) => void;
}) {
  const [formData, setFormData] = useState({
    name: plant.name,
    scientificName: plant.scientificName || '',
    variety: plant.variety || '',
    plantingDate: plant.plantingDate.split('T')[0],
    harvestDate: plant.harvestDate ? plant.harvestDate.split('T')[0] : '',
    landId: plant.landId?.toString() || '',
    quantity: plant.quantity.toString(),
    status: plant.status,
    healthStatus: plant.healthStatus,
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const updates = {
      name: formData.name,
      scientificName: formData.scientificName || undefined,
      variety: formData.variety || undefined,
      plantingDate: formData.plantingDate,
      harvestDate: formData.harvestDate || undefined,
      landId: formData.landId ? parseInt(formData.landId) : undefined,
      quantity: parseInt(formData.quantity),
      status: formData.status,
      healthStatus: formData.healthStatus,
    };

    onSubmit(updates);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-20">
      <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4 max-h-[90vh] overflow-y-auto">
        <h3 className="text-xl font-semibold mb-4">Edit Tanaman</h3>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Nama Tanaman *
            </label>
            <input
              type="text"
              required
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Nama Ilmiah (opsional)
            </label>
            <input
              type="text"
              value={formData.scientificName}
              onChange={(e) => setFormData({ ...formData, scientificName: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Varietas (opsional)
            </label>
            <input
              type="text"
              value={formData.variety}
              onChange={(e) => setFormData({ ...formData, variety: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Tanggal Tanam *
              </label>
              <input
                type="date"
                required
                value={formData.plantingDate}
                onChange={(e) => setFormData({ ...formData, plantingDate: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Perkiraan Panen (opsional)
              </label>
              <input
                type="date"
                value={formData.harvestDate}
                onChange={(e) => setFormData({ ...formData, harvestDate: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
              />
            </div>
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

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Kuantitas *
            </label>
            <input
              type="number"
              required
              min="1"
              value={formData.quantity}
              onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Status
              </label>
              <select
                value={formData.status}
                onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
              >
                <option value="seedling">Bibit</option>
                <option value="growing">Sedang Tumbuh</option>
                <option value="harvesting">Siap Panen</option>
                <option value="harvested">Sudah Dipanen</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Kesehatan
              </label>
              <select
                value={formData.healthStatus}
                onChange={(e) => setFormData({ ...formData, healthStatus: e.target.value as any })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
              >
                <option value="excellent">Sangat Baik</option>
                <option value="good">Baik</option>
                <option value="fair">Cukup</option>
                <option value="poor">Buruk</option>
              </select>
            </div>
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
              Update
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}