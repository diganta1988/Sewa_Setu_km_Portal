import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { API_URL, ASSET_URL } from '../config/api';

export default function StoryDetailsPage() {
  const { storyId } = useParams();
  const navigate = useNavigate();
  const [article, setArticle] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchStory();
  }, [storyId]);

  const fetchStory = async () => {
    try {
      setLoading(true);
      setError('');
      const res = await fetch(`${API_URL}/articles/${storyId}`);
      const data = await res.json();

      if (!res.ok || !data.ok) {
        setError(data.error || 'Story not found');
        return;
      }

      setArticle(data.article);
    } catch (err) {
      setError('Failed to load story details');
      console.error('Error fetching story details:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center text-gray-600">Loading story...</div>;
  }

  if (error || !article) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center px-6">
        <div className="bg-white rounded-xl shadow-sm border p-8 max-w-xl w-full text-center">
          <p className="text-lg font-semibold text-gray-800">{error || 'Story not found'}</p>
          <button
            onClick={() => navigate('/')}
            className="mt-4 px-5 py-2 bg-blue-700 text-white rounded-lg hover:bg-blue-800 transition"
          >
            Back to Home
          </button>
        </div>
      </div>
    );
  }

  const paragraphs = (article.description || '')
    .split(/\n+/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);

  const hasSideImageLayout = Boolean(article.image_url) && paragraphs.length > 2;
  const leadParagraphs = hasSideImageLayout ? paragraphs.slice(0, paragraphs.length - 2) : paragraphs;
  const trailingParagraphs = hasSideImageLayout ? paragraphs.slice(-2) : [];
  const displayTitle = article.title?.toLowerCase().startsWith('success story')
    ? article.title
    : `Success Story: ${article.title}`;
  const imageUrl = article.image_url ? `${ASSET_URL}${article.image_url}` : null;

  return (
    <div className="min-h-screen bg-gray-100">
      <section className="relative h-44 md:h-56 overflow-hidden bg-gray-200">
        {imageUrl && (
          <div
            className="absolute inset-0 bg-cover bg-center"
            style={{ backgroundImage: `url('${imageUrl}')` }}
          />
        )}
        <div className="absolute inset-0 bg-white/80" />

        <div className="relative max-w-7xl mx-auto px-6 md:px-10 h-full flex items-center justify-between">
          <div>
            <h2 className="text-[12px] leading-5 font-bold text-black bg-white px-3 py-1 inline-block">Voice of Impact</h2>
            <p className="text-sm text-black font-bold mt-2">Real Stories from Sewa Setu</p>
          </div>

          {imageUrl && (
            <img
              src={imageUrl}
              alt={article.title}
              className="w-24 h-24 md:w-36 md:h-36 rounded-full object-cover border-4 border-white shadow"
            />
          )}
        </div>
      </section>

      <main className="max-w-7xl mx-auto px-6 md:px-10 py-8 md:py-10">
        <button
          onClick={() => navigate('/')}
          className="text-blue-700 hover:text-blue-900 text-sm font-medium mb-5"
        >
          ← Home
        </button>

        <div className="inline-flex items-center px-3 py-1.5 bg-blue-700 text-white rounded-full text-xs font-semibold">
          Success Stories
        </div>

        <h1 className="text-[25px] leading-8 font-bold text-slate-900 mt-4 mb-8 max-w-6xl text-justify">
          {displayTitle}
        </h1>

        <section className="space-y-7">
          {leadParagraphs.map((paragraph, index) => (
            <p key={`lead-${index}`} className="text-[18px] leading-8 text-gray-700 text-justify">
              {paragraph}
            </p>
          ))}

          {hasSideImageLayout && (
            <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
              <div className="md:col-span-8 space-y-7">
                {trailingParagraphs.map((paragraph, index) => (
                  <p key={`trail-${index}`} className="text-[18px] leading-8 text-gray-700 text-justify">
                    {paragraph}
                  </p>
                ))}
              </div>

              <div className="md:col-span-4 md:pt-2">
                <img
                  src={imageUrl}
                  alt={article.title}
                  className="w-full h-64 md:h-72 object-cover"
                />
              </div>
            </div>
          )}

          {!hasSideImageLayout && imageUrl && (
            <img
              src={imageUrl}
              alt={article.title}
              className="w-full max-w-md h-64 object-cover"
            />
          )}
        </section>
      </main>
    </div>
  );
}
