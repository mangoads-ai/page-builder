import { useEditor } from '@grapesjs/react';
import { BTN_CLS, MAIN_BORDER_COLOR, cx } from '../common';

export default function Navbar({ className, logoText = 'SocialWall' }: { className?: string; logoText?: string }) {
  const editor = useEditor();
  
  // Sample navigation items
  const navItems = [
    { label: 'Home', href: '#' },
    { label: 'Products', href: '#' },
    { label: 'Solutions', href: '#' }
  ];

  return (
    <nav className={cx('gjs-navbar w-full bg-white shadow-sm', className)}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo on the left */}
          <div className="flex-shrink-0 flex items-center">
            <span className="font-bold text-xl text-indigo-600">{logoText}</span>
          </div>
          
          {/* Navigation links centered */}
          <div className="flex items-center space-x-8">
            {navItems.map((item, index) => (
              <a
                key={index}
                href={item.href}
                className="text-gray-600 hover:text-indigo-600 text-sm font-medium transition-colors"
              >
                {item.label}
              </a>
            ))}
          </div>
          
          {/* CTA Button on the right */}
          <div className="flex items-center">
            <button className="bg-indigo-600 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-indigo-700 transition-colors">
              Get Started
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
}