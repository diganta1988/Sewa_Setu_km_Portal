import { useState, useEffect } from 'react';
import { API_URL } from '../../config/api';

export default function NavigationManager() {
  const [tabs, setTabs] = useState([]);
  const [title, setTitle] = useState('');
  const [url, setUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    fetchTabs();
  }, []);

  const fetchTabs = async () => {
    try {
      setLoading(true);
      const res = await fetch(`${API_URL}/api/navigation`);
      const data = await res.json();
      if (data.ok) {
        setTabs(data.tabs);
      }
    } catch (err) {
      console.error('Error fetching tabs:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleAddTab = async (e) => {
    e.preventDefault();

    if (!title || !url) {
      setMessage('❌ Please fill all fields');
      return;
    }

    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${API_URL}/api/navigation`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ title, url })
      });

      const data = await res.json();

      if (data.ok) {
        setMessage('✅ Navigation tab added!');
        setTitle('');
        setUrl('');
        fetchTabs();
        setTimeout(() => setMessage(''), 2000);
      } else {
        setMessage(`❌ ${data.error || 'Failed to add tab'}`);
      }
    } catch (err) {
      setMessage(`❌ Network error: ${err.message}`);
    }
  };

  const handleDeleteTab = async (id) => {
    if (!confirm('Are you sure you want to delete this tab?')) return;

    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${API_URL}/api/navigation/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });

      const data = await res.json();

      if (data.ok) {
        setTabs(tabs.filter(t => t.id !== id));
        setMessage('✅ Tab deleted successfully!');
        setTimeout(() => setMessage(''), 2000);
      } else {
        setMessage(`❌ ${data.error || 'Failed to delete tab'}`);
      }
    } catch (err) {
      setMessage(`❌ Network error: ${err.message}`);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-bold text-blue-900 mb-4">Add New Navigation Tab</h3>
        <form onSubmit={handleAddTab} className="space-y-3">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">Tab Title</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full border border-gray-300 p-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Tab title"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">Tab URL</label>
            <input
              type="text"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              className="w-full border border-gray-300 p-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="https://example.com"
            />
          </div>

          {message && (
            <div className={`p-2 rounded-lg text-sm font-semibold ${
              message.includes('✅') ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
            }`}>
              {message}
            </div>
          )}

          <button
            type="submit"
            className="w-full bg-blue-600 text-white font-semibold py-2 rounded-lg hover:bg-blue-700 transition"
          >
            Add Tab
          </button>
        </form>
      </div>

      <div className="border-t pt-6">
        <h3 className="text-lg font-bold text-blue-900 mb-4">Current Navigation Tabs</h3>

        {loading ? (
          <div className="text-center py-8 text-gray-500">Loading tabs...</div>
        ) : tabs.length === 0 ? (
          <div className="text-center py-8 text-gray-500">No tabs added yet.</div>
        ) : (
          <div className="space-y-2">
            {tabs.map(tab => (
              <div key={tab.id} className="flex items-center justify-between bg-gray-100 p-3 rounded-lg">
                <div>
                  <p className="font-semibold text-gray-800">{tab.title}</p>
                  <p className="text-xs text-gray-600">{tab.url}</p>
                </div>
                <button
                  onClick={() => handleDeleteTab(tab.id)}
                  className="bg-red-600 text-white px-3 py-1 rounded text-sm hover:bg-red-700"
                >
                  Delete
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
