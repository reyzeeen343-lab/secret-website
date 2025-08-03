import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const AdminDashboard = ({ token }) => {
  const [fileList, setFileList] = useState([]);
  const [selectedFile, setSelectedFile] = useState(null);
  const [fileUrl, setFileUrl] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [userAccessStatus, setUserAccessStatus] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (!token) {
      navigate('/');
    }
  }, [token, navigate]);

  const fetchFileList = async () => {
    try {
      setLoading(true);
      const res = await axios.get('http://localhost:5000/api/file/list', {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      setFileList(res.data.files);
    } catch (err) {
      setError('Gagal memuat daftar file. Pastikan server berjalan dan token valid.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchUserAccessStatus = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/auth/user-access-status', {
        headers: { Authorization: `Bearer ${token}` },
      });
      setUserAccessStatus(res.data.isUsed);
    } catch (err) {
      console.error('Gagal memuat status akses pengguna:', err);
    }
  };

  useEffect(() => {
    fetchFileList();
    fetchUserAccessStatus();
  }, [token]);

  const handleFileClick = async (fileName) => {
    setSelectedFile(fileName);
    setLoading(true);
    setFileUrl(null);
    setError('');

    try {
      const res = await axios.get(`http://localhost:5000/api/file/secret/${fileName}`, {
        responseType: 'blob',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const fileBlob = new Blob([res.data], { type: res.headers['content-type'] });
      const url = URL.createObjectURL(fileBlob);
      setFileUrl(url);
    } catch (err) {
      setError('Gagal memuat konten file.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleResetAccess = async () => {
    if (!window.confirm('Apakah Anda yakin ingin mereset akses pengguna?')) {
        return;
    }
    try {
        setLoading(true);
        await axios.post('http://localhost:5000/api/auth/reset-user-access', {}, {
            headers: {
                Authorization: `Bearer ${token}`,
            },
        });
        setUserAccessStatus(false);
        alert('Akses pengguna berhasil direset!');
    } catch (err) {
        setError('Gagal mereset akses. Periksa koneksi atau hak akses Anda.');
        console.error(err);
    } finally {
        setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    navigate('/');
  };

  return (
    // Gunakan md:flex agar flex hanya berlaku di layar berukuran sedang ke atas
    <div className="flex flex-col md:flex-row min-h-screen bg-gray-900 text-gray-100">
      
      {/* Sidebar untuk daftar file */}
      <div className="w-full md:w-1/4 p-8 bg-gray-800 border-b md:border-b-0 md:border-r border-gray-700 flex flex-col">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-bold text-cyan-400">File Rahasia</h2>
          <button onClick={handleLogout} className="text-sm text-gray-400 hover:text-red-500 transition-colors">
            Logout
          </button>
        </div>
        {loading && <p className="text-gray-400">Memuat daftar file...</p>}
        {error && <p className="text-red-500">{error}</p>}
        <ul className="space-y-2 flex-1 overflow-y-auto">
          {fileList.map((file, index) => (
            <li
              key={index}
              onClick={() => handleFileClick(file)}
              className={`p-3 rounded-md cursor-pointer transition-colors duration-200 ${
                selectedFile === file ? 'bg-cyan-600 text-white' : 'bg-gray-700 hover:bg-gray-600'
              }`}
            >
              {file}
            </li>
          ))}
        </ul>

        <div className="mt-8 pt-4 border-t border-gray-700">
            <h3 className="text-lg font-semibold text-gray-400 mb-2">Status Akses Pengguna</h3>
            <p className={`text-md font-bold ${userAccessStatus ? 'text-red-500' : 'text-green-500'}`}>
                {userAccessStatus === null ? 'Memuat...' : userAccessStatus ? 'Sudah Digunakan' : 'Belum Digunakan'}
            </p>
            <button
                onClick={handleResetAccess}
                disabled={loading || !userAccessStatus}
                className={`mt-4 w-full py-2 rounded-md font-semibold transition-colors duration-200 ${
                    loading || !userAccessStatus
                        ? 'bg-gray-600 cursor-not-allowed'
                        : 'bg-green-600 hover:bg-green-700 text-white'
                }`}
            >
                {loading ? 'Meriset...' : 'Reset Akses'}
            </button>
        </div>
      </div>

      {/* Konten utama untuk menampilkan file */}
      <div className="flex-1 flex flex-col items-center justify-center p-8">
        {fileUrl ? (
          <div className="w-full max-w-4xl max-h-screen-75 bg-gray-800 rounded-lg shadow-lg overflow-hidden">
            <h3 className="text-center text-lg font-bold p-4 bg-gray-700 border-b border-gray-600">{selectedFile}</h3>
            <div className="p-4 flex items-center justify-center">
                <img src={fileUrl} alt={selectedFile} className="w-auto max-h-[80vh] object-contain" />
            </div>
          </div>
        ) : (
          <div className="text-center">
            <h1 className="text-3xl font-bold text-gray-400">Selamat datang, Admin.</h1>
            <p className="mt-2 text-lg text-gray-500">Pilih file dari sidebar untuk melihat isinya.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;