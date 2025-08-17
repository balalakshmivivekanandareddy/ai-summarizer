
import React, { useState, useMemo } from 'react';
import type { Chat } from '@google/genai';
import Loader from './Loader';
import { generateSummary, createChat, generateKeyInsights, generateSuggestedQuestions } from '../services/geminiService';
import Button from './Button';
import { Icon } from './Icon';
import { AnalysisHistoryItem } from '../types';
import ResultsDashboard from './ResultsDashboard';

interface VideoModalContentProps {
  onClose: () => void;
  addToHistory: (item: Omit<AnalysisHistoryItem, 'id' | 'date'>) => void;
}

type ProcessingState = 'idle' | 'processing' | 'complete' | 'error';
type ProcessingStep = 'processing' | 'analyzing' | 'summarizing';
type InputType = 'single' | 'multiple';

// This is a simulated video transcript for demonstration purposes.
const SIMULATED_TRANSCRIPT = `
In today's keynote, we unveiled three major breakthroughs in sustainable technology. 
First, our new solar panel technology achieves a record-breaking 30% efficiency, a significant leap from the industry standard. This was accomplished through a novel perovskite layering technique that minimizes energy loss.
Second, we introduced a revolutionary water filtration system using graphene membranes. This system can desalinate seawater with 50% less energy than current reverse osmosis methods, potentially solving water scarcity in many regions.
Finally, we showcased our biodegradable plastic alternative, derived from algae. This material not only breaks down in months instead of centuries but also captures carbon during its production process. 
These innovations represent our commitment to a greener future, where technology and environmental responsibility go hand in hand. We believe these advancements will pave the way for a more sustainable and prosperous world for generations to come.
`;

const processingSteps: { key: ProcessingStep; label: string }[] = [
    { key: 'processing', label: 'Processing video link...' },
    { key: 'analyzing', label: 'Analyzing transcript...' },
    { key: 'summarizing', label: 'Generating summary & insights...' },
];

const VideoModalContent: React.FC<VideoModalContentProps> = ({ onClose, addToHistory }) => {
  const [processingState, setProcessingState] = useState<ProcessingState>('idle');
  const [currentStep, setCurrentStep] = useState<ProcessingStep>('processing');
  const [videoUrls, setVideoUrls] = useState('');
  const [summary, setSummary] = useState('');
  const [keyInsights, setKeyInsights] = useState('');
  const [suggestedQuestions, setSuggestedQuestions] = useState<string[]>([]);
  const [error, setError] = useState('');
  const [chatInstance, setChatInstance] = useState<Chat | null>(null);
  const [inputType, setInputType] = useState<InputType>('single');

  const contentStats = useMemo(() => {
    const words = SIMULATED_TRANSCRIPT.split(/\s+/).filter(Boolean);
    const wordCount = words.length;
    const readingTime = Math.ceil(wordCount / 200);
    return { wordCount, readingTime };
  }, []);


  const handleAnalyze = async () => {
    if (!videoUrls.trim()) {
      setError('Please enter at least one video URL.');
      return;
    }
    setError('');
    setProcessingState('processing');
    setCurrentStep('processing');

    // Simulate multi-step processing
    setTimeout(() => {
        setCurrentStep('analyzing');
        setTimeout(async () => {
            setCurrentStep('summarizing');
            try {
                // Simulate fetching transcript and then generate summary
                 const [generatedSummary, generatedInsights, genSuggestedQuestions] = await Promise.all([
                    generateSummary(SIMULATED_TRANSCRIPT),
                    generateKeyInsights(SIMULATED_TRANSCRIPT),
                    generateSuggestedQuestions(SIMULATED_TRANSCRIPT)
                ]);
                setSummary(generatedSummary);
                setKeyInsights(generatedInsights);
                setSuggestedQuestions(genSuggestedQuestions);
                const chat = createChat(SIMULATED_TRANSCRIPT);
                setChatInstance(chat);
                setProcessingState('complete');
                addToHistory({ type: 'Video', sourceName: videoUrls.split(/[\n,]/)[0].trim(), summary: generatedSummary, keyInsights: generatedInsights, extractedText: SIMULATED_TRANSCRIPT });
            } catch (err) {
                setError('Failed to generate summary. Please check your API key and try again.');
                setProcessingState('error');
            }
        }, 1500);
    }, 1000);
  };

  const reset = () => {
    setProcessingState('idle');
    setVideoUrls('');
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
            sourceName={videoUrls.split(/[\n,]/)[0].trim()}
            summary={summary}
            keyInsights={keyInsights}
            contentStats={contentStats}
            chatInstance={chatInstance}
            originalContent={SIMULATED_TRANSCRIPT}
            suggestedQuestions={suggestedQuestions}
            onReset={reset}
            resetButtonText="Analyze another video"
          />
        );
    }

    // Idle state
    return (
        <div className="w-full max-w-lg mx-auto">
            <div className="flex justify-center mb-4 border border-light-secondary dark:border-dark-secondary rounded-lg p-1 bg-light-secondary/50 dark:bg-dark-secondary/50">
              <button
                onClick={() => setInputType('single')}
                className={`px-4 py-1.5 text-sm font-medium rounded-md w-1/2 transition-colors duration-200 ${
                  inputType === 'single' ? 'bg-light-primary text-white shadow-sm dark:bg-dark-primary' : 'text-light-text-secondary dark:text-dark-text-secondary hover:bg-light-bg-secondary dark:hover:bg-dark-bg-secondary'
                }`}
              >
                Single Video
              </button>
              <button
                onClick={() => setInputType('multiple')}
                className={`px-4 py-1.5 text-sm font-medium rounded-md w-1/2 transition-colors duration-200 ${
                  inputType === 'multiple' ? 'bg-light-primary text-white shadow-sm dark:bg-dark-primary' : 'text-light-text-secondary dark:text-dark-text-secondary hover:bg-light-bg-secondary dark:hover:bg-dark-bg-secondary'
                }`}
              >
                Multiple Videos
              </button>
            </div>

            <p className="text-center mb-4 text-light-text-secondary dark:text-dark-text-secondary">
                Enter video URLs to analyze. Analysis is simulated for this demo.
            </p>

            {inputType === 'single' ? (
              <input
                type="text"
                value={videoUrls}
                onChange={(e) => setVideoUrls(e.target.value)}
                className="w-full p-2 border border-light-secondary dark:border-dark-secondary rounded-md bg-light-bg-secondary dark:bg-dark-bg-secondary focus:ring-2 focus:ring-light-primary dark:focus:ring-dark-primary focus:outline-none"
                placeholder="https://www.youtube.com/watch?v=..."
              />
            ) : (
              <textarea
                value={videoUrls}
                onChange={(e) => setVideoUrls(e.target.value)}
                rows={4}
                className="w-full p-2 border border-light-secondary dark:border-dark-secondary rounded-md bg-light-bg-secondary dark:bg-dark-bg-secondary focus:ring-2 focus:ring-light-primary dark:focus:ring-dark-primary focus:outline-none"
                placeholder="Enter video URLs, one per line or separated by commas..."
              />
            )}
            
            {error && <p className="mt-2 text-center text-red-500">{error}</p>}
            <div className="text-center mt-4">
                <Button onClick={handleAnalyze} size="lg">Analyze Video</Button>
            </div>
        </div>
    );
  };
  
  return (
    <div className="p-6 md:p-8">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-serif font-bold text-light-text dark:text-dark-text">
            Video Analysis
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

export default VideoModalContent;
