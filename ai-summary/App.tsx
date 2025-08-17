
import React, { useState, useEffect } from 'react';
import { Theme, ModalType, AnalysisHistoryItem } from './types';
import { Icon } from './components/Icon';
import Modal from './components/Modal';
import DocumentModalContent from './components/DocumentModalContent';
import VideoModalContent from './components/VideoModalContent';
import UrlModalContent from './components/UrlModalContent';
import AudioModalContent from './components/AudioModalContent';
import HistoryPanel from './components/HistoryPanel';
import Header from './components/Header';
import Footer from './components/Footer';
import Button from './components/Button';

const App: React.FC = () => {
  const [theme, setTheme] = useState<Theme>(Theme.Dark); // Default to dark for a more professional feel
  const [activeModal, setActiveModal] = useState<ModalType>(ModalType.None);
  const [history, setHistory] = useState<AnalysisHistoryItem[]>([]);
  const [isHistoryPanelOpen, setIsHistoryPanelOpen] = useState(false);

  useEffect(() => {
    document.documentElement.classList.add('dark');
  }, []);

  useEffect(() => {
    if (theme === Theme.Dark) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);
  
  useEffect(() => {
    try {
      const storedHistory = localStorage.getItem('analysisHistory');
      if (storedHistory) {
        setHistory(JSON.parse(storedHistory));
      }
    } catch (error) {
      console.error("Failed to parse history from localStorage", error);
      setHistory([]);
    }
  }, []);

  const addToHistory = (item: Omit<AnalysisHistoryItem, 'id' | 'date'>) => {
    setHistory(prev => {
        const newItem: AnalysisHistoryItem = {
            ...item,
            id: Date.now().toString(),
            date: new Date().toLocaleString()
        };
        const newHistory = [newItem, ...prev].slice(0, 10); // Keep last 10
        localStorage.setItem('analysisHistory', JSON.stringify(newHistory));
        return newHistory;
    });
  };

  const clearHistory = () => {
      setHistory([]);
      localStorage.removeItem('analysisHistory');
  };

  const toggleTheme = () => {
    setTheme(prevTheme => (prevTheme === Theme.Light ? Theme.Dark : Theme.Light));
  };

  const openModal = (type: ModalType) => setActiveModal(type);
  const closeModal = () => setActiveModal(ModalType.None);

  const FeatureButton: React.FC<{
    onClick: () => void;
    icon: any;
    text: string;
  }> = ({ onClick, icon, text }) => (
    <Button
      onClick={onClick}
      size="lg"
      className="gap-3 w-full sm:w-auto"
    >
      <Icon icon={icon} />
      <span>{text}</span>
    </Button>
  );

  return (
    <div className="min-h-screen flex flex-col font-sans text-light-text dark:text-dark-text">
      <Header
        theme={theme}
        toggleTheme={toggleTheme}
        openModal={openModal}
        setIsHistoryPanelOpen={setIsHistoryPanelOpen}
      />

      <main className="flex-grow flex flex-col items-center p-8 text-center">
        <div className="relative max-w-4xl w-full mx-auto animate-fadeIn p-8 md:p-12">
          <h2 className="text-4xl md:text-6xl font-serif font-bold mb-4">
             Unlock Knowledge <span className="text-light-primary dark:text-dark-primary">Instantly</span>
          </h2>
          <p className="text-lg md:text-xl text-light-text-secondary dark:text-dark-text-secondary mb-10 max-w-2xl mx-auto">
            Transform complex documents, videos, audio, and web pages into concise summaries. Chat with your content to find the answers you need, faster than ever.
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-4 flex-wrap">
            <FeatureButton
              onClick={() => openModal(ModalType.Document)}
              icon="Document"
              text="Analyze Document"
            />
            <FeatureButton
              onClick={() => openModal(ModalType.Video)}
              icon="Video"
              text="Analyze Video"
            />
            <FeatureButton
              onClick={() => openModal(ModalType.Audio)}
              icon="Audio"
              text="Analyze Audio"
            />
            <FeatureButton
              onClick={() => openModal(ModalType.Url)}
              icon="Link"
              text="Summarize Web Page"
            />
          </div>
        </div>
        
        <div id="benefits" className="mt-20 w-full max-w-6xl animate-fadeIn [animation-delay:100ms] scroll-mt-20 p-8">
            <h3 className="text-3xl font-serif font-semibold mb-12">Why AI-Summary?</h3>
            <div className="grid md:grid-cols-3 gap-12 text-center">
                 <div className="p-6 transition-transform duration-300">
                    <div className="inline-flex items-center justify-center w-16 h-16 mb-4 rounded-full bg-light-secondary dark:bg-dark-secondary">
                      <Icon icon="Sparkles" className="w-9 h-9 text-light-primary dark:text-dark-primary" />
                    </div>
                    <h4 className="font-bold text-xl mb-2 font-serif">Efficiency</h4>
                    <p className="text-base text-light-text-secondary dark:text-dark-text-secondary">Save hours of reading. Get to the core of any content in a fraction of the time.</p>
                </div>
                 <div className="p-6 transition-transform duration-300">
                    <div className="inline-flex items-center justify-center w-16 h-16 mb-4 rounded-full bg-light-secondary dark:bg-dark-secondary">
                      <Icon icon="ChatBubble" className="w-9 h-9 text-light-primary dark:text-dark-primary" />
                    </div>
                    <h4 className="font-bold text-xl mb-2 font-serif">Clarity</h4>
                    <p className="text-base text-light-text-secondary dark:text-dark-text-secondary">Cut through the noise. Our AI provides clear, concise summaries for better understanding.</p>
                </div>
                 <div className="p-6 transition-transform duration-300">
                    <div className="inline-flex items-center justify-center w-16 h-16 mb-4 rounded-full bg-light-secondary dark:bg-dark-secondary">
                      <Icon icon="ActionItems" className="w-9 h-9 text-light-primary dark:text-dark-primary" />
                    </div>
                    <h4 className="font-bold text-xl mb-2 font-serif">Interactivity</h4>
                    <p className="text-base text-light-text-secondary dark:text-dark-text-secondary">Don't just read, converse. Ask specific questions and get answers directly from your source material.</p>
                </div>
            </div>
        </div>

        <div id="features" className="mt-20 w-full max-w-6xl animate-fadeIn [animation-delay:200ms] scroll-mt-20">
          <h3 className="text-3xl font-serif font-semibold mb-12">Features & Use Cases</h3>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8 text-left">
            <div className="p-6 bg-light-bg-secondary dark:bg-dark-bg-secondary rounded-lg border border-light-secondary dark:border-dark-secondary shadow-sm hover:shadow-lg transition-shadow duration-300">
              <div className="p-3 inline-block rounded-lg bg-light-secondary dark:bg-dark-secondary mb-4">
                <Icon icon="Book" className="w-8 h-8 text-light-primary dark:text-dark-primary" />
              </div>
              <h4 className="font-bold text-xl mb-2 font-serif">Academic Research</h4>
              <p className="text-base text-light-text-secondary dark:text-dark-text-secondary">Quickly digest dense research papers, identify key findings, and accelerate your literature review process.</p>
            </div>
            <div className="p-6 bg-light-bg-secondary dark:bg-dark-bg-secondary rounded-lg border border-light-secondary dark:border-dark-secondary shadow-sm hover:shadow-lg transition-shadow duration-300">
              <div className="p-3 inline-block rounded-lg bg-light-secondary dark:bg-dark-secondary mb-4">
                 <Icon icon="Flask" className="w-8 h-8 text-light-primary dark:text-dark-primary" />
              </div>
              <h4 className="font-bold text-xl mb-2 font-serif">Content Creation</h4>
              <p className="text-base text-light-text-secondary dark:text-dark-text-secondary">Generate summaries for articles, create bullet points for presentations, and find source material for your next big idea.</p>
            </div>
             <div className="p-6 bg-light-bg-secondary dark:bg-dark-bg-secondary rounded-lg border border-light-secondary dark:border-dark-secondary shadow-sm hover:shadow-lg transition-shadow duration-300">
              <div className="p-3 inline-block rounded-lg bg-light-secondary dark:bg-dark-secondary mb-4">
                <Icon icon="Scale" className="w-8 h-8 text-light-primary dark:text-dark-primary" />
              </div>
              <h4 className="font-bold text-xl mb-2 font-serif">Legal & Financial Review</h4>
              <p className="text-base text-light-text-secondary dark:text-dark-text-secondary">Effortlessly parse long contracts or financial reports. Ask specific questions to find clauses and data points in seconds.</p>
            </div>
            <div className="p-6 bg-light-bg-secondary dark:bg-dark-bg-secondary rounded-lg border border-light-secondary dark:border-dark-secondary shadow-sm hover:shadow-lg transition-shadow duration-300">
              <div className="p-3 inline-block rounded-lg bg-light-secondary dark:bg-dark-secondary mb-4">
                <Icon icon="Newspaper" className="w-8 h-8 text-light-primary dark:text-dark-primary" />
              </div>
              <h4 className="font-bold text-xl mb-2 font-serif">News & Articles</h4>
              <p className="text-base text-light-text-secondary dark:text-dark-text-secondary">Get the gist of news articles or blog posts instantly by providing a link, saving you valuable reading time.</p>
            </div>
          </div>
        </div>
      </main>

      <Footer />

      <Modal isOpen={activeModal !== ModalType.None} onClose={closeModal}>
        {activeModal === ModalType.Document && <DocumentModalContent onClose={closeModal} addToHistory={addToHistory} />}
        {activeModal === ModalType.Video && <VideoModalContent onClose={closeModal} addToHistory={addToHistory} />}
        {activeModal === ModalType.Url && <UrlModalContent onClose={closeModal} addToHistory={addToHistory} />}
        {activeModal === ModalType.Audio && <AudioModalContent onClose={closeModal} addToHistory={addToHistory} />}
      </Modal>

      <HistoryPanel 
        isOpen={isHistoryPanelOpen}
        onClose={() => setIsHistoryPanelOpen(false)}
        history={history}
        onClear={clearHistory}
      />
    </div>
  );
};

export default App;