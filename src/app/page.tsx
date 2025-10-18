'use client';

import { useState, useEffect } from 'react';
import { useAccount, useSignMessage } from 'wagmi';
import { ConnectButton } from '@rainbow-me/rainbowkit';
import Link from 'next/link';

interface FarmSummary {
  totalLands: number;
  totalArea: number;
  totalPlants: number;
  totalTreatments: number;
  totalAssets: number;
  activePlants: number;
  upcomingHarvests: number;
}

export default function Home() {
  const { address, isConnected } = useAccount();
  const [isSigned, setIsSigned] = useState(false);
  const [summary, setSummary] = useState<FarmSummary | null>(null);
  const [loading, setLoading] = useState(false);
  const [showTerms, setShowTerms] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { signMessageAsync } = useSignMessage();

  useEffect(() => {
    if (address && isSigned) {
      fetchFarmSummary();
    }
  }, [address, isSigned]);

  useEffect(() => {
    if (address) {
      checkAuthStatus();
    }
  }, [address]);

  const checkAuthStatus = async () => {
    try {
      setError(null);
      const response = await fetch(`/api/auth/status?address=${address}`);
      
      if (!response.ok) {
        throw new Error(`API error: ${response.status}`);
      }
      
      const data = await response.json();
      setIsSigned(data.isSigned);
      
      if (!data.isSigned) {
        setShowTerms(true);
      }
    } catch (error) {
      console.error('Failed to check auth status:', error);
      setError('Failed to connect to server.');
    }
  };

  const fetchFarmSummary = async () => {
    try {
      setError(null);
      const response = await fetch(`/api/reports/summary?address=${address}`);
      
      if (!response.ok) {
        throw new Error(`API error: ${response.status}`);
      }
      
      const data = await response.json();
      setSummary(data.data);
    } catch (error) {
      console.error('Failed to fetch farm summary:', error);
      setError('Failed to load farm data.');
    }
  };

  const handleSignTerms = async () => {
    if (!address) return;

    setLoading(true);
    setError(null);
    
    try {
      const message = `I'm address ${address} and I accept the Terms and Conditions.`;
      const signature = await signMessageAsync({ message });
      
      const response = await fetch('/api/auth/sign', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ address, signature }),
      });

      if (!response.ok) {
        throw new Error(`API error: ${response.status}`);
      }

      setIsSigned(true);
      setShowTerms(false);
      await fetchFarmSummary();
    } catch (error) {
      console.error('Failed to sign terms:', error);
      setError('Failed to sign terms. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const showBlurOverlay = !isConnected || !isSigned;

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-100">
      {showBlurOverlay && (
        <div className="fixed inset-0 bg-black bg-opacity-50 backdrop-blur-sm z-10" />
      )}

      <div className={`container mx-auto px-4 py-8 ${showBlurOverlay ? 'filter blur-sm' : ''}`}>
        <header className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            🚜 Farm Asset Management
          </h1>
          <p className="text-xl text-gray-600">
            Kelola lahan, tanaman, dan penanganan pertanian Anda
          </p>
        </header>

        {/* Error Display */}
        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-6">
            <p>{error}</p>
            <button 
              onClick={() => window.location.reload()}
              className="mt-2 bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600"
            >
              Coba Lagi
            </button>
          </div>
        )}

        <main className="max-w-6xl mx-auto">
          {!isConnected && (
            <div className="text-center space-y-6">
              <div className="bg-white rounded-lg shadow-lg p-8">
                <h2 className="text-2xl font-semibold mb-4">
                  Sambungkan Wallet Anda
                </h2>
                <p className="text-gray-600 mb-6">
                  Sambungkan wallet untuk mengelola asset pertanian Anda
                </p>
                <ConnectButton />
              </div>
            </div>
          )}

          {isConnected && isSigned && summary && (
            <div className="space-y-8">
              {/* Welcome Card */}
              <div className="bg-white rounded-lg shadow-lg p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-xl font-semibold">
                      Selamat Datang, Petani! 🌱
                    </h2>
                    <p className="text-gray-600 text-sm mt-1">
                      Terhubung: {address?.slice(0, 8)}...{address?.slice(-6)}
                    </p>
                  </div>
                  <span className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm">
                    Terverifikasi ✓
                  </span>
                </div>
              </div>

              {/* Stats Grid */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="bg-white rounded-lg shadow p-4 text-center">
                  <div className="text-2xl font-bold text-blue-600">{summary.totalLands}</div>
                  <div className="text-gray-600 text-sm">Total Lahan</div>
                  <div className="text-xs text-gray-500">{summary.totalArea} hektar</div>
                </div>
                <div className="bg-white rounded-lg shadow p-4 text-center">
                  <div className="text-2xl font-bold text-green-600">{summary.totalPlants}</div>
                  <div className="text-gray-600 text-sm">Total Tanaman</div>
                  <div className="text-xs text-gray-500">{summary.activePlants} aktif</div>
                </div>
                <div className="bg-white rounded-lg shadow p-4 text-center">
                  <div className="text-2xl font-bold text-yellow-600">{summary.totalTreatments}</div>
                  <div className="text-gray-600 text-sm">Penanganan</div>
                  <div className="text-xs text-gray-500">Total aktivitas</div>
                </div>
                <div className="bg-white rounded-lg shadow p-4 text-center">
                  <div className="text-2xl font-bold text-purple-600">{summary.upcomingHarvests}</div>
                  <div className="text-gray-600 text-sm">Panen Mendatang</div>
                  <div className="text-xs text-gray-500">Akan dipanen</div>
                </div>
              </div>

              {/* Quick Actions */}
              <div className="bg-white rounded-lg shadow-lg p-6">
                <h3 className="text-lg font-semibold mb-4">Aksi Cepat</h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <Link href="/lands" className="bg-blue-500 text-white p-4 rounded-lg text-center hover:bg-blue-600 transition-colors">
                    <div className="text-lg">🏞️</div>
                    <div>Kelola Lahan</div>
                  </Link>
                  <Link href="/plants" className="bg-green-500 text-white p-4 rounded-lg text-center hover:bg-green-600 transition-colors">
                    <div className="text-lg">🌱</div>
                    <div>Kelola Tanaman</div>
                  </Link>
                  <Link href="/treatments" className="bg-yellow-500 text-white p-4 rounded-lg text-center hover:bg-yellow-600 transition-colors">
                    <div className="text-lg">🔧</div>
                    <div>Penanganan</div>
                  </Link>
                  <Link href="/reports" className="bg-purple-500 text-white p-4 rounded-lg text-center hover:bg-purple-600 transition-colors">
                    <div className="text-lg">📊</div>
                    <div>Laporan</div>
                  </Link>
                </div>
              </div>

              {/* Recent Activity */}
              <div className="bg-white rounded-lg shadow-lg p-6">
                <h3 className="text-lg font-semibold mb-4">Aktivitas Terkini</h3>
                <div className="space-y-3">
                  <div className="flex items-center justify-between p-3 bg-gray-50 rounded">
                    <div className="flex items-center space-x-3">
                      <span className="text-blue-500">🏞️</span>
                      <span>{summary.totalLands} lahan aktif</span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-gray-50 rounded">
                    <div className="flex items-center space-x-3">
                      <span className="text-green-500">🌱</span>
                      <span>{summary.activePlants} tanaman sedang tumbuh</span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-gray-50 rounded">
                    <div className="flex items-center space-x-3">
                      <span className="text-yellow-500">🔧</span>
                      <span>{summary.totalTreatments} penanganan dilakukan</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {isConnected && !isSigned && (
            <div className="text-center space-y-6">
              <div className="bg-white rounded-lg shadow-lg p-8">
                <h2 className="text-2xl font-semibold mb-4">
                  Hampir Selesai! ✨
                </h2>
                <p className="text-gray-600 mb-6">
                  Silakan terima Syarat & Ketentuan untuk melanjutkan
                </p>
                <button 
                  onClick={() => setShowTerms(true)}
                  className="bg-green-500 text-white px-6 py-2 rounded-lg hover:bg-green-600 transition-colors"
                >
                  Tinjau Syarat & Ketentuan
                </button>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Terms Modal */}
      {showTerms && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-20">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <h3 className="text-xl font-semibold mb-4">Syarat & Ketentuan</h3>
            <div className="space-y-3 mb-6 text-sm text-gray-600">
              <p>Silakan terima syarat dan ketentuan untuk melanjutkan:</p>
              <ul className="space-y-2">
                <li>• Anda setuju menggunakan layanan ini dengan bertanggung jawab</li>
                <li>• Anda memahami risiko interaksi Web3</li>
                <li>• Anda menerima kebijakan privasi kami</li>
                <li>• Anda mengonfirmasi bahwa Anda sudah cukup umur di yurisdiksi Anda</li>
              </ul>
            </div>
            <div className="flex space-x-3">
              <button 
                onClick={() => setShowTerms(false)}
                className="flex-1 bg-gray-500 text-white py-2 rounded hover:bg-gray-600 transition-colors"
              >
                Batal
              </button>
              <button 
                onClick={handleSignTerms}
                disabled={loading}
                className="flex-1 bg-green-500 text-white py-2 rounded hover:bg-green-600 transition-colors disabled:opacity-50"
              >
                {loading ? 'Menandatangani...' : 'Terima & Tandatangani'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}