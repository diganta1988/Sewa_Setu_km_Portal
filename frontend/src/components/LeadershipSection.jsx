import { useState } from 'react';

export default function LeadershipSection() {
  const [leaders, setLeaders] = useState([
    {
      id: 1,
      name: 'Dr Himanta Biswa Sarma',
      title: "Hon'ble Chief Minister, Assam",
      image: '/images/cm-himanta-biswa-sarma.jpg',
      order: 1
    },
    {
      id: 2,
      name: 'Shri Keshab Mahanta',
      title: "Hon'ble Minister for IT, Assam",
      image: '/images/minister-keshab-mahanta.jpg',
      order: 2
    }
  ]);

  return (
    <section className="px-8 py-12">
      <div className="max-w-6xl mx-auto flex items-start gap-16">
        {/* Left Content */}
        <div className="flex-1 pr-4">
          <div className="mb-6">
            <span className="inline-block bg-white text-blue-900 px-4 py-2 rounded-full text-xs font-bold">
              Our Leaders
            </span>
          </div>
          <h3 className="text-3xl font-bold text-white mb-8">Meet our visionary leaders</h3>
          
          <p className="text-blue-100 leading-relaxed text-sm text-justify">
            The Sewa Setu portal is led by a dedicated team focused on transforming public service delivery 
            through technology. Under the visionary leadership of Hon'ble Chief Minister Dr. Himanta Biswa Sarma 
            and Shri Keshab Mahanta, Hon'ble Minister for Revenue and Disaster Management, Information Technology, 
            and Science, Technology & Climate Change, their strategic foresight and tireless efforts have redefined 
            how citizens engage with the government. Their leadership continues to drive innovation, making government 
            services more efficient, transparent, and accessible for all.
          </p>
        </div>

        {/* Right - Leader Cards */}
        <div className="flex-1 grid grid-cols-2 gap-10 pl-4">
          {leaders.map((leader) => (
            <div key={leader.id} className="flex justify-center">
              <div className="flex justify-center">
                <div className="w-56 h-64 bg-gradient-to-br from-gray-300 to-gray-400 rounded-lg overflow-hidden shadow-lg">
                  <img
                    src={leader.image}
                    alt={leader.name}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      e.target.src = 'https://via.placeholder.com/224x256?text=' + leader.name.replace(' ', '+');
                    }}
                  />
                </div>
                </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
