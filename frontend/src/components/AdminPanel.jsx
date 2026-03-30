import { useState } from 'react';
import LoginTab from './admin/LoginTab';
import RegisterTab from './admin/RegisterTab';
import ArticleManager from './admin/ArticleManager';
import NavigationManager from './admin/NavigationManager';
import DocumentManager from './admin/DocumentManager';
import AboutManager from './admin/AboutManager';
import { API_URL } from '../config/api';

export default function AdminPanel({ isOpen, onClose }) {
  const [isLoggedIn, setIsLoggedIn] = useState(!!localStorage.getItem('token'));
  const [currentAdmin, setCurrentAdmin] = useState(null);
  const [activeTab, setActiveTab] = useState('login');
  const [loginMessage, setLoginMessage] = useState('');

  const handleLogin = async (username, password) => {
    try {
      const res = await fetch(`${API_URL}/api/admin/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
      });

      const data = await res.json();

      if (data.ok && data.token) {
        localStorage.setItem('token', data.token);
        localStorage.setItem('admin', JSON.stringify(data.admin));
        setIsLoggedIn(true);
        setCurrentAdmin(data.admin);
        setLoginMessage('✅ Login successful!');
        setTimeout(() => setLoginMessage(''), 3000);
      } else {
        setLoginMessage(`❌ ${data.error || 'Login failed'}`);
      }
    } catch (err) {
      setLoginMessage(`❌ Network error: ${err.message}`);
    }
  };

  const handleRegister = async (username, email, password, confirmPassword) => {
    try {
      const res = await fetch(`${API_URL}/api/admin/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, email, password, confirmPassword })
      });

      const data = await res.json();

      if (data.ok && data.token) {
        localStorage.setItem('token', data.token);
        localStorage.setItem('admin', JSON.stringify(data.admin));
        setIsLoggedIn(true);
        setCurrentAdmin(data.admin);
        setLoginMessage('✅ Registration successful!');
        setActiveTab('articles');
        setTimeout(() => setLoginMessage(''), 3000);
      } else {
        setLoginMessage(`❌ ${data.error || 'Registration failed'}`);
      }
    } catch (err) {
      setLoginMessage(`❌ Network error: ${err.message}`);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('admin');
    setIsLoggedIn(false);
    setCurrentAdmin(null);
    setActiveTab('login');
    setLoginMessage('');
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg max-w-3xl w-full max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-blue-900 text-white p-6 flex justify-between items-center">
          <h2 className="text-2xl font-bold">Admin Panel - CMS</h2>
          <button
            onClick={onClose}
            className="text-xl hover:text-gray-300"
          >
            ✕
          </button>
        </div>

        <div className="p-8">
          {!isLoggedIn ? (
            <div className="space-y-4">
              <div className="flex gap-4 mb-6">
                <button
                  onClick={() => { setActiveTab('login'); setLoginMessage(''); }}
                  className={`px-6 py-2 rounded-lg font-semibold transition ${
                    activeTab === 'login'
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                  }`}
                >
                  Login
                </button>
                <button
                  onClick={() => { setActiveTab('register'); setLoginMessage(''); }}
                  className={`px-6 py-2 rounded-lg font-semibold transition ${
                    activeTab === 'register'
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                  }`}
                >
                  New Admin
                </button>
              </div>

              {loginMessage && (
                <div className={`p-3 rounded-lg text-sm font-semibold ${
                  loginMessage.includes('✅') ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                }`}>
                  {loginMessage}
                </div>
              )}

              {activeTab === 'login' && (
                <LoginTab onLogin={handleLogin} />
              )}

              {activeTab === 'register' && (
                <RegisterTab onRegister={handleRegister} />
              )}
            </div>
          ) : (
            <div className="space-y-6">
              <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                <p className="text-sm text-blue-900">
                  <strong>Logged in as:</strong> {currentAdmin?.username} ({currentAdmin?.email})
                </p>
              </div>

              <div className="flex gap-4 mb-6 flex-wrap">
                <button
                  onClick={() => setActiveTab('articles')}
                  className={`px-6 py-2 rounded-lg font-semibold transition ${
                    activeTab === 'articles'
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                  }`}
                >
                  Manage Articles
                </button>
                <button
                  onClick={() => setActiveTab('navigation')}
                  className={`px-6 py-2 rounded-lg font-semibold transition ${
                    activeTab === 'navigation'
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                  }`}
                >
                  Manage Navigation
                </button>
                <button
                  onClick={() => setActiveTab('documents')}
                  className={`px-6 py-2 rounded-lg font-semibold transition ${
                    activeTab === 'documents'
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                  }`}
                >
                  Manage Documents
                </button>
                <button
                  onClick={() => setActiveTab('about')}
                  className={`px-6 py-2 rounded-lg font-semibold transition ${
                    activeTab === 'about'
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                  }`}
                >
                  Manage About Us
                </button>
                <button
                  onClick={handleLogout}
                  className="px-6 py-2 rounded-lg font-semibold bg-red-600 text-white hover:bg-red-700 transition ml-auto"
                >
                  Logout
                </button>
              </div>

              {activeTab === 'articles' && <ArticleManager />}
              {activeTab === 'navigation' && <NavigationManager />}
              {activeTab === 'documents' && <DocumentManager token={localStorage.getItem('token')} />}
              {activeTab === 'about' && <AboutManager token={localStorage.getItem('token')} />}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
