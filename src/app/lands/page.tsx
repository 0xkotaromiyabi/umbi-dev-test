'use client';

import { useState, useEffect } from 'react';
import { useAccount } from 'wagmi';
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

export default function LandsPage() {
  const { address } = useAccount();
  const [lands, setLands] = useState<Land[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showCreateForm, setShowCreateForm] = useState(false);

  useEffect(() => {
    if (address) {
      fetchLands();
    }
  }, [address]);

  const fetchLands = async () => {
    try {
      setError(null);
      setLoading(true);
      
      const response = await fetch(`/api/lands?address=${address}`);
      
      if (!response.ok) {
        throw new Error(`Gagal memuat data lahan: ${response.status}`);
      }
      
      const data = await response.json();
      setLands(data.data || []);
    } catch (error) {
      console.error('Error fetching lands:', error);
      setError('Gagal memuat data lahan. Silakan coba lagi.');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateLand = async (landData: any) => {
    try {
      setError(null);
      
      const response = await fetch('/api/lands', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...landData, address }),
      });

      if (!response.ok) {
        throw new Error(`Gagal membuat lahan: ${response.status}`);
      }

      setShowCreateForm(false);
      await fetchLands(); // Refresh data
    } catch (error) {
      console.error('Error creating land:', error);
      setError('Gagal membuat lahan. Silakan coba lagi.');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="container mx-auto px-4">
          <div className="flex justify-center items-center h-64">
            <div className="text-lg text-gray-600">Memuat data lahan...</div>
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
            <h1 className="text-3xl font-bold text-gray-900">🏞️ Manajemen Lahan</h1>
            <p className="text-gray-600 mt-2">Kelola data lahan pertanian Anda</p>
          </div>
          <button
            onClick={() => setShowCreateForm(true)}
            className="bg-green-500 text-white px-4 py-2 rounded-lg hover:bg-green-600 transition-colors"
          >
            + Tambah Lahan
          </button>
        </div>

        {/* Error Display */}
        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-6">
            <p>{error}</p>
            <button 
              onClick={fetchLands}
              className="mt-2 bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600"
            >
              Coba Lagi
            </button>
          </div>
        )}

        {/* Lands Grid */}
        {lands.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-gray-500 text-lg mb-4">Belum ada data lahan</div>
            <button
              onClick={() => setShowCreateForm(true)}
              className="bg-green-500 text-white px-6 py-2 rounded-lg hover:bg-green-600 transition-colors"
            >
              Tambah Lahan Pertama
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {lands.map((land) => (
              <LandCard key={land.id} land={land} onUpdate={fetchLands} />
            ))}
          </div>
        )}

        {/* Create Form Modal */}
        {showCreateForm && (
          <CreateLandForm
            onClose={() => setShowCreateForm(false)}
            onSubmit={handleCreateLand}
          />
        )}
      </div>
    </div>
  );
}

// Land Card Component
function LandCard({ land, onUpdate }: { land: Land; onUpdate: () => void }) {
  const [loading, setLoading] = useState(false);

  const handleDelete = async () => {
    if (!confirm('Apakah Anda yakin ingin menghapus lahan ini?')) return;

    try {
      setLoading(true);
      const response = await fetch(`/api/lands/${land.id}?address=${land.ownerAddress}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        throw new Error('Gagal menghapus lahan');
      }

      onUpdate();
    } catch (error) {
      console.error('Error deleting land:', error);
      alert('Gagal menghapus lahan. Silakan coba lagi.');
    } finally {
      setLoading(false);
    }
  };

  const statusColors = {
    active: 'bg-green-100 text-green-800',
    inactive: 'bg-gray-100 text-gray-800',
    maintenance: 'bg-yellow-100 text-yellow-800',
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow">
      <div className="flex justify-between items-start mb-4">
        <h3 className="text-xl font-semibold text-gray-900">{land.name}</h3>
        <span className={`px-3 py-1 rounded-full text-sm font-medium ${statusColors[land.status]}`}>
          {land.status === 'active' ? 'Aktif' : 
           land.status === 'maintenance' ? 'Perawatan' : 'Non-Aktif'}
        </span>
      </div>
      
      <div className="space-y-3">
        <div className="flex items-center text-gray-600">
          <span className="mr-2">📍</span>
          <span>{land.location}</span>
        </div>
        
        <div className="flex items-center text-gray-600">
          <span className="mr-2">📏</span>
          <span>{land.area} hektar</span>
        </div>
        
        <div className="flex items-center text-gray-600">
          <span className="mr-2">🌱</span>
          <span>Jenis Tanah: {land.soilType}</span>
        </div>

        {land.coordinates && (
          <div className="flex items-center text-gray-600">
            <span className="mr-2">🗺️</span>
            <span className="text-sm">
              {land.coordinates.latitude.toFixed(4)}, {land.coordinates.longitude.toFixed(4)}
            </span>
          </div>
        )}
      </div>

      <div className="flex space-x-3 mt-6">
        <Link
          href={`/lands/${land.id}`}
          className="flex-1 bg-blue-500 text-white py-2 px-4 rounded-lg hover:bg-blue-600 transition-colors text-center"
        >
          Detail
        </Link>
        <button
          onClick={handleDelete}
          disabled={loading}
          className="flex-1 bg-red-500 text-white py-2 px-4 rounded-lg hover:bg-red-600 transition-colors disabled:opacity-50"
        >
          {loading ? 'Menghapus...' : 'Hapus'}
        </button>
      </div>
    </div>
  );
}

// Create Land Form Component
function CreateLandForm({ onClose, onSubmit }: { onClose: () => void; onSubmit: (data: any) => void }) {
  const [formData, setFormData] = useState({
    name: '',
    area: '',
    location: '',
    soilType: 'latosol',
    latitude: '',
    longitude: '',
  });

  const soilTypes = [
    'latosol', 'andosol', 'regosol', 'alluvial', 'grumusol', 'mediteran'
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const landData = {
      name: formData.name,
      area: parseFloat(formData.area),
      location: formData.location,
      soilType: formData.soilType,
      coordinates: formData.latitude && formData.longitude ? {
        latitude: parseFloat(formData.latitude),
        longitude: parseFloat(formData.longitude),
      } : undefined,
    };

    onSubmit(landData);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-20">
      <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
        <h3 className="text-xl font-semibold mb-4">Tambah Lahan Baru</h3>
        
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
              placeholder="Contoh: Kebun Utama"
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
              placeholder="Contoh: 5.0"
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
              placeholder="Contoh: Desa Sukamaju"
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
                placeholder="-6.2088"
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
                placeholder="106.8456"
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
              Simpan
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}