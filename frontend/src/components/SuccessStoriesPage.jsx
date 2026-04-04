import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Navigation from './Navigation';
import { API_URL, ASSET_URL } from '../config/api';

export default function SuccessStoriesPage({ navigationTabs }) {
  const navigate = useNavigate();
  const [stories, setStories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStories();
  }, []);

  const fetchStories = async () => {
    try {
      setLoading(true);
      const res = await fetch(`${API_URL}/articles`);
      const data = await res.json();
      if (data.ok) {
        setStories(data.articles);
      }
    } catch (err) {
      console.error('Error fetching stories:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Top Header */}
      <div className="bg-blue-900 text-white text-xs py-2 px-6 flex justify-between items-center">
        <span className="font-semibold">Government of Assam</span>
      </div>

      {/* Main Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center gap-6">
          <div className="h-16 w-16 bg-blue-900 rounded-lg flex items-center justify-center text-white font-bold text-2xl">
            SS
          </div>
          <div>
            <h1 className="text-blue-900 font-bold text-2xl">Sewa Setu</h1>
            <p className="text-blue-700 text-sm font-semibold">A Unified Citizen Platform, Assam</p>
            <p className="text-gray-600 text-xs">Knowledge Management System</p>
          </div>
        </div>
      </header>

      {/* Navigation */}
      <Navigation tabs={navigationTabs} currentTab={null} />

      {/* Home Navigation */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-6 py-3">
          <button
            onClick={() => navigate('/')}
            className="px-4 py-2 text-blue-600 hover:bg-blue-50 rounded-lg transition text-sm font-medium"
          >
            ← Home
          </button>
        </div>
      </div>

      {/* Success Stories Section Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <h2 className="text-2xl font-bold text-blue-900">Success Stories</h2>
        </div>
      </div>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-6 py-12">
        {loading ? (
          <div className="text-center py-12 text-gray-500">Loading stories...</div>
        ) : stories.length === 0 ? (
          <div className="text-center py-12 text-gray-500">
            <p>No success stories yet.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {stories.map((story) => (
              <div
                key={story.id}
                className="bg-white border rounded-lg overflow-hidden hover:shadow-lg transition-shadow cursor-pointer"
                onClick={() => navigate(`/story/${story.id}`)}
              >
                {story.image_url && (
                  <img
                    src={`${ASSET_URL}${story.image_url}`}
                    alt={story.title}
                    className="w-full h-48 object-cover"
                  />
                )}
                <div className="p-6">
                  <h3 className="font-bold text-lg text-slate-900 mb-2 line-clamp-2">{story.title}</h3>
                  <p className="text-gray-700 text-sm leading-6 line-clamp-3 mb-4">{story.description}</p>
                  <button className="text-blue-600 hover:text-blue-800 font-semibold text-sm">
                    Read More →
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
