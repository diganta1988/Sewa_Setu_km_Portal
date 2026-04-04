import { useEffect, useState } from 'react';
import axios from 'axios';
import { API_URL, ASSET_URL } from '../../config/api';

const TEMPLATE_CONTENT = `### Policy Implementation
- To carry out activities aligned with IT-related policies under the guidance of the Information Technology Department and State Government directives.

### Mandated Activities and Investments
- To undertake activities and make investments through public sector units or other implementing agencies as authorized by the Government of Assam or Government of India.

### Expanding Access to Services
- To identify and onboard new services, including G2C, G2B, B2C, and G2E services.
- To integrate private sector services and re-engineer backend processes for efficient service delivery.

### Inclusive Service Delivery
- To bridge gaps in government service delivery by reaching remote areas and ensuring equitable access to public services.

### Digital Connectivity
- To strengthen digital connectivity in government offices using advanced network architecture and centralized monitoring systems.

### Citizen Service Delivery (AITEC and CSD Society)
- To implement and monitor citizen service delivery initiatives aligned with Assam Rules of Executive Business and e-Governance programs.

### Collaboration Across Departments
- To partner with line departments by providing financial and non-financial support to achieve strategic objectives.

### Capacity Building and Change Management
- To enhance institutional capacity, improve service quality, and promote transparency and citizen engagement.

### Targeted Citizen Engagement
- To promote inclusive and accountable citizen engagement through data-driven programs, publicity, branding, and behavior change communication.

### Fostering Rural Micro-Entrepreneurship
- To empower rural micro-entrepreneurs to facilitate service access and encourage public service innovation.`;

export default function AboutManager({ token }) {
  const [form, setForm] = useState({
    title: 'What We Stand For',
    subtitle: 'Our Objectives',
    content: ''
  });
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchAbout();
  }, []);

  const fetchAbout = async () => {
    try {
      const response = await axios.get(`${API_URL}/about`);
      if (response.data.ok && response.data.about) {
        const about = response.data.about;
        setForm({
          title: about.title || 'What We Stand For',
          subtitle: about.subtitle || 'Our Objectives',
          content: about.content || ''
        });
        if (about.image_url) {
          setImagePreview(`${ASSET_URL}${about.image_url}`);
        }
      }
    } catch (error) {
      console.error('Failed to fetch About Us content:', error);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    setImageFile(file || null);
    if (file) {
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const handleTemplate = () => {
    setForm((prev) => ({
      ...prev,
      content: TEMPLATE_CONTENT
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    const formData = new FormData();
    formData.append('title', form.title || '');
    formData.append('subtitle', form.subtitle || '');
    formData.append('content', form.content || '');
    if (imageFile) {
      formData.append('image', imageFile);
    }

    try {
      const response = await axios.post(`${API_URL}/about`, formData, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'multipart/form-data'
        }
      });

      if (response.data.ok) {
        setMessage('✅ About Us updated successfully');
        setTimeout(() => setMessage(''), 3000);
        if (response.data.about.image_url) {
          setImagePreview(`${ASSET_URL}${response.data.about.image_url}`);
        }
      } else {
        setMessage('❌ Failed to update About Us');
      }
    } catch (error) {
      console.error('Update failed:', error);
      setMessage('❌ Failed to update About Us');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-lg p-6">
      <h2 className="text-2xl font-bold mb-6 text-blue-800">About Us Manager</h2>

      {message && (
        <div className={`p-3 rounded-lg text-sm font-semibold mb-4 ${
          message.includes('✅') ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
        }`}>
          {message}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">Section Label</label>
          <input
            type="text"
            name="subtitle"
            value={form.subtitle}
            onChange={handleChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Our Objectives"
          />
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">Main Title</label>
          <input
            type="text"
            name="title"
            value={form.title}
            onChange={handleChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="What We Stand For"
          />
        </div>

        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="block text-sm font-semibold text-gray-700">Content (Markdown)</label>
            <button
              type="button"
              onClick={handleTemplate}
              className="text-xs text-blue-600 hover:underline"
            >
              Insert template
            </button>
          </div>
          <textarea
            name="content"
            value={form.content}
            onChange={handleChange}
            rows="14"
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono text-sm"
            placeholder="Use headings (###) and bullet points (-) to structure content"
          />
          <p className="text-xs text-gray-500 mt-1">
            Use headings with ### and bullet points with - for sections.
          </p>
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">Upload Image (optional)</label>
          <input
            type="file"
            accept="image/*"
            onChange={handleImageChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          {imagePreview && (
            <img
              src={imagePreview}
              alt="About preview"
              className="mt-3 h-40 w-full object-cover rounded-lg border"
            />
          )}
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 rounded-lg transition disabled:bg-gray-400"
        >
          {loading ? 'Saving...' : 'Save About Us'}
        </button>
      </form>
    </div>
  );
}
