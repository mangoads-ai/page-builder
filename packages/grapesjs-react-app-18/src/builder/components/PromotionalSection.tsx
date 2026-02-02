import { useEditor } from '@grapesjs/react';
import { BTN_CLS, MAIN_BORDER_COLOR, cx } from '../common';

export default function PromotionalSection({ 
  className,
  title = 'Special Offers',
  subtitle = 'Limited time deals just for you',
  description = 'Take advantage of our exclusive promotions and drive away in your dream Hyundai today.'
}: { 
  className?: string;
  title?: string;
  subtitle?: string;
  description?: string;
}) {
  // Sample promotions data
  const promotions = [
    {
      id: 1,
      title: '0% Financing',
      description: 'On all new Tucson models for qualified buyers',
      image: 'https://via.placeholder.com/300x200/4A90E2/FFFFFF?text=0%+Financing',
      cta: 'Learn More'
    },
    {
      id: 2,
      title: 'Lease Special',
      description: 'Kona Electric for $199/month with $2,500 down',
      image: 'https://via.placeholder.com/300x200/50C878/FFFFFF?text=Lease+Special',
      cta: 'View Deal'
    },
    {
      id: 3,
      title: 'Trade-In Bonus',
      description: '$1,500 bonus when you trade-in your current vehicle',
      image: 'https://via.placeholder.com/300x200/FF6B6B/FFFFFF?text=Trade-In',
      cta: 'Get Quote'
    }
  ];

  return (
    <div className={cx('gjs-promotional-section w-full py-16 bg-gray-50', className)}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-2">
            {title}
          </h2>
          <h3 className="text-xl text-red-600 font-semibold mb-4">
            {subtitle}
          </h3>
          <p className="text-lg text-gray-600 max-w-3xl mx-auto">
            {description}
          </p>
        </div>

        {/* Promotions Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {promotions.map((promotion) => (
            <div 
              key={promotion.id} 
              className="gjs-promotion-card bg-white rounded-lg overflow-hidden shadow-md hover:shadow-xl transition-shadow duration-300"
            >
              {/* Promotion Image */}
              <div className="relative">
                <img 
                  src={promotion.image} 
                  alt={promotion.title} 
                  className="w-full h-48 object-cover"
                />
                <div className="absolute top-4 left-4 bg-red-600 text-white text-sm font-bold px-3 py-1 rounded-full">
                  LIMITED TIME
                </div>
              </div>
              
              {/* Promotion Info */}
              <div className="p-6">
                <h3 className="text-xl font-bold text-gray-900 mb-3">
                  {promotion.title}
                </h3>
                <p className="text-gray-600 mb-6">
                  {promotion.description}
                </p>
                
                {/* CTA Button */}
                <button className="w-full bg-red-600 text-white py-3 rounded-md text-base font-medium hover:bg-red-700 transition-colors">
                  {promotion.cta}
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Additional Info */}
        <div className="mt-12 text-center">
          <p className="text-gray-600 mb-6">
            *Offers available for a limited time. See dealer for details.
          </p>
          <button className="text-red-600 font-semibold hover:text-red-700 transition-colors">
            View All Promotions →
          </button>
        </div>
      </div>
    </div>
  );
}