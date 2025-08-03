import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const FileViewer = ({ token, setToken }) => {
  const [fileList, setFileList] = useState([]);
  const [fileUrls, setFileUrls] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [timeLeft, setTimeLeft] = useState(5);
  const navigate = useNavigate();

  useEffect(() => {
    if (!token) {
      navigate('/');
      return;
    }

    const fetchFiles = async () => {
      try {
        const resList = await axios.get('http://localhost:5000/api/file/list', {
          headers: { Authorization: `Bearer ${token}` },
        });
        const fileNames = resList.data.files;
        setFileList(fileNames);

        const filePromises = fileNames.map(async (fileName) => {
          const resFile = await axios.get(`http://localhost:5000/api/file/secret/${fileName}`, {
            responseType: 'blob',
            headers: { Authorization: `Bearer ${token}` },
          });
          const fileBlob = new Blob([resFile.data], { type: resFile.headers['content-type'] });
          return { [fileName]: URL.createObjectURL(fileBlob) };
        });

        const files = await Promise.all(filePromises);
        const fileMap = files.reduce((acc, current) => ({ ...acc, ...current }), {});
        setFileUrls(fileMap);

      } catch (err) {
        setError('Gagal memuat file. Sesi Anda mungkin sudah berakhir.');
        console.error(err);
        setToken(null);
        setTimeout(() => navigate('/denied'), 3000);
      } finally {
        setLoading(false);
      }
    };

    fetchFiles();

    const timer = setInterval(() => {
        setTimeLeft(prevTime => prevTime - 1);
    }, 1000);
    
    const sessionTimeout = setTimeout(() => {
        alert('Waktu akses 5 detik Anda telah berakhir.');
        setToken(null);
        navigate('/');
    }, 5000);

    return () => {
        clearInterval(timer);
        clearTimeout(sessionTimeout);
    };
  }, [token, navigate, setToken]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-900 text-cyan-400">
        <p>Memuat data...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-900 text-red-500">
        <p>{error}</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen bg-gray-900 text-gray-100 p-4 md:p-8">
      <div className="text-center mb-6">
        <h1 className="text-3xl font-bold text-cyan-400">File Rahasia</h1>
        <p className="text-xl mt-2 text-gray-400">Akses Anda akan berakhir dalam: <span className="font-bold text-red-500">{timeLeft}</span> detik</p>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6 flex-1 overflow-y-auto">
        {fileList.length > 0 ? (
          fileList.map((fileName) => (
            <div key={fileName} className="p-4 bg-gray-800 rounded-lg shadow-lg border border-gray-700">
              <h3 className="text-center text-lg font-bold mb-2 text-gray-300">{fileName}</h3>
              <div className="flex items-center justify-center">
                {fileUrls[fileName] ? (
                  <img src={fileUrls[fileName]} alt={fileName} className="w-full h-auto object-contain max-h-[400px]" />
                ) : (
                  <p className="text-gray-500">Memuat gambar...</p>
                )}
              </div>
            </div>
          ))
        ) : (
          <p className="text-gray-400 text-center">Tidak ada file untuk ditampilkan.</p>
        )}
      </div>
    </div>
  );
};

export default FileViewer;