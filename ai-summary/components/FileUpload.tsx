
import React, { useState, useCallback } from 'react';
import { Icon } from './Icon';

// Configure pdf.js worker
// This is necessary for pdf.js to work in a web worker, preventing UI freezes
declare const pdfjsLib: any;
if (typeof pdfjsLib !== 'undefined') {
    pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js`;
}

interface FileUploadProps {
  onTextExtracted: (text: string, fileName: string) => void;
  setProcessingState: (state: 'extracting' | 'error', fileName?: string) => void;
}

const FileUpload: React.FC<FileUploadProps> = ({ onTextExtracted, setProcessingState }) => {
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const extractText = useCallback(async (file: File) => {
    if (file.type !== 'application/pdf') {
        setError('Invalid file type. Please upload a PDF.');
        return;
    }
    setError(null);
    setProcessingState('extracting', file.name);

    const reader = new FileReader();
    reader.onload = async (e) => {
        const typedArray = new Uint8Array(e.target?.result as ArrayBuffer);
        try {
            const pdf = await pdfjsLib.getDocument(typedArray).promise;
            let fullText = '';
            for (let i = 1; i <= pdf.numPages; i++) {
                const page = await pdf.getPage(i);
                const textContent = await page.getTextContent();
                const pageText = textContent.items.map((item: any) => item.str).join(' ');
                fullText += pageText + '\n';
            }
            onTextExtracted(fullText, file.name);
        } catch (err) {
            console.error('Error processing PDF:', err);
            setError('Could not process the PDF file. It may be corrupted or protected.');
            setProcessingState('error');
        }
    };
    reader.readAsArrayBuffer(file);
  }, [onTextExtracted, setProcessingState]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      extractText(e.target.files[0]);
    }
  };

  const handleDragEnter = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };
  
  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      extractText(e.dataTransfer.files[0]);
    }
  };
  
  return (
    <div className="w-full max-w-lg mx-auto">
        <div
            onDragEnter={handleDragEnter}
            onDragLeave={handleDragLeave}
            onDragOver={handleDragOver}
            onDrop={handleDrop}
            className={`flex flex-col items-center justify-center p-8 border-2 border-dashed rounded-lg transition-all duration-300 ${
            isDragging 
                ? 'border-light-primary dark:border-dark-primary bg-light-primary/10 dark:bg-dark-primary/10 scale-105' 
                : 'border-light-secondary dark:border-dark-secondary'
            }`}
        >
            <Icon icon="Upload" className="w-16 h-16 mb-4 text-light-text-secondary dark:text-dark-text-secondary" />
            <p className="mb-2 text-lg font-medium text-light-text dark:text-dark-text">Drag & drop your PDF here</p>
            <p className="text-sm text-light-text-secondary dark:text-dark-text-secondary mb-4">or</p>
            <label htmlFor="file-upload" className="cursor-pointer px-4 py-2 bg-light-primary text-white dark:bg-dark-primary rounded-lg hover:bg-light-primary-hover dark:hover:bg-dark-primary-hover transition-colors">
                Select a file
            </label>
            <input id="file-upload" type="file" className="hidden" accept=".pdf" onChange={handleFileChange} />
        </div>
        {error && <p className="mt-4 text-center text-red-500">{error}</p>}
        <p className="mt-4 text-xs text-center text-light-text-secondary dark:text-dark-text-secondary">
            Your file is processed on your device and never uploaded to our servers.
        </p>
    </div>
  );
};

export default FileUpload;