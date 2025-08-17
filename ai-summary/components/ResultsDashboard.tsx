
import React, { useState, useCallback, useRef, useEffect } from 'react';
import type { Chat } from '@google/genai';
import ResultCard from './ResultCard';
import WordCloud from './WordCloud';
import ChatWindow from './ChatWindow';
import ContentStatistics from './ContentStatistics';
import Button from './Button';
import { Icon } from './Icon';
import { refineSummary, generateActionItems, explainToChild, generateStudyQuestions } from '../services/geminiService';

type ContentUpdateType = 'concise' | 'bullets' | 'actions' | 'child' | 'questions';
type ActiveTab = 'summary' | 'insights' | 'visualize' | 'chat';

interface ResultsDashboardProps {
    sourceName: string;
    summary: string;
    keyInsights: string;
    contentStats: { wordCount: number; readingTime: number; };
    chatInstance: Chat | null;
    originalContent: string;
    suggestedQuestions: string[];
    onReset: () => void;
    resetButtonText: string;
}

const ResultsDashboard: React.FC<ResultsDashboardProps> = ({
    sourceName,
    summary,
    keyInsights,
    contentStats,
    chatInstance,
    originalContent,
    suggestedQuestions,
    onReset,
    resetButtonText
}) => {
    const [activeTab, setActiveTab] = useState<ActiveTab>('summary');
    const [mainResult, setMainResult] = useState({ title: 'Generated Summary', text: summary, type: 'summary' });
    const [insightsResult, setInsightsResult] = useState({ title: 'Key Insights', text: keyInsights });
    const [updatingContent, setUpdatingContent] = useState<ContentUpdateType | null>(null);
    const [highlightedWord, setHighlightedWord] = useState<string | null>(null);
    const [promptForChat, setPromptForChat] = useState<string | undefined>(undefined);

    const tabs: { id: ActiveTab; label: string; icon: any }[] = [
        { id: 'summary', label: 'Summary', icon: 'Document' },
        { id: 'insights', label: 'Insights', icon: 'Lightbulb' },
        { id: 'visualize', label: 'Visualize', icon: 'ChartPie' },
        { id: 'chat', label: 'Chat', icon: 'ChatBubble' },
    ];

    const handleAskAboutSelection = useCallback((selectedText: string) => {
        if (chatInstance) {
          const prompt = `Can you tell me more about "${selectedText}"?`;
          setPromptForChat(prompt);
          setActiveTab('chat');
        }
      }, [chatInstance]);

    const handleContentUpdate = async (type: ContentUpdateType) => {
        setUpdatingContent(type);
        try {
          let newText: string;
          let newTitle: string;
    
          switch (type) {
            case 'actions':
              newText = await generateActionItems(originalContent);
              newTitle = 'Action Items';
              setInsightsResult({ title: newTitle, text: newText });
              setActiveTab('insights');
              break;
            case 'concise':
              newText = await refineSummary(summary, originalContent, 'concise');
              newTitle = 'Summary (More Concise)';
              setMainResult({ title: newTitle, text: newText, type });
              setActiveTab('summary');
              break;
            case 'bullets':
              newText = await refineSummary(summary, originalContent, 'bullets');
              newTitle = 'Summary (Bullet Points)';
              setMainResult({ title: newTitle, text: newText, type });
              setActiveTab('summary');
              break;
            case 'child':
              newText = await explainToChild(originalContent);
              newTitle = 'Explained for a 5-year-old';
              setMainResult({ title: newTitle, text: newText, type });
               setActiveTab('summary');
              break;
            case 'questions':
              newText = await generateStudyQuestions(originalContent);
              newTitle = 'Study Questions';
              setInsightsResult({ title: newTitle, text: newText });
              setActiveTab('insights');
              break;
          }
        } catch (err) {
          console.error(`Failed to update content for type: ${type}`, err);
        } finally {
          setUpdatingContent(null);
        }
      };

    return (
        <div className="animate-fadeIn w-full bg-light-bg-secondary dark:bg-dark-bg-secondary rounded-lg shadow-lg border border-light-secondary dark:border-dark-secondary p-4 md:p-6">
            <header className="flex flex-col md:flex-row justify-between md:items-center mb-4 border-b border-light-secondary dark:border-dark-secondary pb-4">
                <div>
                    <p className="text-sm text-light-text-secondary dark:text-dark-text-secondary">Analysis complete for:</p>
                    <h2 className="text-xl font-serif font-bold truncate text-light-text dark:text-dark-text" title={sourceName}>{sourceName}</h2>
                </div>
                 <Button onClick={onReset} variant="ghost" className="mt-2 md:mt-0">{resetButtonText}</Button>
            </header>
            
            {/* Tab Navigation */}
            <div className="border-b border-light-secondary dark:border-dark-secondary mb-6">
                <div className="flex space-x-4">
                    {tabs.map((tab) => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            className={`flex items-center justify-center gap-2 px-1 py-3 text-sm md:text-base font-medium transition-colors border-b-2 ${
                                activeTab === tab.id
                                    ? 'border-light-primary dark:border-dark-primary text-light-primary dark:text-dark-primary'
                                    : 'border-transparent text-light-text-secondary dark:text-dark-text-secondary hover:text-light-text dark:hover:text-dark-text'
                            }`}
                        >
                            <Icon icon={tab.icon} className="w-5 h-5" />
                           <span className="hidden md:inline">{tab.label}</span>
                        </button>
                    ))}
                </div>
            </div>

            {/* Tab Content */}
            <div className="min-h-[500px]">
                {activeTab === 'summary' && (
                    <div className="animate-fadeIn">
                        <ResultCard 
                            title={mainResult.title} 
                            text={mainResult.text}
                            highlightWord={highlightedWord || undefined}
                            onAskAboutSelection={handleAskAboutSelection}
                        />
                        <div className="flex items-center justify-center gap-2 flex-wrap mt-4">
                            <Button variant="secondary" size="sm" onClick={() => handleContentUpdate('concise')} isLoading={updatingContent === 'concise'} disabled={updatingContent !== null}>
                                <Icon icon="Concise" className="mr-2 h-4 w-4" /> More Concise
                            </Button>
                            <Button variant="secondary" size="sm" onClick={() => handleContentUpdate('bullets')} isLoading={updatingContent === 'bullets'} disabled={updatingContent !== null}>
                                <Icon icon="Bullets" className="mr-2 h-4 w-4" /> Bullet Points
                            </Button>
                             <Button variant="secondary" size="sm" onClick={() => handleContentUpdate('child')} isLoading={updatingContent === 'child'} disabled={updatingContent !== null}>
                                <Icon icon="Child" className="mr-2 h-4 w-4" /> Explain to a 5-year-old
                            </Button>
                        </div>
                    </div>
                )}
                 {activeTab === 'insights' && (
                    <div className="animate-fadeIn">
                        <ResultCard title={insightsResult.title} text={insightsResult.text} icon="Lightbulb" />
                         <div className="flex items-center justify-center gap-2 flex-wrap mt-4">
                            <Button variant="secondary" size="sm" onClick={() => setInsightsResult({ title: 'Key Insights', text: keyInsights })}>
                                <Icon icon="Key" className="mr-2 h-4 w-4" /> Key Insights
                            </Button>
                            <Button variant="secondary" size="sm" onClick={() => handleContentUpdate('actions')} isLoading={updatingContent === 'actions'} disabled={updatingContent !== null}>
                                <Icon icon="ActionItems" className="mr-2 h-4 w-4" /> Find Action Items
                            </Button>
                            <Button variant="secondary" size="sm" onClick={() => handleContentUpdate('questions')} isLoading={updatingContent === 'questions'} disabled={updatingContent !== null}>
                                <Icon icon="Question" className="mr-2 h-4 w-4" /> Generate Study Questions
                            </Button>
                        </div>
                    </div>
                )}
                 {activeTab === 'visualize' && (
                     <div className="animate-fadeIn grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                             <h3 className="font-serif text-lg font-semibold mb-2 text-center text-light-text dark:text-dark-text">Interactive Word Cloud</h3>
                             <WordCloud text={originalContent} onWordClick={setHighlightedWord} />
                        </div>
                        <ContentStatistics 
                            sourceName={sourceName}
                            wordCount={contentStats.wordCount}
                            readingTime={contentStats.readingTime}
                        />
                    </div>
                )}
                {activeTab === 'chat' && chatInstance && (
                    <div className="animate-fadeIn h-[600px]">
                        <ChatWindow 
                            chatInstance={chatInstance} 
                            suggestedQuestions={suggestedQuestions} 
                            initialPrompt={promptForChat}
                        />
                    </div>
                )}
            </div>
        </div>
    );
};

export default ResultsDashboard;