import { useEffect, useMemo, useState } from 'react';
import axios from 'axios';
import { API_URL, ASSET_URL } from '../config/api';

function parseContent(content) {
  const lines = content.split('\n');
  const sections = [];
  let current = null;

  lines.forEach((raw) => {
    const line = raw.trim();
    if (!line) return;

    if (line.startsWith('### ') || line.startsWith('## ')) {
      const title = line.replace(/^###\s+|^##\s+/, '').trim();
      current = { title, bullets: [], paragraphs: [] };
      sections.push(current);
      return;
    }

    if (line.startsWith('- ')) {
      if (!current) {
        current = { title: '', bullets: [], paragraphs: [] };
        sections.push(current);
      }
      current.bullets.push(line.replace(/^-\s+/, '').trim());
      return;
    }

    if (!current) {
      current = { title: '', bullets: [], paragraphs: [] };
      sections.push(current);
    }
    current.paragraphs.push(line);
  });

  return sections;
}

export default function AboutUsContent() {
  const [about, setAbout] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAbout();
  }, []);

  const fetchAbout = async () => {
    setLoading(true);
    try {
      const response = await axios.get(`${API_URL}/about`);
      if (response.data.ok) {
        setAbout(response.data.about);
      }
    } catch (error) {
      console.error('Failed to fetch About Us:', error);
    } finally {
      setLoading(false);
    }
  };

  const sections = useMemo(() => {
    if (!about?.content) return [];
    return parseContent(about.content);
  }, [about]);

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow p-8 text-center">
        <p className="text-gray-600">Loading content...</p>
      </div>
    );
  }

  if (!about) {
    return (
      <div className="bg-white rounded-lg shadow p-8 text-center">
        <p className="text-gray-600">No About Us content has been added yet.</p>
      </div>
    );
  }

  return (
    <div className="bg-amber-100 rounded-2xl p-8 shadow-sm">
      <div className="flex flex-col lg:flex-row gap-8 items-start">
        <div className="flex-1">
          {about.subtitle && (
            <span className="inline-block bg-white text-amber-900 px-4 py-1 rounded-full text-xs font-semibold">
              {about.subtitle}
            </span>
          )}
          {about.title && (
            <h2 className="text-3xl font-bold text-amber-900 mt-4">
              {about.title}
            </h2>
          )}

          {sections.length === 0 ? (
            <p className="text-amber-900 mt-4">No content available.</p>
          ) : (
            <div className="grid md:grid-cols-2 gap-6 mt-6">
              {sections.map((section, index) => (
                <div key={`${section.title}-${index}`}>
                  {section.title && (
                    <h3 className="text-base font-bold text-amber-900 mb-2">
                      {section.title}
                    </h3>
                  )}
                  {section.paragraphs.map((text, pIndex) => (
                    <p key={`${section.title}-p-${pIndex}`} className="text-sm text-amber-900 mb-2">
                      {text}
                    </p>
                  ))}
                  {section.bullets.length > 0 && (
                    <ul className="list-disc ml-5 text-sm text-amber-900 space-y-1">
                      {section.bullets.map((bullet, bIndex) => (
                        <li key={`${section.title}-b-${bIndex}`}>{bullet}</li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {about.image_url && (
          <div className="w-full lg:w-80">
            <img
              src={`${ASSET_URL}${about.image_url}`}
              alt="About us"
              className="w-full h-64 object-cover rounded-xl border border-amber-200"
            />
          </div>
        )}
      </div>
    </div>
  );
}
