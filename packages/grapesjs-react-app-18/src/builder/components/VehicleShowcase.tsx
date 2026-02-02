import { useEditor } from '@grapesjs/react';
import { BTN_CLS, MAIN_BORDER_COLOR, cx } from '../common';

export default function VehicleShowcase({ 
  className,
  title = 'Our Vehicle Range',
  description = 'Discover the perfect Hyundai for your lifestyle'
}: { 
  className?: string;
  title?: string;
  description?: string;
}) {
  // Sample vehicle data
  const vehicles = [
    {
      id: 1,
      name: 'Hyundai Tucson',
      price: 'From $25,000',
      image: 'https://via.placeholder.com/400x250/4A90E2/FFFFFF?text=Tucson',
      features: ['SUV', 'Hybrid Option', 'SmartSense']
    },
    {
      id: 2,
      name: 'Hyundai Sonata',
      price: 'From $28,000',
      image: 'https://via.placeholder.com/400x250/50C878/FFFFFF?text=Sonata',
      features: ['Sedan', 'Fuel Efficient', 'Advanced Tech']
    },
    {
      id: 3,
      name: 'Hyundai Santa Fe',
      price: 'From $35,000',
      image: 'https://via.placeholder.com/400x250/FF6B6B/FFFFFF?text=Santa+Fe',
      features: ['Large SUV', '7 Seats', 'Premium']
    },
    {
      id: 4,
      name: 'Hyundai Kona',
      price: 'From $22,000',
      image: 'https://via.placeholder.com/400x250/FFD93D/000000?text=Kona',
      features: ['Compact SUV', 'Urban', 'Electric Option']
    }
  ];

  return (
    <div className={cx('gjs-vehicle-showcase w-full py-16 bg-white', className)}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
            {title}
          </h2>
          <p className="text-lg text-gray-600 max-w-3xl mx-auto">
            {description}
          </p>
        </div>

        {/* Vehicle Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {vehicles.map((vehicle) => (
            <div 
              key={vehicle.id} 
              className="gjs-vehicle-card border border-gray-200 rounded-lg overflow-hidden shadow-md hover:shadow-xl transition-shadow duration-300"
            >
              {/* Vehicle Image */}
              <div className="relative">
                <img 
                  src={vehicle.image} 
                  alt={vehicle.name} 
                  className="w-full h-48 object-cover"
                />
                <div className="absolute top-4 right-4 bg-red-600 text-white text-sm font-bold px-3 py-1 rounded-full">
                  NEW
                </div>
              </div>
              
              {/* Vehicle Info */}
              <div className="p-6">
                <h3 className="text-xl font-bold text-gray-900 mb-2">
                  {vehicle.name}
                </h3>
                <p className="text-lg font-semibold text-red-600 mb-4">
                  {vehicle.price}
                </p>
                
                {/* Features */}
                <div className="flex flex-wrap gap-2 mb-6">
                  {vehicle.features.map((feature, index) => (
                    <span 
                      key={index} 
                      className="bg-gray-100 text-gray-700 text-xs font-medium px-2.5 py-0.5 rounded"
                    >
                      {feature}
                    </span>
                  ))}
                </div>
                
                {/* Action Buttons */}
                <div className="flex space-x-3">
                  <button className="flex-1 bg-red-600 text-white py-2 px-4 rounded-md text-sm font-medium hover:bg-red-700 transition-colors">
                    View Details
                  </button>
                  <button className="flex-1 border border-gray-300 text-gray-700 py-2 px-4 rounded-md text-sm font-medium hover:bg-gray-50 transition-colors">
                    Compare
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* View All Button */}
        <div className="text-center mt-12">
          <button className="bg-gray-900 text-white px-8 py-3 rounded-md text-base font-medium hover:bg-gray-800 transition-colors">
            View Full Range
          </button>
        </div>
      </div>
    </div>
  );
}