
import React, { useState, useMemo } from 'react';
import type { Chat } from '@google/genai';
import Loader from './Loader';
import { generateSummary, createChat, generateKeyInsights, generateSuggestedQuestions } from '../services/geminiService';
import Button from './Button';
import { Icon } from './Icon';
import { AnalysisHistoryItem } from '../types';
import ResultsDashboard from './ResultsDashboard';


interface UrlModalContentProps {
  onClose: () => void;
  addToHistory: (item: Omit<AnalysisHistoryItem, 'id' | 'date'>) => void;
}

type ProcessingState = 'idle' | 'processing' | 'complete' | 'error';
type ProcessingStep = 'fetching' | 'analyzing' | 'summarizing';

// NOTE: In a real-world application, a backend service would be required
// to fetch and parse the content of web pages due to browser CORS restrictions.
// This is a simulated web page content for demonstration purposes.
const SIMULATED_WEBPAGE_CONTENT = `
Artificial Intelligence is reshaping industries at an unprecedented pace. At the core of this transformation is machine learning, a subset of AI that enables systems to learn from data and improve over time without being explicitly programmed. 
One of the most exciting frontiers is Natural Language Processing (NLP), which gives computers the ability to understand, interpret, and generate human language. This has led to advancements like real-time translation, sophisticated chatbots, and the very summarization technology this application uses.
Another key area is computer vision, which allows machines to interpret and act on visual information from the world. From self-driving cars navigating complex streets to medical imaging analysis that detects diseases earlier than the human eye, the applications are vast and life-changing.
As we move forward, the ethical implications of AI are paramount. Ensuring fairness, transparency, and accountability in AI systems is a critical challenge that researchers and developers are actively working to address. The goal is to build AI that not only drives innovation but also benefits all of humanity.
`;

const processingSteps: { key: ProcessingStep; label: string }[] = [
    { key: 'fetching', label: 'Fetching web page content...' },
    { key: 'analyzing', label: 'Analyzing content...' },
    { key: 'summarizing', label: 'Generating summary & insights...' },
];

const UrlModalContent: React.FC<UrlModalContentProps> = ({ onClose, addToHistory }) => {
  const [processingState, setProcessingState] = useState<ProcessingState>('idle');
  const [currentStep, setCurrentStep] = useState<ProcessingStep>('fetching');
  const [urls, setUrls] = useState('');
  const [summary, setSummary] = useState('');
  const [keyInsights, setKeyInsights] = useState('');
  const [suggestedQuestions, setSuggestedQuestions] = useState<string[]>([]);
  const [error, setError] = useState('');
  const [chatInstance, setChatInstance] = useState<Chat | null>(null);

  const contentStats = useMemo(() => {
    const words = SIMULATED_WEBPAGE_CONTENT.split(/\s+/).filter(Boolean);
    const wordCount = words.length;
    const readingTime = Math.ceil(wordCount / 200);
    return { wordCount, readingTime };
  }, []);


  const handleAnalyze = async () => {
    if (!urls.trim()) {
      setError('Please enter at least one URL.');
      return;
    }
    setError('');
    setProcessingState('processing');
    setCurrentStep('fetching');

    // Simulate multi-step processing
    setTimeout(() => {
        setCurrentStep('analyzing');
        setTimeout(async () => {
            setCurrentStep('summarizing');
            try {
                // Use simulated content for analysis
                 const [generatedSummary, generatedInsights, genSuggestedQuestions] = await Promise.all([
                    generateSummary(SIMULATED_WEBPAGE_CONTENT),
                    generateKeyInsights(SIMULATED_WEBPAGE_CONTENT),
                    generateSuggestedQuestions(SIMULATED_WEBPAGE_CONTENT),
                ]);
                setSummary(generatedSummary);
                setKeyInsights(generatedInsights);
                setSuggestedQuestions(genSuggestedQuestions);
                const chat = createChat(SIMULATED_WEBPAGE_CONTENT);
                setChatInstance(chat);
                setProcessingState('complete');
                addToHistory({ type: 'Url', sourceName: urls.split('\n')[0], summary: generatedSummary, keyInsights: generatedInsights, extractedText: SIMULATED_WEBPAGE_CONTENT });
            } catch (err) {
                setError('Failed to generate summary. Please check your API key and try again.');
                setProcessingState('error');
            }
        }, 1500);
    }, 1000);
  };

  const reset = () => {
    setProcessingState('idle');
    setUrls('');
    setSummary('');
    setKeyInsights('');
    setError('');
    setChatInstance(null);
    setSuggestedQuestions([]);
  };
  
  const renderContent = () => {
    if (processingState === 'processing') {
      const currentStepIndex = processingSteps.findIndex(s => s.key === currentStep);
      return (
          <div className="text-center w-full max-w-md mx-auto">
              {processingSteps.map((step, index) => (
                  <div key={step.key} className="flex items-center space-x-4 p-2">
                      {index < currentStepIndex ? (
                          <div className="w-6 h-6 flex items-center justify-center rounded-full bg-green-500 text-white">
                              <Icon icon="Check" className="w-4 h-4" />
                          </div>
                      ) : index === currentStepIndex ? (
                          <Loader size="sm" />
                      ) : (
                          <div className="w-6 h-6 rounded-full border-2 border-light-secondary dark:border-dark-secondary" />
                      )}
                      <span className={`transition-opacity duration-300 ${index <= currentStepIndex ? 'opacity-100 text-light-text dark:text-dark-text' : 'opacity-50 text-light-text-secondary dark:text-dark-text-secondary'}`}>{step.label}</span>
                  </div>
              ))}
          </div>
      );
    }
    
    if (processingState === 'error') {
        return (
          <div className="text-center">
            <p className="text-red-500 mb-4">{error}</p>
            <Button onClick={reset}>Try Again</Button>
          </div>
        );
    }
    
    if (processingState === 'complete') {
        return (
            <ResultsDashboard
                sourceName={urls.split('\n')[0]}
                summary={summary}
                keyInsights={keyInsights}
                contentStats={contentStats}
                chatInstance={chatInstance}
                originalContent={SIMULATED_WEBPAGE_CONTENT}
                suggestedQuestions={suggestedQuestions}
                onReset={reset}
                resetButtonText="Summarize another web page"
            />
        );
    }

    // Idle state
    return (
        <div className="w-full max-w-lg mx-auto">
            <p className="text-center mb-4 text-light-text-secondary dark:text-dark-text-secondary">
                Enter one or more web page URLs below. Content fetching is simulated for this demo.
            </p>
            <textarea
                value={urls}
                onChange={(e) => setUrls(e.target.value)}
                rows={4}
                className="w-full p-2 border border-light-secondary dark:border-dark-secondary rounded-md bg-light-bg-secondary dark:bg-dark-bg-secondary focus:ring-2 focus:ring-light-primary dark:focus:ring-dark-primary focus:outline-none"
                placeholder="https://example.com/article&#10;https://another-example.com/news"
            />
            {error && <p className="mt-2 text-center text-red-500">{error}</p>}
            <div className="text-center mt-4">
                <Button onClick={handleAnalyze} size="lg">Summarize</Button>
            </div>
        </div>
    );
  };
  
  return (
    <div className="p-6 md:p-8">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-serif font-bold text-light-text dark:text-dark-text">
            Summarize Web Page
        </h2>
        <button onClick={onClose} className="p-2 rounded-full text-light-text-secondary dark:text-dark-text-secondary hover:bg-light-secondary dark:hover:bg-dark-secondary">
          <Icon icon="Close" />
        </button>
      </div>
      <div className="flex items-center justify-center min-h-[400px]">
        {renderContent()}
      </div>
    </div>
  );
};

export default UrlModalContent;