'use client';

import { useState, useEffect } from 'react';
import { useAccount } from 'wagmi';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';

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

export default function TreatmentDetailPage() {
  const { address } = useAccount();
  const params = useParams();
  const router = useRouter();
  const treatmentId = parseInt(params.id as string);
  
  const [treatment, setTreatment] = useState<Treatment | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showEditForm, setShowEditForm] = useState(false);

  useEffect(() => {
    if (address && treatmentId) {
      fetchTreatmentDetail();
    }
  }, [address, treatmentId]);

  const fetchTreatmentDetail = async () => {
    try {
      setError(null);
      setLoading(true);
      
      const response = await fetch(`/api/treatments?address=${address}`);
      
      if (!response.ok) {
        throw new Error(`Gagal memuat data penanganan: ${response.status}`);
      }
      
      const data = await response.json();
      const foundTreatment = data.data.find((t: Treatment) => t.id === treatmentId);
      
      if (!foundTreatment) {
        throw new Error('Penanganan tidak ditemukan');
      }
      
      setTreatment(foundTreatment);
    } catch (error) {
      console.error('Error fetching treatment detail:', error);
      setError(error instanceof Error ? error.message : 'Gagal memuat data penanganan');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateTreatment = async (updates: any) => {
    try {
      setError(null);
      
      const response = await fetch(`/api/treatments/${treatmentId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...updates, address }),
      });

      if (!response.ok) {
        throw new Error(`Gagal mengupdate penanganan: ${response.status}`);
      }

      setShowEditForm(false);
      await fetchTreatmentDetail(); // Refresh data
    } catch (error) {
      console.error('Error updating treatment:', error);
      setError('Gagal mengupdate penanganan. Silakan coba lagi.');
    }
  };

  const handleDeleteTreatment = async () => {
    if (!confirm('Apakah Anda yakin ingin menghapus penanganan ini? Tindakan ini tidak dapat dibatalkan.')) {
      return;
    }

    try {
      setError(null);
      
      const response = await fetch(`/api/treatments/${treatmentId}?address=${address}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        throw new Error(`Gagal menghapus penanganan: ${response.status}`);
      }

      router.push('/treatments');
    } catch (error) {
      console.error('Error deleting treatment:', error);
      setError('Gagal menghapus penanganan. Silakan coba lagi.');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="container mx-auto px-4">
          <div className="flex justify-center items-center h-64">
            <div className="text-lg text-gray-600">Memuat detail penanganan...</div>
          </div>
        </div>
      </div>
    );
  }

  if (error && !treatment) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="container mx-auto px-4">
          <div className="text-center py-12">
            <div className="text-red-600 text-lg mb-4">{error}</div>
            <Link href="/treatments" className="bg-blue-500 text-white px-6 py-2 rounded-lg hover:bg-blue-600">
              Kembali ke Daftar Penanganan
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (!treatment) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="container mx-auto px-4">
          <div className="text-center py-12">
            <div className="text-gray-600 text-lg mb-4">Penanganan tidak ditemukan</div>
            <Link href="/treatments" className="bg-blue-500 text-white px-6 py-2 rounded-lg hover:bg-blue-600">
              Kembali ke Daftar Penanganan
            </Link>
          </div>
        </div>
      </div>
    );
  }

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
            <Link href="/treatments" className="text-blue-500 hover:text-blue-600 mb-4 inline-block">
              ← Kembali ke Daftar Penanganan
            </Link>
            <div className="flex items-center space-x-3">
              <span className="text-3xl">{typeIcons[treatment.type]}</span>
              <div>
                <h1 className="text-3xl font-bold text-gray-900">
                  {typeLabels[treatment.type]}
                </h1>
                <p className="text-gray-600 mt-2">Detail informasi penanganan</p>
              </div>
            </div>
          </div>
          <div className="flex space-x-3">
            <button
              onClick={() => setShowEditForm(true)}
              className="bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600 transition-colors"
            >
              Edit
            </button>
            <button
              onClick={handleDeleteTreatment}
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
          {/* Treatment Information */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white rounded-lg shadow-md p-6">
              <h2 className="text-xl font-semibold mb-4">Informasi Penanganan</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">Jenis Penanganan</label>
                  <div className="mt-1 flex items-center space-x-2">
                    <span className="text-2xl">{typeIcons[treatment.type]}</span>
                    <span className="text-gray-900 font-medium">{typeLabels[treatment.type]}</span>
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Tanggal</label>
                  <p className="mt-1 text-gray-900">
                    {new Date(treatment.date).toLocaleDateString('id-ID', {
                      weekday: 'long',
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric'
                    })}
                  </p>
                </div>
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700">Deskripsi</label>
                  <p className="mt-1 text-gray-900 whitespace-pre-wrap">{treatment.description}</p>
                </div>
                {treatment.materials && treatment.materials.length > 0 && (
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700">Bahan yang Digunakan</label>
                    <div className="mt-1">
                      {treatment.materials.map((material, index) => (
                        <span
                          key={index}
                          className="inline-block bg-gray-100 text-gray-800 px-3 py-1 rounded-full text-sm mr-2 mb-2"
                        >
                          {material}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
                {(treatment.quantityUsed && treatment.unit) && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Jumlah</label>
                    <p className="mt-1 text-gray-900">
                      {treatment.quantityUsed} {treatment.unit}
                    </p>
                  </div>
                )}
                {treatment.cost && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Biaya</label>
                    <p className="mt-1 text-gray-900 font-medium">
                      Rp {treatment.cost.toLocaleString('id-ID')}
                    </p>
                  </div>
                )}
                {treatment.technician && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Teknisi</label>
                    <p className="mt-1 text-gray-900">{treatment.technician}</p>
                  </div>
                )}
                <div>
                  <label className="block text-sm font-medium text-gray-700">Dibuat</label>
                  <p className="mt-1 text-gray-900">
                    {new Date(treatment.createdAt).toLocaleDateString('id-ID')}
                  </p>
                </div>
              </div>
            </div>

            {/* Related Entities */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <h2 className="text-xl font-semibold mb-4">Terkait Dengan</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {treatment.plant_name && (
                  <div className="border rounded-lg p-4">
                    <div className="flex items-center space-x-3">
                      <span className="text-2xl">🌱</span>
                      <div>
                        <h3 className="font-semibold text-gray-900">Tanaman</h3>
                        <Link 
                          href={`/plants/${treatment.plantId}`}
                          className="text-blue-500 hover:text-blue-600"
                        >
                          {treatment.plant_name}
                        </Link>
                      </div>
                    </div>
                  </div>
                )}
                {treatment.land_name && (
                  <div className="border rounded-lg p-4">
                    <div className="flex items-center space-x-3">
                      <span className="text-2xl">🏞️</span>
                      <div>
                        <h3 className="font-semibold text-gray-900">Lahan</h3>
                        <Link 
                          href={`/lands/${treatment.landId}`}
                          className="text-blue-500 hover:text-blue-600"
                        >
                          {treatment.land_name}
                        </Link>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Quick Actions Sidebar */}
          <div className="space-y-6">
            <div className="bg-white rounded-lg shadow-md p-6">
              <h3 className="text-lg font-semibold mb-4">Aksi Cepat</h3>
              <div className="space-y-3">
                <button
                  onClick={() => setShowEditForm(true)}
                  className="block w-full bg-blue-500 text-white text-center py-2 rounded-lg hover:bg-blue-600 transition-colors"
                >
                  ✏️ Edit Penanganan
                </button>
                {treatment.plantId && (
                  <Link
                    href={`/plants/${treatment.plantId}`}
                    className="block w-full bg-green-500 text-white text-center py-2 rounded-lg hover:bg-green-600 transition-colors"
                  >
                    🌱 Lihat Tanaman
                  </Link>
                )}
                {treatment.landId && (
                  <Link
                    href={`/lands/${treatment.landId}`}
                    className="block w-full bg-green-500 text-white text-center py-2 rounded-lg hover:bg-green-600 transition-colors"
                  >
                    🏞️ Lihat Lahan
                  </Link>
                )}
              </div>
            </div>

            {/* Treatment Summary */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <h3 className="text-lg font-semibold mb-4">Ringkasan</h3>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span>Jenis</span>
                  <span className="font-semibold">{typeLabels[treatment.type]}</span>
                </div>
                <div className="flex justify-between">
                  <span>Tanggal</span>
                  <span className="font-semibold">
                    {new Date(treatment.date).toLocaleDateString('id-ID')}
                  </span>
                </div>
                {treatment.cost && (
                  <div className="flex justify-between">
                    <span>Biaya</span>
                    <span className="font-semibold text-green-600">
                      Rp {treatment.cost.toLocaleString('id-ID')}
                    </span>
                  </div>
                )}
                {treatment.technician && (
                  <div className="flex justify-between">
                    <span>Teknisi</span>
                    <span className="font-semibold">{treatment.technician}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Materials Used */}
            {treatment.materials && treatment.materials.length > 0 && (
              <div className="bg-white rounded-lg shadow-md p-6">
                <h3 className="text-lg font-semibold mb-4">Bahan Digunakan</h3>
                <div className="space-y-2">
                  {treatment.materials.map((material, index) => (
                    <div key={index} className="flex items-center space-x-2">
                      <span className="text-gray-400">•</span>
                      <span className="text-gray-700">{material}</span>
                    </div>
                  ))}
                </div>
                {(treatment.quantityUsed && treatment.unit) && (
                  <div className="mt-3 pt-3 border-t">
                    <p className="text-sm text-gray-600">
                      Total: {treatment.quantityUsed} {treatment.unit}
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Edit Form Modal */}
        {showEditForm && (
          <EditTreatmentForm
            treatment={treatment}
            onClose={() => setShowEditForm(false)}
            onSubmit={handleUpdateTreatment}
          />
        )}
      </div>
    </div>
  );
}

// Edit Treatment Form Component
function EditTreatmentForm({ treatment, onClose, onSubmit }: { 
  treatment: Treatment;
  onClose: () => void;
  onSubmit: (data: any) => void;
}) {
  const [formData, setFormData] = useState({
    type: treatment.type,
    description: treatment.description,
    date: treatment.date.split('T')[0],
    materials: treatment.materials,
    quantityUsed: treatment.quantityUsed?.toString() || '',
    unit: treatment.unit || '',
    cost: treatment.cost?.toString() || '',
    technician: treatment.technician || '',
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
    
    const updates = {
      type: formData.type,
      description: formData.description,
      date: formData.date,
      materials: formData.materials.filter(m => m.trim() !== ''),
      quantityUsed: formData.quantityUsed ? parseFloat(formData.quantityUsed) : undefined,
      unit: formData.unit || undefined,
      cost: formData.cost ? parseFloat(formData.cost) : undefined,
      technician: formData.technician || undefined,
    };

    onSubmit(updates);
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
        <h3 className="text-xl font-semibold mb-4">Edit Penanganan</h3>
        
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
                  onClick={() => setFormData({ ...formData, type: type.value as any })}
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
              rows={4}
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
              Update
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}