'use client';

import { useState, useEffect } from 'react';
import { useAccount } from 'wagmi';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';

interface Land {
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
}

export default function LandDetailPage() {
  const { address } = useAccount();
  const params = useParams();
  const router = useRouter();
  const landId = parseInt(params.id as string);
  
  const [land, setLand] = useState<Land | null>(null);
  const [plants, setPlants] = useState<Plant[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showEditForm, setShowEditForm] = useState(false);

  useEffect(() => {
    if (address && landId) {
      fetchLandDetail();
      fetchPlants();
    }
  }, [address, landId]);

  const fetchLandDetail = async () => {
    try {
      setError(null);
      setLoading(true);
      
      const response = await fetch(`/api/lands/${landId}?address=${address}`);
      
      if (!response.ok) {
        if (response.status === 404) {
          throw new Error('Lahan tidak ditemukan');
        }
        throw new Error(`Gagal memuat data lahan: ${response.status}`);
      }
      
      const data = await response.json();
      setLand(data.data);
    } catch (error) {
      console.error('Error fetching land detail:', error);
      setError(error instanceof Error ? error.message : 'Gagal memuat data lahan');
    } finally {
      setLoading(false);
    }
  };

  const fetchPlants = async () => {
    try {
      const response = await fetch(`/api/lands/${landId}/plants?address=${address}`);
      if (response.ok) {
        const data = await response.json();
        setPlants(data.data || []);
      }
    } catch (error) {
      console.error('Error fetching plants:', error);
    }
  };

  const handleUpdateLand = async (updates: any) => {
    try {
      setError(null);
      
      const response = await fetch(`/api/lands/${landId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...updates, address }),
      });

      if (!response.ok) {
        throw new Error(`Gagal mengupdate lahan: ${response.status}`);
      }

      setShowEditForm(false);
      await fetchLandDetail(); // Refresh data
    } catch (error) {
      console.error('Error updating land:', error);
      setError('Gagal mengupdate lahan. Silakan coba lagi.');
    }
  };

  const handleDeleteLand = async () => {
    if (!confirm('Apakah Anda yakin ingin menghapus lahan ini? Tindakan ini tidak dapat dibatalkan.')) {
      return;
    }

    try {
      setError(null);
      
      const response = await fetch(`/api/lands/${landId}?address=${address}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        throw new Error(`Gagal menghapus lahan: ${response.status}`);
      }

      router.push('/lands');
    } catch (error) {
      console.error('Error deleting land:', error);
      setError('Gagal menghapus lahan. Pastikan tidak ada tanaman yang terkait dengan lahan ini.');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="container mx-auto px-4">
          <div className="flex justify-center items-center h-64">
            <div className="text-lg text-gray-600">Memuat detail lahan...</div>
          </div>
        </div>
      </div>
    );
  }

  if (error && !land) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="container mx-auto px-4">
          <div className="text-center py-12">
            <div className="text-red-600 text-lg mb-4">{error}</div>
            <Link href="/lands" className="bg-blue-500 text-white px-6 py-2 rounded-lg hover:bg-blue-600">
              Kembali ke Daftar Lahan
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (!land) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="container mx-auto px-4">
          <div className="text-center py-12">
            <div className="text-gray-600 text-lg mb-4">Lahan tidak ditemukan</div>
            <Link href="/lands" className="bg-blue-500 text-white px-6 py-2 rounded-lg hover:bg-blue-600">
              Kembali ke Daftar Lahan
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const statusColors = {
    active: 'bg-green-100 text-green-800',
    inactive: 'bg-gray-100 text-gray-800',
    maintenance: 'bg-yellow-100 text-yellow-800',
  };

  const statusLabels = {
    active: 'Aktif',
    inactive: 'Non-Aktif',
    maintenance: 'Dalam Perawatan',
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="flex justify-between items-start mb-8">
          <div>
            <Link href="/lands" className="text-blue-500 hover:text-blue-600 mb-4 inline-block">
              ← Kembali ke Daftar Lahan
            </Link>
            <h1 className="text-3xl font-bold text-gray-900">{land.name}</h1>
            <p className="text-gray-600 mt-2">Detail informasi lahan</p>
          </div>
          <div className="flex space-x-3">
            <button
              onClick={() => setShowEditForm(true)}
              className="bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600 transition-colors"
            >
              Edit
            </button>
            <button
              onClick={handleDeleteLand}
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
          {/* Land Information */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white rounded-lg shadow-md p-6">
              <h2 className="text-xl font-semibold mb-4">Informasi Lahan</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">Nama Lahan</label>
                  <p className="mt-1 text-gray-900">{land.name}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Status</label>
                  <span className={`mt-1 px-3 py-1 rounded-full text-sm font-medium ${statusColors[land.status]}`}>
                    {statusLabels[land.status]}
                  </span>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Luas</label>
                  <p className="mt-1 text-gray-900">{land.area} hektar</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Lokasi</label>
                  <p className="mt-1 text-gray-900">{land.location}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Jenis Tanah</label>
                  <p className="mt-1 text-gray-900">{land.soilType}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Dibuat</label>
                  <p className="mt-1 text-gray-900">
                    {new Date(land.createdAt).toLocaleDateString('id-ID')}
                  </p>
                </div>
              </div>

              {land.coordinates && (
                <div className="mt-4">
                  <label className="block text-sm font-medium text-gray-700">Koordinat</label>
                  <p className="mt-1 text-gray-900">
                    {land.coordinates.latitude.toFixed(6)}, {land.coordinates.longitude.toFixed(6)}
                  </p>
                </div>
              )}
            </div>

            {/* Plants Section */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-semibold">Tanaman di Lahan Ini</h2>
                <Link
                  href={`/plants?landId=${land.id}`}
                  className="bg-green-500 text-white px-4 py-2 rounded-lg hover:bg-green-600 transition-colors"
                >
                  + Tambah Tanaman
                </Link>
              </div>

              {plants.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  Belum ada tanaman di lahan ini
                </div>
              ) : (
                <div className="space-y-4">
                  {plants.map((plant) => (
                    <div key={plant.id} className="border rounded-lg p-4 hover:bg-gray-50">
                      <div className="flex justify-between items-start">
                        <div>
                          <h3 className="font-semibold text-gray-900">{plant.name}</h3>
                          {plant.variety && (
                            <p className="text-sm text-gray-600">Varietas: {plant.variety}</p>
                          )}
                        </div>
                        <span className={`px-2 py-1 rounded text-xs ${
                          plant.status === 'seedling' ? 'bg-blue-100 text-blue-800' :
                          plant.status === 'growing' ? 'bg-green-100 text-green-800' :
                          plant.status === 'harvesting' ? 'bg-yellow-100 text-yellow-800' :
                          'bg-gray-100 text-gray-800'
                        }`}>
                          {plant.status === 'seedling' ? 'Bibit' :
                           plant.status === 'growing' ? 'Tumbuh' :
                           plant.status === 'harvesting' ? 'Panen' : 'Dipanen'}
                        </span>
                      </div>
                      <div className="grid grid-cols-2 gap-2 mt-2 text-sm text-gray-600">
                        <div>Ditanam: {new Date(plant.plantingDate).toLocaleDateString('id-ID')}</div>
                        <div>Kuantitas: {plant.quantity}</div>
                        {plant.harvestDate && (
                          <div>Perkiraan Panen: {new Date(plant.harvestDate).toLocaleDateString('id-ID')}</div>
                        )}
                        <div>Kesehatan: 
                          <span className={
                            plant.healthStatus === 'excellent' ? 'text-green-600' :
                            plant.healthStatus === 'good' ? 'text-blue-600' :
                            plant.healthStatus === 'fair' ? 'text-yellow-600' : 'text-red-600'
                          }>
                            {plant.healthStatus === 'excellent' ? ' Sangat Baik' :
                             plant.healthStatus === 'good' ? ' Baik' :
                             plant.healthStatus === 'fair' ? ' Cukup' : ' Buruk'}
                          </span>
                        </div>
                      </div>
                      <Link
                        href={`/plants/${plant.id}`}
                        className="inline-block mt-3 text-blue-500 hover:text-blue-600 text-sm"
                      >
                        Lihat Detail →
                      </Link>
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
                  href={`/plants?landId=${land.id}`}
                  className="block w-full bg-green-500 text-white text-center py-2 rounded-lg hover:bg-green-600 transition-colors"
                >
                  🌱 Tambah Tanaman
                </Link>
                <Link
                  href={`/treatments?landId=${land.id}`}
                  className="block w-full bg-yellow-500 text-white text-center py-2 rounded-lg hover:bg-yellow-600 transition-colors"
                >
                  🔧 Tambah Penanganan
                </Link>
                <button
                  onClick={() => setShowEditForm(true)}
                  className="block w-full bg-blue-500 text-white text-center py-2 rounded-lg hover:bg-blue-600 transition-colors"
                >
                  ✏️ Edit Lahan
                </button>
              </div>
            </div>

            {/* Statistics */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <h3 className="text-lg font-semibold mb-4">Statistik</h3>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span>Total Tanaman</span>
                  <span className="font-semibold">{plants.length}</span>
                </div>
                <div className="flex justify-between">
                  <span>Luas Lahan</span>
                  <span className="font-semibold">{land.area} ha</span>
                </div>
                <div className="flex justify-between">
                  <span>Status</span>
                  <span className={`font-semibold ${statusColors[land.status]}`}>
                    {statusLabels[land.status]}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Edit Form Modal */}
        {showEditForm && (
          <EditLandForm
            land={land}
            onClose={() => setShowEditForm(false)}
            onSubmit={handleUpdateLand}
          />
        )}
      </div>
    </div>
  );
}

// Edit Land Form Component
function EditLandForm({ land, onClose, onSubmit }: { 
  land: Land;
  onClose: () => void;
  onSubmit: (data: any) => void;
}) {
  const [formData, setFormData] = useState({
    name: land.name,
    area: land.area.toString(),
    location: land.location,
    soilType: land.soilType,
    latitude: land.coordinates?.latitude?.toString() || '',
    longitude: land.coordinates?.longitude?.toString() || '',
    status: land.status,
  });

  const soilTypes = [
    'latosol', 'andosol', 'regosol', 'alluvial', 'grumusol', 'mediteran'
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const updates = {
      name: formData.name,
      area: parseFloat(formData.area),
      location: formData.location,
      soilType: formData.soilType,
      coordinates: formData.latitude && formData.longitude ? {
        latitude: parseFloat(formData.latitude),
        longitude: parseFloat(formData.longitude),
      } : undefined,
      status: formData.status,
    };

    onSubmit(updates);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-20">
      <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
        <h3 className="text-xl font-semibold mb-4">Edit Lahan</h3>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Nama Lahan *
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
              Luas (hektar) *
            </label>
            <input
              type="number"
              step="0.01"
              required
              value={formData.area}
              onChange={(e) => setFormData({ ...formData, area: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Lokasi *
            </label>
            <input
              type="text"
              required
              value={formData.location}
              onChange={(e) => setFormData({ ...formData, location: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Jenis Tanah *
            </label>
            <select
              value={formData.soilType}
              onChange={(e) => setFormData({ ...formData, soilType: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
            >
              {soilTypes.map(type => (
                <option key={type} value={type}>
                  {type.charAt(0).toUpperCase() + type.slice(1)}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Status
            </label>
            <select
              value={formData.status}
              onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
            >
              <option value="active">Aktif</option>
              <option value="inactive">Non-Aktif</option>
              <option value="maintenance">Dalam Perawatan</option>
            </select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Latitude (opsional)
              </label>
              <input
                type="number"
                step="any"
                value={formData.latitude}
                onChange={(e) => setFormData({ ...formData, latitude: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Longitude (opsional)
              </label>
              <input
                type="number"
                step="any"
                value={formData.longitude}
                onChange={(e) => setFormData({ ...formData, longitude: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
              />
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