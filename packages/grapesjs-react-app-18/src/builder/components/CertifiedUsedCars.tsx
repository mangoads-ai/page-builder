import { useEditor } from '@grapesjs/react';

export default function CertifiedUsedCars({ className }: { className?: string }) {
  const editor = useEditor();
  
  // This component is just for preview in the editor
  // The actual functionality will be implemented in the GrapesJS plugin
  return (
    <div className={className}>
      <div className="gjs-certified-used-cars-container">
        {/* Upper Half - Two Sections */}
        <div className="gjs-upper-half grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          {/* Left Section - Certified Used Cars Text */}
          <div className="gjs-left-section bg-gray-100 p-6 rounded-lg">
            <h2 className="text-2xl font-bold text-gray-800 mb-2">Certified used cars</h2>
            <p className="text-gray-600">Hyundai quality with a guarantee from our top-rated dealers.</p>
          </div>
          
          {/* Right Section - Hyundai Warranty */}
          <div className="gjs-right-section bg-blue-50 p-6 rounded-lg border border-blue-200">
            <div className="flex items-start">
              <div className="gjs-seal-logo bg-gray-300 border-2 border-dashed rounded-xl w-16 h-16 mr-4" />
              <div>
                <h3 className="text-lg font-bold text-gray-800 mb-2">Hyundai Warranty</h3>
                <ul className="text-sm text-gray-600 space-y-1">
                  <li>At least 2 years used car & mobility guarantee</li>
                  <li>Multi-point check</li>
                  <li>Incl. battery condition certificate for electric vehicles</li>
                  <li>Expert advice</li>
                  <li>Specialized in vehicles with alternative drives</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
        
        {/* Lower Half - Grid of Cars */}
        <div className="gjs-lower-half">
          <h3 className="text-xl font-bold text-gray-800 mb-4">Our Certified Models</h3>
          <div className="gjs-car-grid grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {/* Car Item 1 */}
            <div className="gjs-car-item bg-white rounded-lg shadow-md overflow-hidden border border-gray-200">
              <div className="gjs-car-image w-full h-40 overflow-hidden">
                <img 
                  src="https://images.unsplash.com/photo-1542362567-b07e54358753?auto=format&fit=crop&w=800&q=80" 
                  alt="Hyundai Tucson"
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    const target = e.target as HTMLImageElement;
                    target.src = 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=800&q=80';
                    target.onerror = null;
                  }}
                />
              </div>
              <div className="gjs-car-details p-4">
                <h4 className="font-bold text-gray-800">Hyundai Tucson</h4>
                <p className="text-gray-600 text-sm mb-2">2021 • 25,000 km • Petrol</p>
                <div className="flex justify-between items-center">
                  <span className="font-bold text-gray-800">€24,900</span>
                  <span className="text-gray-600 text-sm">Berlin</span>
                </div>
              </div>
            </div>
            
            {/* Car Item 2 */}
            <div className="gjs-car-item bg-white rounded-lg shadow-md overflow-hidden border border-gray-200">
              <div className="gjs-car-image w-full h-40 overflow-hidden">
                <img 
                  src="https://images.unsplash.com/photo-1549399542-7e7f8c3ae24c?auto=format&fit=crop&w=800&q=80" 
                  alt="Hyundai Kona Electric"
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    const target = e.target as HTMLImageElement;
                    target.src = 'https://images.unsplash.com/photo-1617814065893-00757125efab?auto=format&fit=crop&w=800&q=80';
                    target.onerror = null;
                  }}
                />
              </div>
              <div className="gjs-car-details p-4">
                <h4 className="font-bold text-gray-800">Hyundai Kona Electric</h4>
                <p className="text-gray-600 text-sm mb-2">2022 • 18,000 km • Electric</p>
                <div className="flex justify-between items-center">
                  <span className="font-bold text-gray-800">€32,500</span>
                  <span className="text-gray-600 text-sm">Munich</span>
                </div>
              </div>
            </div>
            
            {/* Car Item 3 */}
            <div className="gjs-car-item bg-white rounded-lg shadow-md overflow-hidden border border-gray-200">
              <div className="gjs-car-image w-full h-40 overflow-hidden">
                <img 
                  src="https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=800&q=80" 
                  alt="Hyundai i30"
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    const target = e.target as HTMLImageElement;
                    target.src = 'https://images.unsplash.com/photo-1542362567-b07e54358753?auto=format&fit=crop&w=800&q=80';
                    target.onerror = null;
                  }}
                />
              </div>
              <div className="gjs-car-details p-4">
                <h4 className="font-bold text-gray-800">Hyundai i30</h4>
                <p className="text-gray-600 text-sm mb-2">2020 • 35,000 km • Diesel</p>
                <div className="flex justify-between items-center">
                  <span className="font-bold text-gray-800">€18,750</span>
                  <span className="text-gray-600 text-sm">Hamburg</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}