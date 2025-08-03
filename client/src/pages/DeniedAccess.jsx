import React from 'react';

const DeniedAccess = () => {
  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-900 text-gray-100">
      <div className="text-center p-8 bg-gray-800 rounded-xl shadow-lg border border-red-500">
        <h1 className="text-3xl font-bold text-red-500">Akses Ditolak!</h1>
        <p className="mt-4 text-lg">Sesi Anda sudah hangus atau akses ditolak.</p>
        <p className="mt-2 text-sm text-gray-400">Silakan kembali ke halaman utama untuk mencoba lagi.</p>
        <a href="/" className="mt-6 inline-block px-6 py-2 text-white bg-red-600 rounded-md hover:bg-red-700 transition-colors">
          Kembali ke Login
        </a>
      </div>
    </div>
  );
};

export default DeniedAccess;