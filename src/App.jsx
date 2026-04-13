// App.jsx
import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Login from './login/name';
import Signup from './signup/up';
import Upload from './starting/upload';
import UploadPage from './resume/job';
import ApplyPage from './search/apply';
import ProfilePage from './end/profile';

function App() {
  return (
    <Router>
      <Routes>
        {/* Auth Routes */}
        <Route path="/" element={<Login />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        
        {/* Main App Routes */}
        <Route path="/upload" element={<Upload />} />
        <Route path="/job" element={<UploadPage />} />
        <Route path="/apply" element={<ApplyPage />} />
        <Route path="/profile" element={<ProfilePage />} />
      </Routes>
    </Router>
  );
}

export default App;