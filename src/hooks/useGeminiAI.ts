import { useState } from 'react';
import { GoogleGenerativeAI } from '@google/generative-ai';

export function useGeminiAI() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const generateCardDesign = async (prompt: string): Promise<string | null> => {
    setLoading(true);
    setError(null);
    
    try {
      const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
      if (!apiKey) {
        throw new Error('Gemini API key not found. Please check your .env file');
      }
      
      const genAI = new GoogleGenerativeAI(apiKey);
      const model = genAI.getGenerativeModel({ model: 'gemini-pro' });
      
      const enhancedPrompt = `Generate a beautiful invitation card design description based on: ${prompt}. 
      Include details about: colors, layout, typography, decorative elements, and overall theme.
      Make it elegant and professional.`;
      
      const result = await model.generateContent(enhancedPrompt);
      const response = await result.response;
      const text = response.text();
      
      return text;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to generate design');
      return null;
    } finally {
      setLoading(false);
    }
  };

  const enhanceCardText = async (text: string, style: 'formal' | 'casual' | 'religious'): Promise<string | null> => {
    setLoading(true);
    setError(null);
    
    try {
      const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
      if (!apiKey) {
        throw new Error('Gemini API key not found');
      }
      
      const genAI = new GoogleGenerativeAI(apiKey);
      const model = genAI.getGenerativeModel({ model: 'gemini-pro' });
      
      const prompt = `Rewrite this invitation text in a ${style} style:\n\n${text}`;
      const result = await model.generateContent(prompt);
      const response = await result.response;
      
      return response.text();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to enhance text');
      return null;
    } finally {
      setLoading(false);
    }
  };

  return {
    loading,
    error,
    generateCardDesign,
    enhanceCardText
  };
}