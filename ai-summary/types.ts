
export enum Theme {
  Light = 'light',
  Dark = 'dark',
}

export enum ModalType {
  None,
  Document,
  Video,
  Url,
  Audio,
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
}

export interface AnalysisHistoryItem {
  id: string;
  type: 'Document' | 'Video' | 'Url' | 'Audio';
  sourceName: string;
  summary: string;
  keyInsights: string;
  extractedText: string;
  date: string;
}