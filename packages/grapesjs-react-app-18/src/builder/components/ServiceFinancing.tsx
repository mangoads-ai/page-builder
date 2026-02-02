import { useEditor } from '@grapesjs/react';
import { BTN_CLS, MAIN_BORDER_COLOR, cx } from '../common';

export default function ServiceFinancing({ 
  className,
  title = 'Service & Financing',
  description = 'We\'re here to help you every step of the way'
}: { 
  className?: string;
  title?: string;
  description?: string;
}) {
  // Sample services data
  const services = [
    {
      id: 1,
      title: 'Schedule Service',
      description: 'Book your next service appointment online',
      icon: '🔧',
      cta: 'Book Now'
    },
    {
      id: 2,
      title: 'Parts & Accessories',
      description: 'Genuine Hyundai parts and accessories',
      icon: '⚙️',
      cta: 'Shop Now'
    },
    {
      id: 3,
      title: 'Financing Options',
      description: 'Find the perfect financing solution for you',
      icon: '💰',
      cta: 'Calculate Payment'
    },
    {
      id: 4,
      title: 'Trade-In Value',
      description: 'Get an instant quote for your current vehicle',
      icon: '🚗',
      cta: 'Get Quote'
    }
  ];

  return (
    <div className={cx('gjs-service-financing w-full py-16 bg-white', className)}>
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

        {/* Services Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {services.map((service) => (
            <div 
              key={service.id} 
              className="gjs-service-card border border-gray-200 rounded-lg p-8 text-center hover:shadow-lg transition-shadow duration-300"
            >
              {/* Service Icon */}
              <div className="text-4xl mb-6">
                {service.icon}
              </div>
              
              {/* Service Info */}
              <h3 className="text-xl font-bold text-gray-900 mb-3">
                {service.title}
              </h3>
              <p className="text-gray-600 mb-6">
                {service.description}
              </p>
              
              {/* CTA Button */}
              <button className="text-red-600 font-semibold hover:text-red-700 transition-colors">
                {service.cta} →
              </button>
            </div>
          ))}
        </div>

        {/* Additional Info */}
        <div className="mt-16 bg-gray-50 rounded-lg p-8 text-center">
          <h3 className="text-2xl font-bold text-gray-900 mb-4">
            Need More Help?
          </h3>
          <p className="text-gray-600 mb-6 max-w-2xl mx-auto">
            Our team of experts is ready to assist you with any questions about our vehicles, services, or financing options.
          </p>
          <div className="flex flex-col sm:flex-row justify-center space-y-4 sm:space-y-0 sm:space-x-6">
            <button className="bg-red-600 text-white px-6 py-3 rounded-md text-base font-medium hover:bg-red-700 transition-colors">
              Contact Us
            </button>
            <button className="border border-gray-300 text-gray-700 px-6 py-3 rounded-md text-base font-medium hover:bg-gray-50 transition-colors">
              Visit Our Dealership
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}