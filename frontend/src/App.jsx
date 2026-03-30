import { useState, useEffect } from 'react'
import { BrowserRouter, Routes, Route, useParams } from 'react-router-dom'
import HomePage from './components/HomePage'
import SuccessStoriesPage from './components/SuccessStoriesPage'
import TabPage from './components/TabPage'
import StoryDetailsPage from './components/StoryDetailsPage'
import AdminPanel from './components/AdminPanel'
import { API_URL } from './config/api'
import './App.css'

function App() {
  const [isAdminOpen, setIsAdminOpen] = useState(false)
  const [isLoggedIn, setIsLoggedIn] = useState(!!localStorage.getItem('token'))
  const [navigationTabs, setNavigationTabs] = useState([])
  const [tabsLoaded, setTabsLoaded] = useState(false)

  useEffect(() => {
    fetchNavigation();
  }, []);

  const fetchNavigation = async () => {
    try {
      const res = await fetch(`${API_URL}/api/navigation`);
      const data = await res.json();
      if (data.ok && data.tabs) {
        setNavigationTabs(data.tabs);
      }
      setTabsLoaded(true);
    } catch (err) {
      console.error('Error fetching navigation:', err);
      setTabsLoaded(true);
    }
  };

  const handleAdminClick = () => {
    setIsAdminOpen(true)
  }

  return (
    <BrowserRouter>
      <div className="App">
        <Routes>
          <Route path="/" element={<HomePage isLoggedIn={isLoggedIn} onAdminClick={handleAdminClick} navigationTabs={navigationTabs} />} />
          <Route path="/success-stories" element={<SuccessStoriesPage navigationTabs={navigationTabs} />} />
          <Route path="/tab/:tabId" element={<TabPageWrapper navigationTabs={navigationTabs} tabsLoaded={tabsLoaded} />} />
          <Route path="/story/:storyId" element={<StoryDetailsPage />} />
        </Routes>
        <AdminPanel isOpen={isAdminOpen} onClose={() => setIsAdminOpen(false)} />
      </div>
    </BrowserRouter>
  )
}

function TabPageWrapper({ navigationTabs, tabsLoaded }) {
  const { tabId } = useParams();
  
  if (!tabsLoaded) {
    return <div className="min-h-screen flex items-center justify-center text-gray-600">Loading...</div>;
  }

  const tab = navigationTabs.find(t => t.id === parseInt(tabId));

  if (!tab) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <p className="text-gray-600 text-lg">Tab not found</p>
          <a href="/" className="text-blue-600 hover:underline mt-4 inline-block">Back to Home</a>
        </div>
      </div>
    );
  }

  return <TabPage tabId={parseInt(tabId)} tabTitle={tab.title} navigationTabs={navigationTabs} />;
}

export default App
