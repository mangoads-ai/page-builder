import { useEditor } from '@grapesjs/react';

export default function CarModelGrid({ className }: { className?: string }) {
  const editor = useEditor();
  
  // This component is just for preview in the editor
  // The actual grid functionality will be implemented in the GrapesJS plugin
  return (
    <div className={className}>
      <div className="gjs-car-model-grid-container">
        <h2 className="gjs-car-model-grid-title text-2xl font-bold text-center mb-6">Our Car Models</h2>
        <div className="gjs-car-model-grid-items grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="gjs-car-model-item bg-white rounded-lg shadow p-4">
            <img 
              src="https://images.unsplash.com/photo-1542362567-b07e54358753?auto=format&fit=crop&w=800&q=80" 
              alt="Luxury Sedan"
              className="gjs-car-model-image w-full h-40 object-cover rounded mb-3"
            />
            <h3 className="gjs-car-model-title font-bold text-lg mb-1">Luxury Sedan</h3>
            <p className="gjs-car-model-description text-gray-600 text-sm mb-3">Premium comfort and performance</p>
            <button className="gjs-car-model-button bg-blue-600 text-white px-4 py-2 rounded text-sm w-full">View Details</button>
          </div>
        </div>
      </div>
    </div>
  );
}