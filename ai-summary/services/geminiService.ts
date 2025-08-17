import { GoogleGenAI, Chat } from "@google/genai";
import { ChatMessage } from '../types';

// IMPORTANT: This check is a safeguard. The API key is expected to be
// set in the environment variables of the execution context.
if (!process.env.API_KEY) {
  throw new Error("API_KEY environment variable not set.");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
const model = 'gemini-2.5-flash';

export const generateSummary = async (text: string): Promise<string> => {
  try {
    const prompt = `Please provide a concise and comprehensive summary of the following text. The summary should capture the main points, key arguments, and any significant conclusions.\n\n---\n\n${text}`;
    const response = await ai.models.generateContent({
      model,
      contents: prompt,
    });
    return response.text;
  } catch (error) {
    console.error("Error generating summary:", error);
    return "Sorry, I was unable to generate a summary. Please try again.";
  }
};

export const generateKeyInsights = async (text: string): Promise<string> => {
    try {
      const prompt = `Analyze the following text and extract the 3 to 5 most critical, high-level takeaways. Present them as a bulleted list. These insights should be immediately understandable and represent the absolute core of the message.\n\n---\n\n${text}`;
      const response = await ai.models.generateContent({
        model,
        contents: prompt,
      });
      return response.text;
    } catch (error) {
      console.error("Error generating key insights:", error);
      return "- Could not generate insights.";
    }
  };

export const refineSummary = async (
  summary: string,
  originalContent: string,
  refinementType: 'concise' | 'bullets'
): Promise<string> => {
  try {
    let prompt = '';
    if (refinementType === 'concise') {
      prompt = `Rewrite the following summary to be even more concise, focusing only on the absolute most critical information. The original text is provided for context.\n\nOriginal Text:\n${originalContent}\n\nSummary to refine:\n${summary}`;
    } else {
      prompt = `Rewrite the following summary as a set of clear, well-structured bullet points. Each bullet point should represent a key takeaway. The original text is provided for context.\n\nOriginal Text:\n${originalContent}\n\nSummary to refine:\n${summary}`;
    }

    const response = await ai.models.generateContent({
      model,
      contents: prompt,
    });
    return response.text;
  } catch (error) {
    console.error("Error refining summary:", error);
    return "Sorry, I was unable to refine the summary. Please try again.";
  }
};

export const generateActionItems = async (text: string): Promise<string> => {
  try {
    const prompt = `Analyze the following text and extract a list of clear, actionable tasks or next steps mentioned within it. Focus on specific actions that someone should take. If no direct actions are mentioned, state that "No specific action items were found." Present the findings as a bulleted list.\n\n---\n\n${text}`;
    const response = await ai.models.generateContent({
      model,
      contents: prompt,
    });
    return response.text;
  } catch (error) {
    console.error("Error generating action items:", error);
    return "- Could not generate action items.";
  }
};

export const explainToChild = async (text: string): Promise<string> => {
    try {
      const prompt = `Explain the following text as if you were talking to a 5-year-old. Use very simple words, short sentences, and relatable analogies. Avoid complex terms.\n\n---\n\n${text}`;
      const response = await ai.models.generateContent({
        model,
        contents: prompt,
      });
      return response.text;
    } catch (error) {
      console.error("Error generating simple explanation:", error);
      return "Sorry, I couldn't simplify this right now.";
    }
  };
  
  export const generateStudyQuestions = async (text: string): Promise<string> => {
    try {
      const prompt = `Based on the following text, generate 3 to 5 insightful study questions that would help someone test their understanding of the material. Present them as a numbered list.\n\n---\n\n${text}`;
      const response = await ai.models.generateContent({
        model,
        contents: prompt,
      });
      return response.text;
    } catch (error) {
      console.error("Error generating study questions:", error);
      return "- Could not generate study questions.";
    }
  };

  export const generateSuggestedQuestions = async (text: string): Promise<string[]> => {
    try {
      const prompt = `Based on the following text, generate 3 short, relevant questions a user might want to ask to understand the content better. Return ONLY the questions, each on a new line. Do not number them or use bullet points.
      
      Example:
      What is the main takeaway?
      Can you explain X in more detail?
      Who was involved in this?

      ---

      ${text}`;
      const response = await ai.models.generateContent({
        model,
        contents: prompt,
      });
      return response.text.split('\n').filter(q => q.trim().length > 0);
    } catch (error) {
      console.error("Error generating suggested questions:", error);
      return ["What is the main conclusion?", "Can you elaborate on the first point?", "Are there any opposing views mentioned?"];
    }
  };


export const createChat = (context: string): Chat => {
  const systemInstruction = `You are an intelligent assistant designed to answer questions about a specific document. Your responses must be based *exclusively* on the information contained within the provided text. Do not use any external knowledge or make assumptions beyond what is written. If the answer cannot be found in the text, you must clearly state that the information is not available in the provided context. Be helpful, accurate, and stick to the source material.`;
  
  const chat = ai.chats.create({
    model: model,
    config: { systemInstruction },
    history: [
        {
            role: 'user',
            parts: [{text: `Here is the document I want to ask questions about:\n\n---\n\n${context}`}]
        },
        {
            role: 'model',
            parts: [{text: "Great, I have read the document. I am ready to answer your questions based solely on its content. What would you like to know?"}]
        }
    ]
  });
  return chat;
};