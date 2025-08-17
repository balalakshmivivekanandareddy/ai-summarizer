
import React, { useState, useEffect, useRef } from 'react';
import { Icon } from './Icon';

interface ResultCardProps {
  title: string;
  text: string;
  icon?: any;
  highlightWord?: string;
  onAskAboutSelection?: (selectedText: string) => void;
}

const HighlightedText: React.FC<{ text: string; highlight?: string }> = ({ text, highlight }) => {
    if (!highlight || !text) {
      return <>{text}</>;
    }
    const parts = text.split(new RegExp(`(${highlight})`, 'gi'));
    return (
      <>
        {parts.map((part, i) =>
          part.toLowerCase() === highlight.toLowerCase() ? (
            <span key={i} className="bg-light-primary/20 dark:bg-dark-primary/20 rounded">{part}</span>
          ) : (
            part
          )
        )}
      </>
    );
  };

const ResultCard: React.FC<ResultCardProps> = ({ title, text, icon, highlightWord, onAskAboutSelection }) => {
  const [isCopied, setIsCopied] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [popover, setPopover] = useState<{ x: number; y: number; text: string } | null>(null);
  const textRef = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    // Clean up speech synthesis on component unmount
    return () => {
      if (window.speechSynthesis && window.speechSynthesis.speaking) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);
  
  // Close popover when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (popover && !(event.target as HTMLElement).closest('.ask-popover')) {
        setPopover(null);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [popover]);

  const handleMouseUp = () => {
    if (!onAskAboutSelection) return;
    const selection = window.getSelection();
    const selectedText = selection?.toString().trim();
    if (selectedText && textRef.current?.contains(selection.anchorNode)) {
        const range = selection.getRangeAt(0);
        const rect = range.getBoundingClientRect();
        setPopover({ x: rect.left + rect.width / 2, y: rect.top, text: selectedText });
    } else {
        setPopover(null);
    }
  };

  const handleAskClick = () => {
    if (popover && onAskAboutSelection) {
        onAskAboutSelection(popover.text);
    }
    setPopover(null);
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(text);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  const handleListen = () => {
    if (!window.speechSynthesis) {
      alert("Your browser does not support text-to-speech.");
      return;
    }
    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
    } else {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.onend = () => setIsSpeaking(false);
      utterance.onerror = () => setIsSpeaking(false);
      window.speechSynthesis.speak(utterance);
      setIsSpeaking(true);
    }
  };

  return (
    <div className="rounded-lg bg-light-bg-secondary dark:bg-dark-bg-secondary border border-light-secondary dark:border-dark-secondary shadow-sm p-4 h-full flex flex-col">
      <div className="flex justify-between items-center mb-2">
        <h3 className="flex items-center gap-2 font-serif text-lg font-semibold text-light-text dark:text-dark-text">
          {icon && <Icon icon={icon} className="text-light-primary dark:text-dark-primary" />}
          {title}
        </h3>
        <div className="flex items-center gap-1">
          <button
            onClick={handleListen}
            className="p-2 rounded-full text-light-text-secondary dark:text-dark-text-secondary hover:bg-light-secondary dark:hover:bg-dark-secondary transition-colors"
            title={isSpeaking ? "Stop Listening" : "Listen"}
          >
            <Icon icon="Listen" className={`w-5 h-5 ${isSpeaking ? "text-light-primary dark:text-dark-primary" : ""}`} />
          </button>
          <button
            onClick={handleCopy}
            className="p-2 rounded-full text-light-text-secondary dark:text-dark-text-secondary hover:bg-light-secondary dark:hover:bg-dark-secondary transition-colors"
            title="Copy to clipboard"
          >
            <Icon icon={isCopied ? "Check" : "Copy"} className={`w-5 h-5 ${isCopied ? "text-green-500" : ""}`} />
          </button>
        </div>
      </div>
      <div className="flex-grow overflow-y-auto pr-2 text-light-text-secondary dark:text-dark-text-secondary">
        <p className="whitespace-pre-wrap" ref={textRef} onMouseUp={handleMouseUp}>
          <HighlightedText text={text} highlight={highlightWord} />
        </p>
      </div>
      {popover && (
         <div 
            className="ask-popover fixed z-50 bg-dark-bg text-dark-text px-3 py-1.5 rounded-md shadow-lg text-sm flex items-center gap-2 animate-fadeIn border border-dark-secondary"
            style={{ top: `${popover.y - 40}px`, left: `${popover.x}px`, transform: 'translateX(-50%)' }}
         >
            <span>Ask AI about this</span>
            <button onClick={handleAskClick} className="bg-dark-primary p-1 rounded-full hover:bg-dark-primary-hover">
                <Icon icon="Send" className="w-4 h-4 text-white" />
            </button>
         </div>
      )}
    </div>
  );
};

export default ResultCard;