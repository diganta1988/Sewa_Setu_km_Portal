import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { API_URL, ASSET_URL } from '../config/api';

export default function ArticleGallery({ isLoggedIn }) {
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);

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

  if (loading) {
    return <div className="text-center py-12 text-gray-500">Loading articles...</div>;
  }

  if (articles.length === 0) {
    return (
      <div className="text-center py-12 text-gray-500">
        <p>No articles yet. {isLoggedIn && 'Create one from the Admin Panel!'}</p>
      </div>
    );
  }

  return (
    <div id="story-grid" className="grid grid-cols-1 md:grid-cols-3 gap-8">
      {articles.map((article) => (
        <div
          key={article.id}
          className="relative group overflow-hidden rounded-xl h-80 shadow-lg hover:shadow-xl transition-shadow duration-300"
          style={{
            backgroundImage: article.image_url ? `url('${ASSET_URL}${article.image_url}')` : 'url(https://via.placeholder.com/600x400?text=No+Image)',
            backgroundSize: 'cover',
            backgroundPosition: 'center'
          }}
        >
          <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-black opacity-75"></div>
          <div className="absolute bottom-0 p-6 text-white w-full">
            <h5 className="font-bold text-lg leading-tight">{article.title}</h5>
            <p className="text-sm text-gray-200 mt-2 line-clamp-2">{article.description}</p>
            <Link
              to={`/story/${article.id}`}
              className="mt-3 inline-block text-xs font-semibold hover:text-yellow-300 transition"
            >
              See the story →
            </Link>
          </div>
        </div>
      ))}
    </div>
  );
}
