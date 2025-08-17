
import React, { useState, useCallback, useMemo } from 'react';
import type { Chat } from '@google/genai';
import FileUpload from './FileUpload';
import Loader from './Loader';
import { generateSummary, createChat, generateKeyInsights, generateSuggestedQuestions } from '../services/geminiService';
import Button from './Button';
import { Icon } from './Icon';
import { AnalysisHistoryItem } from '../types';
import ResultsDashboard from './ResultsDashboard';

interface DocumentModalContentProps {
  onClose: () => void;
  addToHistory: (item: Omit<AnalysisHistoryItem, 'id' | 'date'>) => void;
}

type ProcessingState = 'idle' | 'processing' | 'complete' | 'error';
type ProcessingStep = 'extracting' | 'analyzing' | 'summarizing';

const processingSteps: { key: ProcessingStep; label: string }[] = [
    { key: 'extracting', label: 'Extracting text from PDF...' },
    { key: 'analyzing', label: 'Analyzing content...' },
    { key: 'summarizing', label: 'Generating summary & insights...' },
];

const DocumentModalContent: React.FC<DocumentModalContentProps> = ({ onClose, addToHistory }) => {
  const [processingState, setProcessingState] = useState<ProcessingState>('idle');
  const [currentStep, setCurrentStep] = useState<ProcessingStep>('extracting');
  const [sourceName, setSourceName] = useState('');
  const [extractedText, setExtractedText] = useState('');
  const [summary, setSummary] = useState('');
  const [keyInsights, setKeyInsights] = useState('');
  const [suggestedQuestions, setSuggestedQuestions] = useState<string[]>([]);
  const [error, setError] = useState('');
  const [chatInstance, setChatInstance] = useState<Chat | null>(null);

  const contentStats = useMemo(() => {
    if (!extractedText) return { wordCount: 0, readingTime: 0 };
    const words = extractedText.split(/\s+/).filter(Boolean);
    const wordCount = words.length;
    const readingTime = Math.ceil(wordCount / 200); // Avg. reading speed
    return { wordCount, readingTime };
  }, [extractedText]);

  const handleTextExtracted = useCallback(async (text: string, fileName: string) => {
    if (!text) {
      setError('Could not extract any text from the PDF.');
      setProcessingState('error');
      return;
    }
    setSourceName(fileName);
    setExtractedText(text);
    setProcessingState('processing');
    setCurrentStep('analyzing'); 

    setTimeout(async () => {
        setCurrentStep('summarizing');
        try {
            const [generatedSummary, generatedInsights, genSuggestedQuestions] = await Promise.all([
                generateSummary(text),
                generateKeyInsights(text),
                generateSuggestedQuestions(text)
            ]);
            
            setSummary(generatedSummary);
            setKeyInsights(generatedInsights);
            setSuggestedQuestions(genSuggestedQuestions);

            const chat = createChat(text);
            setChatInstance(chat);
            setProcessingState('complete');
            addToHistory({ type: 'Document', sourceName: fileName, summary: generatedSummary, keyInsights: generatedInsights, extractedText: text });
        } catch (err) {
            setError('Failed to generate summary. Please check your API key and try again.');
            setProcessingState('error');
        }
    }, 1500); 
  }, [addToHistory]);

  const handleFileProcessing = (state: 'extracting' | 'error', fileName?: string) => {
      if (state === 'error') {
          setProcessingState('error');
          setError('Failed to process the uploaded file.');
      } else {
          setSourceName(fileName || 'document.pdf');
          setProcessingState('processing');
          setCurrentStep('extracting');
      }
  };

  const reset = () => {
    setProcessingState('idle');
    setExtractedText('');
    setSummary('');
    setKeyInsights('');
    setError('');
    setChatInstance(null);
    setSuggestedQuestions([]);
  };

  const renderContent = () => {
    switch (processingState) {
      case 'idle':
        return <FileUpload onTextExtracted={handleTextExtracted} setProcessingState={handleFileProcessing} />;
      
      case 'processing':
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
      case 'error':
        return (
          <div className="text-center">
            <p className="text-red-500 mb-4">{error}</p>
            <Button onClick={reset}>Try Again</Button>
          </div>
        );
      case 'complete':
        return (
          <ResultsDashboard
            sourceName={sourceName}
            summary={summary}
            keyInsights={keyInsights}
            contentStats={contentStats}
            chatInstance={chatInstance}
            originalContent={extractedText}
            suggestedQuestions={suggestedQuestions}
            onReset={reset}
            resetButtonText="Analyze another document"
          />
        );
    }
  };

  return (
    <div className="p-6 md:p-8">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-serif font-bold text-light-text dark:text-dark-text">
            Document Intelligence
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

export default DocumentModalContent;