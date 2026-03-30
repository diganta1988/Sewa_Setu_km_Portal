import { useState, useEffect } from 'react';
import axios from 'axios';
import { API_URL } from '../../config/api';

export default function DocumentManager({ token }) {
  const [tabs, setTabs] = useState([]);
  const [selectedTab, setSelectedTab] = useState(null);
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    documentName: '',
    documentType: 'PDF'
  });
  const [file, setFile] = useState(null);

  useEffect(() => {
    fetchTabs();
  }, []);

  useEffect(() => {
    if (selectedTab) {
      fetchDocuments(selectedTab);
    }
  }, [selectedTab]);

  const fetchTabs = async () => {
    try {
      const response = await axios.get(`${API_URL}/api/navigation`);
      const allTabs = response.data.tabs || [];
      const allowedTabs = allTabs.filter((tab) => tab.title !== 'About Us');
      setTabs(allowedTabs);
      if (allowedTabs.length > 0) {
        setSelectedTab(allowedTabs[0].id);
      }
    } catch (error) {
      console.error('Failed to fetch tabs:', error);
    }
  };

  const fetchDocuments = async (tabId) => {
    try {
      const response = await axios.get(`${API_URL}/api/documents/${tabId}`);
      setDocuments(response.data.documents || []);
    } catch (error) {
      console.error('Failed to fetch documents:', error);
    }
  };

  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
  };

  const handleFileChange = (e) => {
    setFile(e.target.files[0]);
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!form.documentName || !file || !selectedTab) {
      alert('Please fill all fields');
      return;
    }

    setLoading(true);
    const formData = new FormData();
    formData.append('documentName', form.documentName);
    formData.append('documentType', form.documentType);
    formData.append('document', file);

    try {
      await axios.post(
        `${API_URL}/api/documents/upload/${selectedTab}`,
        formData,
        {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'multipart/form-data'
          }
        }
      );

      alert('Document uploaded successfully');
      setForm({ documentName: '', documentType: 'PDF' });
      setFile(null);
      fetchDocuments(selectedTab);
    } catch (error) {
      console.error('Upload failed:', error);
      alert('Failed to upload document');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteDocument = async (docId) => {
    if (!confirm('Are you sure you want to delete this document?')) return;

    try {
      await axios.delete(`${API_URL}/api/documents/${docId}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      alert('Document deleted successfully');
      fetchDocuments(selectedTab);
    } catch (error) {
      console.error('Delete failed:', error);
      alert('Failed to delete document');
    }
  };

  return (
    <div className="bg-white rounded-lg p-6">
      <h2 className="text-2xl font-bold mb-6 text-blue-800">Document Manager</h2>

      {/* Tab Selection */}
      <div className="mb-6">
        <label className="block text-sm font-semibold text-gray-700 mb-2">
          Select Tab
        </label>
        <select
          value={selectedTab || ''}
          onChange={(e) => setSelectedTab(parseInt(e.target.value))}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="">Choose a tab...</option>
          {tabs.map((tab) => (
            <option key={tab.id} value={tab.id}>
              {tab.title}
            </option>
          ))}
        </select>
      </div>

      {selectedTab && (
        <>
          {/* Upload Form */}
          <form onSubmit={handleUpload} className="mb-8 p-4 bg-gray-50 rounded-lg border border-gray-200">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">Upload New Document</h3>
            
            <div className="grid grid-cols-2 gap-4 mb-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Document Name
                </label>
                <input
                  type="text"
                  name="documentName"
                  value={form.documentName}
                  onChange={handleFormChange}
                  placeholder="e.g., User Manual v1.0"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Document Type
                </label>
                <select
                  name="documentType"
                  value={form.documentType}
                  onChange={handleFormChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="PDF">PDF</option>
                  <option value="Word">Word Document</option>
                  <option value="Excel">Excel Sheet</option>
                  <option value="Image">Image</option>
                  <option value="Other">Other</option>
                </select>
              </div>
            </div>

            <div className="mb-4">
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Choose File
              </label>
              <input
                type="file"
                onChange={handleFileChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              {file && <p className="text-sm text-green-600 mt-2">Selected: {file.name}</p>}
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 rounded-lg transition disabled:bg-gray-400"
            >
              {loading ? 'Uploading...' : 'Upload Document'}
            </button>
          </form>

          {/* Documents List */}
          <div>
            <h3 className="text-lg font-semibold text-gray-800 mb-4">
              Documents in "{tabs.find(t => t.id === selectedTab)?.title || ''}"
            </h3>

            {documents.length === 0 ? (
              <p className="text-gray-500 text-center py-8">No documents uploaded yet</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full border-collapse">
                  <thead>
                    <tr className="bg-gray-100">
                      <th className="border border-gray-300 px-4 py-2 text-left">Document Name</th>
                      <th className="border border-gray-300 px-4 py-2 text-left">Type</th>
                      <th className="border border-gray-300 px-4 py-2 text-left">Uploaded</th>
                      <th className="border border-gray-300 px-4 py-2 text-center">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {documents.map((doc) => (
                      <tr key={doc.id} className="hover:bg-gray-50">
                        <td className="border border-gray-300 px-4 py-2">
                          <a
                            href={`${API_URL}${doc.file_path}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-blue-600 hover:underline"
                          >
                            {doc.document_name}
                          </a>
                        </td>
                        <td className="border border-gray-300 px-4 py-2">{doc.document_type}</td>
                        <td className="border border-gray-300 px-4 py-2 text-sm text-gray-600">
                          {new Date(doc.created_at).toLocaleDateString()}
                        </td>
                        <td className="border border-gray-300 px-4 py-2 text-center">
                          <button
                            onClick={() => handleDeleteDocument(doc.id)}
                            className="bg-red-500 hover:bg-red-600 text-white px-3 py-1 rounded text-sm"
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
