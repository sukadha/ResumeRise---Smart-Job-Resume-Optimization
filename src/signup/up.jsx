import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';

const Signup = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSignup = (e) => {
    e.preventDefault();
    
    // Validation
    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }
    
    if (password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }
    
    // Get existing users from localStorage
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    
    // Check if user already exists
    const userExists = users.find(u => u.email === email);
    if (userExists) {
      setError('User already exists with this email');
      return;
    }
    
    // Create new user
    const newUser = {
      name,
      email,
      password
    };
    
    // Save to localStorage
    users.push(newUser);
    localStorage.setItem('users', JSON.stringify(users));
    
    // Auto login after signup
    localStorage.setItem('currentUser', JSON.stringify({
      name: newUser.name,
      email: newUser.email
    }));
    
    // Redirect to upload page
    navigate('/upload');
  };

  const handleLinkedInSignup = () => {
    // Demo LinkedIn signup
    const demoUser = {
      name: 'John Doe',
      email: 'john.doe@example.com'
    };
    localStorage.setItem('currentUser', JSON.stringify(demoUser));
    navigate('/upload');
  };

  return (
    <div className="h-screen w-screen overflow-hidden bg-gradient-to-br from-blue-50 to-indigo-100 flex flex-col">
      {/* Top Left Logo/Title */}
      <div className="absolute top-6 left-8">
        <h1 className="text-xl font-bold text-blue-900">Executive Editorial</h1>
      </div>

      {/* Centered Signup Box */}
      <div className="flex-1 flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white rounded-2xl shadow-xl py-6 px-8">
          {/* Create Account */}
          <div className="mb-4 text-center">
            <h2 className="text-xl font-semibold text-gray-800">Create Account</h2>
            <p className="text-gray-500 text-xs mt-1">Join Executive Editorial to ascend your career.</p>
          </div>

          {/* Signup Form */}
          <form onSubmit={handleSignup} className="space-y-3">
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">FULL NAME</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition text-sm"
                placeholder="John Doe"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">WORK EMAIL</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition text-sm"
                placeholder="name@company.com"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">PASSWORD</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition text-sm"
                placeholder="••••••• (min. 6 characters)"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">CONFIRM PASSWORD</label>
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition text-sm"
                placeholder="•••••••"
                required
              />
            </div>

            {error && (
              <div className="text-red-500 text-xs text-center">{error}</div>
            )}

            <button
              type="submit"
              className="w-full bg-blue-600 text-white font-semibold py-2 rounded-lg hover:bg-blue-700 transition duration-200 text-sm"
            >
              Sign Up
            </button>
          </form>

          {/* OR Continue With */}
          <div className="mt-4">
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-300"></div>
              </div>
              <div className="relative flex justify-center text-xs">
                <span className="px-2 bg-white text-gray-500">OR SIGN UP WITH</span>
              </div>
            </div>

            <button
              onClick={handleLinkedInSignup}
              className="mt-3 w-full flex items-center justify-center gap-2 bg-white border border-gray-300 text-gray-700 font-semibold py-2 rounded-lg hover:bg-gray-50 transition duration-200 text-sm"
            >
              <svg className="w-4 h-4" fill="#0077b5" viewBox="0 0 24 24">
                <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451c.979 0 1.771-.773 1.771-1.729V1.729C24 .774 23.202 0 22.225 0z"/>
              </svg>
              LinkedIn
            </button>
          </div>

          {/* Footer Links */}
          <div className="mt-4 text-center">
            <p className="text-xs text-gray-600">
              Already have an account?{' '}
              <Link to="/login" className="text-blue-600 hover:text-blue-700 font-semibold">
                Sign In
              </Link>
            </p>
          </div>

          <div className="mt-4 pt-3 border-t border-gray-200">
            <p className="text-center text-xs text-gray-400">
              ASCEND YOUR CAREER
            </p>
            <div className="flex justify-center gap-3 mt-2 text-xs text-gray-400">
              <Link to="/privacy" className="hover:text-gray-600">Privacy Policy</Link>
              <Link to="/terms" className="hover:text-gray-600">Terms of Service</Link>
              <Link to="/security" className="hover:text-gray-600">Security Overview</Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Signup;