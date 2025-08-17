
import React from 'react';
import { Icon } from './Icon';

const Footer: React.FC = () => {
  return (
    <footer className="bg-dark-bg text-dark-text-secondary border-t border-dark-secondary">
      <div className="container mx-auto py-8 px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">
          <p className="text-sm">&copy; {new Date().getFullYear()} AI-Summary. All rights reserved.</p>
          <div className="flex space-x-4">
            <a href="#" className="hover:text-dark-text" aria-label="Twitter">
              <Icon icon="Twitter" className="w-5 h-5" />
            </a>
            <a href="#" className="hover:text-dark-text" aria-label="GitHub">
              <Icon icon="GitHub" className="w-5 h-5" />
            </a>
            <a href="#" className="hover:text-dark-text" aria-label="LinkedIn">
              <Icon icon="LinkedIn" className="w-5 h-5" />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;