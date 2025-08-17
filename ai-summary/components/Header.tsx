
import React from 'react';
import { Theme, ModalType } from '../types';
import { Icon } from './Icon';

interface HeaderProps {
  theme: Theme;
  toggleTheme: () => void;
  openModal: (type: ModalType) => void;
  setIsHistoryPanelOpen: (isOpen: boolean) => void;
}

const Header: React.FC<HeaderProps> = ({ theme, toggleTheme, openModal, setIsHistoryPanelOpen }) => {
  const navLinks = [
    { name: 'Features', href: '#features' },
    { name: 'Benefits', href: '#benefits' },
  ];

  return (
    <header className="sticky top-0 w-full bg-dark-bg z-30 border-b border-dark-secondary">
      <nav className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center">
            <h1 className="text-2xl font-serif font-bold text-dark-text">
              AI-Summary
            </h1>
          </div>
          <div className="hidden md:flex items-center space-x-2">
            {navLinks.map(link => (
              <a key={link.name} href={link.href} className="text-dark-text-secondary hover:bg-dark-secondary hover:text-dark-text px-3 py-2 rounded-md text-sm font-medium transition-colors">
                {link.name}
              </a>
            ))}
          </div>
          <div className="flex items-center gap-2">
            <button
                onClick={() => setIsHistoryPanelOpen(true)}
                className="p-2 rounded-full text-dark-text-secondary hover:bg-dark-secondary hover:text-dark-text transition-colors"
                aria-label="View history"
            >
                <Icon icon="History" />
            </button>
            <button
              onClick={toggleTheme}
              className="p-2 rounded-full text-dark-text-secondary hover:bg-dark-secondary hover:text-dark-text transition-colors"
              aria-label="Toggle theme"
            >
              {theme === Theme.Light ? <Icon icon="Moon" /> : <Icon icon="Sun" />}
            </button>
          </div>
        </div>
      </nav>
    </header>
  );
};

export default Header;