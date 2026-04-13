import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

const Upload = () => {
  const [fileName, setFileName] = useState(null);
  const [isDemoOpen, setIsDemoOpen] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    // Check if user is logged in
    const user = localStorage.getItem('currentUser');
    if (!user) {
      navigate('/');
    } else {
      setCurrentUser(JSON.parse(user));
    }
  }, [navigate]);

  const handleFileUpload = (event) => {
    const file = event.target.files[0];
    if (file) {
      setFileName(file.name);
      console.log('Uploaded file:', file);
    }
  };

  const openDemoModal = () => {
    setIsDemoOpen(true);
  };

  const closeDemoModal = () => {
    setIsDemoOpen(false);
  };

  const handleSignOut = () => {
    localStorage.removeItem('currentUser');
    navigate('/');
  };

  const getUserInitial = () => {
    if (currentUser && currentUser.name) {
      return currentUser.name.charAt(0).toUpperCase();
    }
    return 'U';
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navbar */}
      <nav className="bg-white border-b border-gray-200 px-10 flex items-center justify-between h-16">
        <div className="text-xl font-bold text-blue-900 tracking-tight">Executive Editorial</div>
        
        <div className="flex gap-9 items-center">
          <button
            onClick={() => navigate('/upload')}
            className="text-gray-500 font-medium text-sm hover:text-blue-600 transition-colors"
          >
            Home
          </button>
          <button
            onClick={() => navigate('/apply')}
            className="text-gray-500 font-medium text-sm hover:text-blue-600 transition-colors"
          >
            My Jobs
          </button>
          <button
            onClick={() => navigate('/job')}
            className="text-gray-500 font-medium text-sm hover:text-blue-600 transition-colors"
          >
            Upload
          </button>
          <button 
            onClick={() => navigate('/profile')}
            className="text-gray-500 font-medium text-sm hover:text-blue-600 transition-colors"
          >
            Profile
          </button>
        </div>

        {/* User Avatar - Removed the Sign Out button from beside it */}
        <div className="relative">
          <button
            onClick={() => setShowUserMenu(!showUserMenu)}
            className="w-10 h-10 bg-gradient-to-br from-blue-500 to-blue-700 text-white font-semibold rounded-full flex items-center justify-center hover:shadow-lg transition-shadow"
          >
            {getUserInitial()}
          </button>

          {/* User Menu Dropdown - Removed Your Profile and Settings options */}
          {showUserMenu && (
            <>
              <div 
                className="fixed inset-0 z-10" 
                onClick={() => setShowUserMenu(false)}
              />
              <div className="absolute right-0 mt-2 w-64 bg-white rounded-lg shadow-xl border border-gray-100 z-20">
                <div className="p-4 border-b border-gray-100">
                  <p className="font-semibold text-gray-800">{currentUser?.name}</p>
                  <p className="text-sm text-gray-500 mt-1">{currentUser?.email}</p>
                </div>
                <div className="py-2">
                  {/* Removed Your Profile and Settings buttons */}
                  <button
                    onClick={() => {
                      setShowUserMenu(false);
                      handleSignOut();
                    }}
                    className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors"
                  >
                    Sign Out
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </nav>

      {/* Hero Section */}
      <section className="max-w-6xl mx-auto px-10 py-20 flex items-center justify-between gap-16">
        {/* Left Content */}
        <div className="flex-1 max-w-xl">
          <div className="inline-block bg-green-50 border border-green-200 rounded-full px-4 py-1.5 mb-7">
            <span className="text-green-600 text-xs font-bold tracking-widest">AI-POWERED CAREER ARCHITECTURE</span>
          </div>
          <h1 className="text-5xl font-black text-gray-900 leading-tight mb-6">
            Your Dream Job,<br />
            Found by Your <span className="italic text-blue-600">Skills</span>
          </h1>
          <p className="text-gray-500 text-base leading-relaxed mb-9 max-w-md">
            Executive Editorial uses precision skill-mapping to bridge the gap between where you are and where you belong. No databases, just curated matches.
          </p>
          <div className="flex gap-4 flex-wrap">
            <label className="cursor-pointer">
              <input type="file" className="hidden" accept=".pdf,.doc,.docx" onChange={handleFileUpload} />
              <div className="bg-blue-600 text-white font-semibold text-sm px-7 py-3.5 rounded-xl flex items-center gap-2 shadow-lg shadow-blue-200">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                </svg>
                Upload Your Resume
              </div>
            </label>
            <button
              onClick={openDemoModal}
              className="bg-white border border-gray-300 text-gray-700 font-semibold text-sm px-7 py-3.5 rounded-xl flex items-center gap-2 shadow-sm hover:bg-gray-50 transition-colors"
            >
              <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              View Demo
            </button>
          </div>
          {fileName && (
            <p className="text-green-500 text-sm mt-5">✓ Uploaded: {fileName}</p>
          )}
        </div>

        {/* Right: Image Card */}
        <div className="flex-shrink-0 w-[560px] relative">
          <div className="rounded-2xl overflow-hidden shadow-2xl relative">
            <img
              src="/job_search.jpeg"
              alt="Career Match"
              className="w-full h-96 object-cover block"
            />
            <div className="absolute bottom-0 left-0 right-0 bg-white/90 backdrop-blur-sm px-5 py-4 flex items-center gap-4">
              <div className="w-11 h-11 bg-emerald-800 rounded-full flex items-center justify-center flex-shrink-0">
                <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 2l2.4 7.4H22l-6.2 4.5 2.4 7.4L12 17l-6.2 4.3 2.4-7.4L2 9.4h7.6z"/>
                </svg>
              </div>
              <div>
                <div className="text-xs font-bold text-gray-400 uppercase tracking-widest">Match Strength</div>
                <div className="text-xl font-extrabold text-gray-900">98% Fit Found</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Demo Video Modal */}
      {isDemoOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4" onClick={closeDemoModal}>
          <div className="relative max-w-4xl w-full bg-black rounded-xl overflow-hidden shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <button
              onClick={closeDemoModal}
              className="absolute top-4 right-4 text-white bg-black bg-opacity-50 rounded-full p-2 hover:bg-opacity-75 transition-colors z-10"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
            <video
              src="/e6976574-e2ba-46dc-ab41-8e69802a75a5.mp4"
              className="w-full h-auto"
              controls
              autoPlay
              playsInline
            >
              Your browser does not support the video tag.
            </video>
          </div>
        </div>
      )}
    </div>
  );
};

export default Upload;