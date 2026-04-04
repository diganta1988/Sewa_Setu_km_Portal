import { useState, useEffect } from 'react';
import ArticleForm from './ArticleForm';
import { API_URL, ASSET_URL } from '../../config/api';

export default function ArticleManager() {
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);

  useEffect(() => {
    fetchArticles();
  }, []);

  const fetchArticles = async () => {
    try {
      setLoading(true);
      const res = await fetch(`${API_URL}/articles`);
      const data = await res.json();
      if (data.ok) {
        setArticles(data.articles);
      }
    } catch (err) {
      console.error('Error fetching articles:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this article?')) return;

    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${API_URL}/articles/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });

      const data = await res.json();
      if (data.ok) {
        setArticles(articles.filter(a => a.id !== id));
        alert('Article deleted successfully');
      } else {
        alert(`Error: ${data.error}`);
      }
    } catch (err) {
      alert(`Network error: ${err.message}`);
    }
  };

  const handleFormClose = () => {
    setShowForm(false);
    setEditingId(null);
    fetchArticles();
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h3 className="text-xl font-bold text-blue-900">Manage Articles</h3>
        <button
          onClick={() => { setShowForm(true); setEditingId(null); }}
          className="bg-green-600 text-white px-6 py-2 rounded-lg hover:bg-green-700 transition font-semibold"
        >
          + New Article
        </button>
      </div>

      {showForm && (
        <ArticleForm editingId={editingId} article={editingId ? articles.find(a => a.id === editingId) : null} onClose={handleFormClose} />
      )}

      {loading ? (
        <div className="text-center py-8 text-gray-500">Loading articles...</div>
      ) : articles.length === 0 ? (
        <div className="text-center py-8 text-gray-500">No articles yet.</div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full border border-gray-300">
            <thead className="bg-gray-100">
              <tr>
                <th className="border p-3 text-left">Title</th>
                <th className="border p-3 text-left">Description</th>
                <th className="border p-3 text-center">Image</th>
                <th className="border p-3 text-center">Actions</th>
              </tr>
            </thead>
            <tbody>
              {articles.map(article => (
                <tr key={article.id} className="hover:bg-gray-50">
                  <td className="border p-3 font-semibold">{article.title}</td>
                  <td className="border p-3 text-sm text-gray-600 max-w-xs truncate">{article.description}</td>
                  <td className="border p-3 text-center">
                    {article.image_url ? (
                      <img
                        src={`${ASSET_URL}${article.image_url}`}
                        alt={article.title}
                        className="h-12 w-12 object-cover rounded mx-auto"
                      />
                    ) : (
                      <span className="text-gray-400">No image</span>
                    )}
                  </td>
                  <td className="border p-3 text-center space-x-2">
                    <button
                      onClick={() => { setEditingId(article.id); setShowForm(true); }}
                      className="bg-blue-600 text-white px-3 py-1 rounded text-sm hover:bg-blue-700"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(article.id)}
                      className="bg-red-600 text-white px-3 py-1 rounded text-sm hover:bg-red-700"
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
  );
}
