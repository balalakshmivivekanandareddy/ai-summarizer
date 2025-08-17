
import React, { useState, useEffect } from 'react';
import { Icon } from './Icon';

interface ContentStatisticsProps {
    sourceName: string;
    wordCount: number;
    readingTime: number;
}

const useCountUp = (end: number, duration: number = 1500) => {
    const [count, setCount] = useState(0);

    useEffect(() => {
        let startTime: number | null = null;
        let animationFrameId: number;

        const animate = (timestamp: number) => {
            if (!startTime) startTime = timestamp;
            const progress = timestamp - startTime;
            const percentage = Math.min(progress / duration, 1);
            
            setCount(Math.floor(percentage * end));

            if (progress < duration) {
                animationFrameId = requestAnimationFrame(animate);
            }
        };

        animationFrameId = requestAnimationFrame(animate);

        return () => cancelAnimationFrame(animationFrameId);
    }, [end, duration]);

    return count;
};


const ContentStatistics: React.FC<ContentStatisticsProps> = ({ sourceName, wordCount, readingTime }) => {
    const animatedWordCount = useCountUp(wordCount);

    return (
        <div className="border border-light-secondary dark:border-dark-secondary rounded-lg p-4 bg-light-bg-secondary dark:bg-dark-bg-secondary shadow-sm">
            <h3 className="font-serif text-lg font-semibold mb-4 text-light-text dark:text-dark-text">Content Statistics</h3>
            <div className="space-y-4">
                <div className="flex justify-between items-center text-sm text-light-text-secondary dark:text-dark-text-secondary">
                    <span className="font-medium truncate" title={sourceName}>{sourceName}</span>
                </div>
                <div className="flex justify-between items-center">
                <div className="flex items-center gap-2 text-light-text dark:text-dark-text">
                    <Icon icon="FileText" className="text-light-primary dark:text-dark-primary" />
                    <span className="font-medium">Word Count</span>
                </div>
                <span className="font-bold text-lg text-light-text dark:text-dark-text">{animatedWordCount.toLocaleString()}</span>
                </div>
                <div className="flex justify-between items-center">
                <div className="flex items-center gap-2 text-light-text dark:text-dark-text">
                    <Icon icon="Clock" className="text-light-primary dark:text-dark-primary" />
                    <span className="font-medium">Reading Time</span>
                </div>
                <span className="font-bold text-lg text-light-text dark:text-dark-text">~{readingTime} min</span>
                </div>
            </div>
        </div>
    );
};

export default ContentStatistics;