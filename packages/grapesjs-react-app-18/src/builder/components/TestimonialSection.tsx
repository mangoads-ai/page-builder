import { useEditor } from '@grapesjs/react';
import { BTN_CLS, MAIN_BORDER_COLOR, cx } from '../common';

export default function TestimonialSection({ 
  className,
  title = 'What Our Customers Say',
  description = 'Don\'t just take our word for it - hear from Hyundai owners'
}: { 
  className?: string;
  title?: string;
  description?: string;
}) {
  // Sample testimonials data
  const testimonials = [
    {
      id: 1,
      name: 'Sarah Johnson',
      role: 'Hyundai Tucson Owner',
      content: 'The reliability and comfort of my Tucson have exceeded all expectations. The fuel efficiency is incredible for a vehicle of this size.',
      rating: 5,
      image: 'https://via.placeholder.com/80x80/4A90E2/FFFFFF?text=SJ'
    },
    {
      id: 2,
      name: 'Michael Chen',
      role: 'Hyundai Sonata Owner',
      content: 'I\'ve owned my Sonata for three years now and have had zero issues. The technology features make every drive enjoyable.',
      rating: 5,
      image: 'https://via.placeholder.com/80x80/50C878/FFFFFF?text=MC'
    },
    {
      id: 3,
      name: 'Emma Rodriguez',
      role: 'Hyundai Kona Electric Owner',
      content: 'Switching to the Kona Electric was the best decision. The instant torque and quiet ride are game-changers. Plus, no more gas stations!',
      rating: 5,
      image: 'https://via.placeholder.com/80x80/FF6B6B/FFFFFF?text=ER'
    }
  ];

  // Function to render stars based on rating
  const renderStars = (rating: number) => {
    return (
      <div className="flex">
        {[...Array(5)].map((_, i) => (
          <svg 
            key={i} 
            className={`w-5 h-5 ${i < rating ? 'text-yellow-400' : 'text-gray-300'}`} 
            fill="currentColor" 
            viewBox="0 0 20 20"
          >
            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
          </svg>
        ))}
      </div>
    );
  };

  return (
    <div className={cx('gjs-testimonial-section w-full py-16 bg-gray-50', className)}>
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

        {/* Testimonials Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {testimonials.map((testimonial) => (
            <div 
              key={testimonial.id} 
              className="gjs-testimonial-card bg-white rounded-lg p-8 shadow-md hover:shadow-lg transition-shadow duration-300"
            >
              {/* Rating */}
              <div className="mb-4">
                {renderStars(testimonial.rating)}
              </div>
              
              {/* Testimonial Content */}
              <p className="text-gray-600 italic mb-6">
                "{testimonial.content}"
              </p>
              
              {/* Customer Info */}
              <div className="flex items-center">
                <img 
                  src={testimonial.image} 
                  alt={testimonial.name} 
                  className="w-12 h-12 rounded-full mr-4"
                />
                <div>
                  <h4 className="font-bold text-gray-900">
                    {testimonial.name}
                  </h4>
                  <p className="text-sm text-gray-600">
                    {testimonial.role}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Trust Indicators */}
        <div className="mt-16 text-center">
          <div className="flex flex-wrap justify-center items-center gap-8 md:gap-16">
            <div>
              <div className="text-3xl font-bold text-red-600">98%</div>
              <div className="text-gray-600">Customer Satisfaction</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-red-600">10K+</div>
              <div className="text-gray-600">Happy Owners</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-red-600">5★</div>
              <div className="text-gray-600">Dealer Rating</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}