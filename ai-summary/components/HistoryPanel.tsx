
import React, { useState } from 'react';
import { AnalysisHistoryItem } from '../types';
import { Icon } from './Icon';
import Button from './Button';

interface HistoryPanelProps {
  isOpen: boolean;
  onClose: () => void;
  history: AnalysisHistoryItem[];
  onClear: () => void;
}

const HistoryPanel: React.FC<HistoryPanelProps> = ({ isOpen, onClose, history, onClear }) => {
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const toggleExpand = (id: string) => {
    setExpandedId(prevId => (prevId === id ? null : id));
  };

  return (
    <>
      <div 
        className={`fixed inset-0 bg-black/60 z-30 transition-opacity duration-300 ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
        onClick={onClose}
      />
      <div
        className={`fixed top-0 right-0 h-full w-full max-w-md bg-light-bg dark:bg-dark-bg shadow-2xl z-40 transform transition-transform duration-300 ease-in-out border-l border-light-secondary dark:border-dark-secondary ${isOpen ? 'translate-x-0' : 'translate-x-full'}`}
      >
        <div className="flex flex-col h-full">
            <header className="flex justify-between items-center p-4 border-b border-light-secondary dark:border-dark-secondary">
                <h2 className="text-xl font-serif font-bold flex items-center gap-2 text-light-text dark:text-dark-text">
                    <Icon icon="History"/>
                    Analysis History
                </h2>
                <button onClick={onClose} className="p-2 rounded-full text-light-text-secondary dark:text-dark-text-secondary hover:bg-light-secondary dark:hover:bg-dark-secondary">
                    <Icon icon="Close" />
                </button>
            </header>

            <div className="flex-grow p-4 overflow-y-auto">
                {history.length > 0 ? (
                    <div className="space-y-3">
                        {history.map(item => (
                            <div key={item.id} className="border border-light-secondary dark:border-dark-secondary rounded-lg bg-light-bg-secondary dark:bg-dark-bg-secondary">
                                <button onClick={() => toggleExpand(item.id)} className="w-full text-left p-3 flex justify-between items-center hover:bg-light-secondary/50 dark:hover:bg-dark-secondary/50">
                                    <div>
                                        <p className="font-semibold text-light-text dark:text-dark-text">{item.type}: <span className="font-normal truncate">{item.sourceName}</span></p>
                                        <p className="text-xs text-light-text-secondary dark:text-dark-text-secondary">{item.date}</p>
                                    </div>
                                    <Icon icon={expandedId === item.id ? 'Concise' : 'Bullets'} className="w-5 h-5 text-light-text-secondary dark:text-dark-text-secondary transition-transform" />
                                </button>
                                {expandedId === item.id && (
                                    <div className="p-3 border-t border-light-secondary dark:border-dark-secondary animate-fadeIn">
                                        <h4 className="font-semibold mb-1 text-light-text dark:text-dark-text">Summary</h4>
                                        <p className="text-sm whitespace-pre-wrap max-h-32 overflow-y-auto mb-2 pr-1 text-light-text-secondary dark:text-dark-text-secondary">{item.summary}</p>
                                        <h4 className="font-semibold mb-1 text-light-text dark:text-dark-text">Key Insights</h4>
                                        <p className="text-sm whitespace-pre-wrap max-h-32 overflow-y-auto pr-1 text-light-text-secondary dark:text-dark-text-secondary">{item.keyInsights}</p>
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="text-center text-light-text-secondary dark:text-dark-text-secondary mt-10">
                        <p>Your analysis history will appear here.</p>
                    </div>
                )}
            </div>

            {history.length > 0 && (
                 <footer className="p-4 border-t border-light-secondary dark:border-dark-secondary">
                    <Button variant="secondary" onClick={onClear} className="w-full">
                        Clear History
                    </Button>
                </footer>
            )}
        </div>
      </div>
    </>
  );
};

export default HistoryPanel;