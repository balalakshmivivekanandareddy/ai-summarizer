
import React, { useState, useMemo } from 'react';
import type { Chat } from '@google/genai';
import Loader from './Loader';
import { generateSummary, createChat, generateKeyInsights, generateSuggestedQuestions } from '../services/geminiService';
import Button from './Button';
import { Icon } from './Icon';
import { AnalysisHistoryItem } from '../types';
import ResultsDashboard from './ResultsDashboard';

interface AudioModalContentProps {
  onClose: () => void;
  addToHistory: (item: Omit<AnalysisHistoryItem, 'id' | 'date'>) => void;
}

type ProcessingState = 'idle' | 'processing' | 'complete' | 'error';
type ProcessingStep = 'processing' | 'transcribing' | 'summarizing';

// NOTE: In a real-world application, a backend service with a speech-to-text API
// would be required to get a transcript from an audio URL.
// This is a simulated audio transcript for demonstration purposes.
const SIMULATED_AUDIO_TRANSCRIPT = `
Welcome to 'The Future of Work' podcast. In this episode, we explore the rise of the hybrid model. 
Post-pandemic, companies globally are rethinking the traditional office structure. The hybrid model, a blend of in-office and remote work, has emerged as a leading contender. 
Key benefits for employees include greater flexibility, improved work-life balance, and reduced commute times. For employers, potential advantages are a wider talent pool and lower overhead costs.
However, challenges remain. Maintaining a cohesive company culture is a primary concern. Ensuring equitable opportunities for both remote and in-office staff is another critical hurdle. Technology plays a crucial role in bridging these gaps, with collaboration tools becoming more important than ever. 
Ultimately, the success of a hybrid model depends on intentional design, clear communication, and a focus on results rather than hours spent at a desk. It's not just about where you work, but how you work.
`;

const processingSteps: { key: ProcessingStep; label: string }[] = [
    { key: 'processing', label: 'Processing audio link(s)...' },
    { key: 'transcribing', label: 'Transcribing audio...' },
    { key: 'summarizing', label: 'Generating summary & insights...' },
];

const AudioModalContent: React.FC<AudioModalContentProps> = ({ onClose, addToHistory }) => {
  const [processingState, setProcessingState] = useState<ProcessingState>('idle');
  const [currentStep, setCurrentStep] = useState<ProcessingStep>('processing');
  const [urls, setUrls] = useState('');
  const [summary, setSummary] = useState('');
  const [keyInsights, setKeyInsights] = useState('');
  const [suggestedQuestions, setSuggestedQuestions] = useState<string[]>([]);
  const [error, setError] = useState('');
  const [chatInstance, setChatInstance] = useState<Chat | null>(null);

  const contentStats = useMemo(() => {
    const words = SIMULATED_AUDIO_TRANSCRIPT.split(/\s+/).filter(Boolean);
    const wordCount = words.length;
    const readingTime = Math.ceil(wordCount / 200);
    return { wordCount, readingTime };
  }, []);


  const handleAnalyze = async () => {
    if (!urls.trim()) {
      setError('Please enter at least one audio URL.');
      return;
    }
    setError('');
    setProcessingState('processing');
    setCurrentStep('processing');

    // Simulate multi-step processing
    setTimeout(() => {
        setCurrentStep('transcribing');
        setTimeout(async () => {
            setCurrentStep('summarizing');
            try {
                // Use simulated transcript for analysis
                 const [generatedSummary, generatedInsights, genSuggestedQuestions] = await Promise.all([
                    generateSummary(SIMULATED_AUDIO_TRANSCRIPT),
                    generateKeyInsights(SIMULATED_AUDIO_TRANSCRIPT),
                    generateSuggestedQuestions(SIMULATED_AUDIO_TRANSCRIPT)
                ]);
                setSummary(generatedSummary);
                setKeyInsights(generatedInsights);
                setSuggestedQuestions(genSuggestedQuestions);
                const chat = createChat(SIMULATED_AUDIO_TRANSCRIPT);
                setChatInstance(chat);
                setProcessingState('complete');
                addToHistory({ type: 'Audio', sourceName: urls.split('\n')[0], summary: generatedSummary, keyInsights: generatedInsights, extractedText: SIMULATED_AUDIO_TRANSCRIPT });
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
                originalContent={SIMULATED_AUDIO_TRANSCRIPT}
                suggestedQuestions={suggestedQuestions}
                onReset={reset}
                resetButtonText="Analyze another audio file"
            />
        );
    }

    // Idle state
    return (
        <div className="w-full max-w-lg mx-auto">
            <p className="text-center mb-4 text-light-text-secondary dark:text-dark-text-secondary">
                Enter one or more audio URLs below (e.g., podcasts, lectures). Audio transcription is simulated for this demo.
            </p>
            <textarea
                value={urls}
                onChange={(e) => setUrls(e.target.value)}
                rows={4}
                className="w-full p-2 border border-light-secondary dark:border-dark-secondary rounded-md bg-light-bg-secondary dark:bg-dark-bg-secondary focus:ring-2 focus:ring-light-primary dark:focus:ring-dark-primary focus:outline-none"
                placeholder="https://example.com/podcast.mp3&#10;https://example.com/lecture.wav"
            />
            {error && <p className="mt-2 text-center text-red-500">{error}</p>}
            <div className="text-center mt-4">
                <Button onClick={handleAnalyze} size="lg">Analyze Audio</Button>
            </div>
        </div>
    );
  };
  
  return (
    <div className="p-6 md:p-8">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-serif font-bold text-light-text dark:text-dark-text">
            Audio Analysis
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

export default AudioModalContent;