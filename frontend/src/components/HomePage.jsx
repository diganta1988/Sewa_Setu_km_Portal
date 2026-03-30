import { useState, useEffect } from 'react';
import ArticleGallery from './ArticleGallery';
import Navigation from './Navigation';
import LeadershipSection from './LeadershipSection';

export default function HomePage({ isLoggedIn, onAdminClick, navigationTabs: propsNavigationTabs = [] }) {
  const [navigationTabs, setNavigationTabs] = useState(propsNavigationTabs);

  useEffect(() => {
    if (propsNavigationTabs && propsNavigationTabs.length > 0) {
      setNavigationTabs(propsNavigationTabs);
    }
  }, [propsNavigationTabs]);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Top Header */}
      <div className="bg-blue-900 text-white text-xs py-2 px-6 flex justify-between items-center">
        <span className="font-semibold">Government of Assam</span>
        <button
          onClick={onAdminClick}
          className="hover:underline font-semibold cursor-pointer flex items-center gap-2"
        >
          🔒 Admin
        </button>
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

      {/* Hero Section with Leadership */}
      <div className="bg-gradient-to-r from-blue-900 to-blue-700 text-white">
        {/* Leadership Section - At Top of Hero */}
        <LeadershipSection />
      </div>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-6 py-12">
        <section className="bg-white rounded-lg shadow-sm p-8">
          <h4 className="text-2xl font-bold text-blue-900 text-center mb-10">Knowledge Articles & Stories</h4>
          <ArticleGallery isLoggedIn={isLoggedIn} />
        </section>
      </main>
    </div>
  );
}
