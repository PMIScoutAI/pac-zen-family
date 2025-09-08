import { useState, useEffect } from 'react';
import { ZenQuote, getRandomQuote } from '../data/quotes';

export const useQuoteRotation = (intervalMs: number = 10000) => {
  const [currentQuote, setCurrentQuote] = useState<ZenQuote>(getRandomQuote());

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentQuote(getRandomQuote());
    }, intervalMs);

    return () => clearInterval(interval);
  }, [intervalMs]);

  const nextQuote = () => {
    setCurrentQuote(getRandomQuote());
  };

  return { currentQuote, nextQuote };
};