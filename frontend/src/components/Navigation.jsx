import { useNavigate, useLocation } from 'react-router-dom';

export default function Navigation({ tabs, currentTab }) {
  const navigate = useNavigate();
  const location = useLocation();

  const handleTabClick = (tab) => {
    if (tab.title === 'Success Stories') {
      navigate('/success-stories');
    } else {
      navigate(`/tab/${tab.id}`);
    }
  };

  return (
    <nav className="bg-blue-800 text-white shadow-md">
      <div className="max-w-7xl mx-auto px-6">
        <ul className="flex flex-wrap gap-8 py-3 text-sm font-semibold">
          {tabs.map((tab) => (
            <li key={tab.id}>
              <button
                onClick={() => handleTabClick(tab)}
                className={`hover:text-yellow-300 transition cursor-pointer ${
                  currentTab === tab.id ? 'text-yellow-300 border-b-2 border-yellow-300' : ''
                }`}
              >
                {tab.title}
              </button>
            </li>
          ))}
        </ul>
      </div>
    </nav>
  );
}
