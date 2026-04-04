import { useState, useEffect } from 'react';
import axios from 'axios';
import Navigation from './Navigation';
import AboutUsContent from './AboutUsContent';
import { useNavigate } from 'react-router-dom';
import { API_URL, ASSET_URL } from '../config/api';

export default function TabPage({ tabId, tabTitle, navigationTabs }) {
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tabs, setTabs] = useState(navigationTabs || []);
  const navigate = useNavigate();
  const isAboutUs = String(tabTitle || '').toLowerCase() === 'about us';

  useEffect(() => {
    if (navigationTabs && navigationTabs.length > 0) {
      setTabs(navigationTabs);
    }
    fetchDocuments();
  }, [tabId, navigationTabs]);

  const fetchDocuments = async () => {
    setLoading(true);
    try {
      const response = await axios.get(`${API_URL}/documents/${tabId}`);
      setDocuments(response.data.documents || []);
    } catch (error) {
      console.error('Failed to fetch documents:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-blue-900 text-white py-8 px-6">
        <div className="max-w-7xl mx-auto">
          <button
            onClick={() => navigate('/')}
            className="mb-4 text-blue-200 hover:text-white transition"
          >
            ← Home
          </button>
          <h1 className="text-4xl font-bold">{tabTitle}</h1>
        </div>
      </div>

      {/* Navigation */}
      <Navigation tabs={tabs} currentTab={tabId} />

      {/* Home Button */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-6 py-3">
          <button
            onClick={() => navigate('/')}
            className="px-4 py-2 text-blue-600 hover:bg-blue-50 rounded-lg transition text-sm font-medium"
          >
            Home
          </button>
        </div>
      </div>

      {/* Main Content - Two Column Layout */}
      <div className="max-w-7xl mx-auto px-6 py-12">
        <div className="grid grid-cols-4 gap-8">
          {/* Sidebar Navigation */}
          <div className="col-span-1">
            <div className="bg-white rounded-lg shadow p-6 sticky top-24">
              <h3 className="text-lg font-bold text-gray-800 mb-4">Categories</h3>
              <ul className="space-y-2">
                {tabs.map((tab) => (
                  <li key={tab.id}>
                    <button
                      onClick={() => navigate(`/tab/${tab.id}`)}
                      className={`w-full text-left px-4 py-3 rounded-lg transition text-sm font-medium ${
                        tabId === tab.id
                          ? 'bg-blue-600 text-white'
                          : 'text-blue-600 hover:bg-blue-50'
                      }`}
                    >
                      {tab.title}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Main Content Area */}
          <div className="col-span-3">
            {isAboutUs ? (
              <AboutUsContent />
            ) : (
              <>
                {loading ? (
                  <div className="bg-white rounded-lg shadow p-8 text-center">
                    <p className="text-gray-600">Loading documents...</p>
                  </div>
                ) : documents.length === 0 ? (
                  <div className="bg-white rounded-lg shadow p-8 text-center">
                    <p className="text-gray-600 text-lg">No documents available for this section yet.</p>
                  </div>
                ) : (
                  <div className="bg-white rounded-lg shadow overflow-hidden">
                    <div className="p-6 border-b border-gray-200">
                      <h2 className="text-2xl font-bold text-gray-800">{tabTitle}</h2>
                    </div>

                    <div className="overflow-x-auto">
                      <table className="w-full">
                        <tbody>
                          {documents.map((doc, index) => (
                            <tr
                              key={doc.id}
                              className={`border-b hover:bg-gray-50 transition ${
                                index !== documents.length - 1 ? 'border-gray-200' : ''
                              }`}
                            >
                              <td className="px-6 py-4 text-gray-700">
                                <div className="flex items-center gap-3">
                                  <div className="w-10 h-10 bg-blue-50 rounded flex items-center justify-center">
                                    <span className="text-blue-600 font-bold text-xs">
                                      {doc.document_type.charAt(0)}
                                    </span>
                                  </div>
                                  <div>
                                    <p className="font-semibold text-gray-800">{doc.document_name}</p>
                                    <p className="text-xs text-gray-500">
                                      {doc.document_type} • Uploaded {new Date(doc.created_at).toLocaleDateString()}
                                    </p>
                                  </div>
                                </div>
                              </td>
                              <td className="px-6 py-4 text-right">
                                <a
                                  href={`${ASSET_URL}${doc.file_path}`}
                                  download
                                  className="inline-block bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-6 rounded transition"
                                >
                                  Download
                                </a>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
