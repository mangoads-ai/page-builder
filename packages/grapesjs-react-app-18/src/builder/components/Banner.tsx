import { useEditor } from '@grapesjs/react';
import { BTN_CLS, MAIN_BORDER_COLOR, cx } from '../common';

export default function Banner({ 
  className, 
  title = 'Create Stunning Social Media Walls',
  description = 'Display your social media content in beautiful, customizable layouts. Engage your audience with real-time updates from your favorite platforms.'
}: { 
  className?: string; 
  title?: string;
  description?: string;
}) {
  return (
    <div className={cx('gjs-banner w-full py-16 md:py-24 bg-gradient-to-r from-indigo-50 to-purple-50', className)}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-16 items-center">
          {/* Content Section */}
          <div className="gjs-banner-content">
            <h1 className="text-4xl md:text-5xl font-bold text-gray-900 leading-tight mb-6">
              {title}
            </h1>
            <p className="text-lg text-gray-600 mb-8">
              {description}
            </p>
            <div className="flex flex-col sm:flex-row sm:space-x-4 space-y-4 sm:space-y-0">
              <button className="px-8 py-3 bg-indigo-600 text-white font-medium rounded-lg hover:bg-indigo-700 transition-colors shadow-lg">
                Get Started Free
              </button>
              <button className="px-8 py-3 bg-white text-indigo-600 font-medium rounded-lg border border-indigo-200 hover:bg-indigo-50 transition-colors">
                View Demo
              </button>
            </div>
            <div className="mt-12 flex items-center space-x-4">
              <div className="flex -space-x-2">
                <img className="inline-block h-12 w-12 rounded-full ring-2 ring-white" src="https://via.placeholder.com/48x48" alt="User" />
                <img className="inline-block h-12 w-12 rounded-full ring-2 ring-white" src="https://via.placeholder.com/48x48" alt="User" />
                <img className="inline-block h-12 w-12 rounded-full ring-2 ring-white" src="https://via.placeholder.com/48x48" alt="User" />
              </div>
              <p className="text-sm text-gray-600">
                <span className="font-semibold">10,000+</span> creators trust our platform
              </p>
            </div>
          </div>
          
          {/* Image Section */}
          <div className="gjs-banner-image">
            <div className="relative">
              <div className="absolute -inset-4 bg-gradient-to-r from-indigo-400 to-purple-600 rounded-2xl transform rotate-6 opacity-20"></div>
              <div className="relative bg-white rounded-2xl shadow-xl overflow-hidden border-8 border-white">
                <div className="bg-gradient-to-br from-indigo-100 to-purple-100 w-full h-96 flex items-center justify-center">
                  <div className="text-center p-8">
                    <div className="bg-white rounded-xl shadow-lg p-6 max-w-xs mx-auto">
                      <div className="flex justify-between mb-4">
                        <div className="w-8 h-8 bg-indigo-500 rounded-full"></div>
                        <div className="text-sm font-medium text-gray-700">@socialwall</div>
                      </div>
                      <div className="space-y-3">
                        <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                        <div className="h-4 bg-gray-200 rounded"></div>
                        <div className="h-4 bg-gray-200 rounded w-5/6"></div>
                      </div>
                      <div className="mt-6 grid grid-cols-3 gap-2">
                        <div className="bg-gray-200 border-2 border-dashed rounded-xl w-full h-20"></div>
                        <div className="bg-gray-200 border-2 border-dashed rounded-xl w-full h-20"></div>
                        <div className="bg-gray-200 border-2 border-dashed rounded-xl w-full h-20"></div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}