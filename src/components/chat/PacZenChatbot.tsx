// src/components/chat/PacZenChatbot.tsx
import React, { useState, useEffect } from 'react';
import { X } from 'lucide-react';

interface ChatMessage {
  type: 'bot' | 'user';
  content: string;
  timestamp: Date;
}

interface ConversationStep {
  id: string;
  botMessage: string | { [key: string]: string };
  options?: { id: string; text: string }[];
  isFinal?: boolean;
}

interface PacZenChatbotProps {
  onClose?: () => void;
  className?: string;
}

export const PacZenChatbot: React.FC<PacZenChatbotProps> = ({ onClose, className = "" }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [currentStep, setCurrentStep] = useState(0);
  const [answers, setAnswers] = useState<{ [key: string]: string }>({});
  const [isTyping, setIsTyping] = useState(false);
  const [showOptions, setShowOptions] = useState(false);
  const [isStarted, setIsStarted] = useState(false);

  const conversationFlow: ConversationStep[] = [
    {
      id: 'hook',
      botMessage: 'Ciao! 👋 Sono il tuo assistente per gli investimenti.\n\nTi è mai capitato di guardare il tuo conto in banca e pensare: "Dovrei fare qualcosa di più con questi soldi"?',
      options: [
        { id: 'spesso', text: 'Spesso, ma non so come' },
        { id: 'qualche-volta', text: 'Qualche volta ci penso' },
        { id: 'raramente', text: 'Raramente, sono soddisfatto/a così' }
      ]
    },
    {
      id: 'agitazione',
      botMessage: {
        'spesso': 'Capisco perfettamente. È frustrante vedere i soldi fermi mentre l\'inflazione li erode piano piano, vero?',
        'qualche-volta': 'È normale. Ma sai cosa succede mentre "ci pensiamo"? I nostri soldi perdono valore ogni anno che passa.',
        'raramente': 'Rispetto la tua scelta. Ma se ti dicessi che anche lasciando tutto com\'è, i tuoi soldi stanno già "lavorando"... solo che lo fanno per le banche, non per te?'
      },
      options: [
        { id: 'si-vero', text: 'È proprio così' },
        { id: 'non-ci-pensavo', text: 'Non ci avevo mai pensato' },
        { id: 'interessante', text: 'Interessante...' }
      ]
    },
    {
      id: 'aspirazione',
      botMessage: 'Perfetto! 💡\n\nImmagina di poter guardare il tuo estratto conto tra 10 anni e vedere che quei soldi sono cresciuti da soli, senza stress o decisioni complicate.\n\nTi interesserebbe?',
      options: [
        { id: 'assolutamente-si', text: 'Assolutamente sì' },
        { id: 'dipende-da-come', text: 'Dipende da come' },
        { id: 'troppo-bello', text: 'Suona troppo bello per essere vero' }
      ]
    },
    {
      id: 'rivelazione',
      botMessage: {
        'assolutamente-si': 'La buona notizia è che non serve essere un esperto di finanza o avere migliaia di euro. 🎯\n\nBastano piccole somme regolari e il "pilota automatico" giusto.\n\nVuoi scoprire come?',
        'dipende-da-come': 'Giusto essere prudenti! 🤔\n\nTi dico solo questo: il metodo più semplice richiede 5 minuti per impostarlo e poi lavora da solo per anni.\n\nCurioso/a di sapere qual è?',
        'troppo-bello': 'Capisco il tuo scetticismo. 📊\n\nTi dico solo questo: chi ha iniziato 15 anni fa mettendo da parte 100€ al mese, oggi si ritrova con oltre 30.000€.\n\nMatematica, non magia. Vuoi vedere come?'
      },
      options: [
        { id: 'si-dimmi', text: 'Sì, dimmi di più' },
        { id: 'curioso-scettico', text: 'Sono curioso/a ma scettico/a' },
        { id: 'non-per-me', text: 'Non credo sia per me' }
      ]
    },
    {
      id: 'segmentazione',
      botMessage: 'Eccoti la risposta! ⚡\n\nSi chiama Piano di Accumulo Capitale (PAC). In pratica, investi una piccola somma fissa ogni mese in automatico.\n\nNiente stress, niente decisioni da prendere ogni giorno.\n\nQuanto ne sai di questo metodo?',
      options: [
        { id: 'mai-sentito', text: 'Mai sentito, ma mi incuriosisce' },
        { id: 'sentito-vagamente', text: 'Ne ho sentito parlare vagamente' },
        { id: 'conosco-non-provato', text: 'Lo conosco ma non l\'ho mai provato' }
      ]
    },
    {
      id: 'cta',
      botMessage: {
        'mai-sentito': 'Perfetto! 🚀\n\nHo creato un calcolatore gratuito che ti mostra esattamente quanto potresti accumulare con piccole somme mensili.\n\nVuoi provarlo?',
        'sentito-vagamente': 'Ottimo! 📈\n\nAllora ti piacerà il mio calcolatore gratuito: inserisci quanto puoi mettere da parte ogni mese e scopri quanto potresti avere tra 10-20 anni.\n\nInteressante, no?',
        'conosco-non-provato': 'Capisco perfettamente! 💪\n\nSpesso si rimanda perché non si sa da dove iniziare. Il mio calcolatore ti aiuta a vedere i numeri reali basati sulla tua situazione.\n\nVuoi dare un\'occhiata?'
      },
      isFinal: true
    }
  ];

  // Inizializza la conversazione
  useEffect(() => {
    if (!isStarted) {
      setIsStarted(true);
      setTimeout(() => {
        addBotMessage("Ciao! 👋 Sono il tuo assistente AI per gli investimenti.\n\nPosso aiutarti a capire se i PAC sono giusti per te con alcune domande veloci.\n\nIniziamo? 🚀");
      }, 500);
    }
  }, [isStarted]);

  const addBotMessage = (message: string, showOptionsAfter = false, delay = 1500) => {
    setIsTyping(true);
    
    setTimeout(() => {
      setMessages(prev => [...prev, { 
        type: 'bot', 
        content: message, 
        timestamp: new Date() 
      }]);
      setIsTyping(false);
      
      if (showOptionsAfter) {
        setTimeout(() => setShowOptions(true), 300);
      }
    }, delay);
  };

  const addUserMessage = (message: string) => {
    setMessages(prev => [...prev, { 
      type: 'user', 
      content: message, 
      timestamp: new Date() 
    }]);
  };

  const handleStart = () => {
    addUserMessage("Sì, iniziamo!");
    setShowOptions(false);
    
    setTimeout(() => {
      const firstQuestion = conversationFlow[0];
      addBotMessage(firstQuestion.botMessage as string, true);
    }, 500);
  };

  const handleAnswer = (optionId: string, optionText: string) => {
    addUserMessage(optionText);
    setShowOptions(false);
    
    const newAnswers = { ...answers, [conversationFlow[currentStep].id]: optionId };
    setAnswers(newAnswers);
    
    if (currentStep < conversationFlow.length - 1) {
      setTimeout(() => {
        const nextStep = currentStep + 1;
        const nextQuestion = conversationFlow[nextStep];
        let botMessage: string;
        
        if (typeof nextQuestion.botMessage === 'object') {
          const previousAnswers = Object.values(newAnswers);
          const relevantAnswer = previousAnswers[previousAnswers.length - 1];
          botMessage = nextQuestion.botMessage[relevantAnswer] || Object.values(nextQuestion.botMessage)[0];
        } else {
          botMessage = nextQuestion.botMessage;
        }
        
        setCurrentStep(nextStep);
        addBotMessage(botMessage, !nextQuestion.isFinal);
      }, 1000);
    }
  };

  const resetChat = () => {
    setMessages([]);
    setCurrentStep(0);
    setAnswers({});
    setShowOptions(false);
    setIsStarted(false);
  };

  const TypingIndicator = () => (
    <div className="flex items-start space-x-3 mb-4">
      <div className="w-8 h-8 bg-emerald-500 rounded-full flex items-center justify-center flex-shrink-0">
        <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
        </svg>
      </div>
      <div className="bg-slate-100 rounded-2xl rounded-tl-sm px-4 py-3 max-w-xs">
        <div className="flex space-x-1">
          <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce"></div>
          <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{animationDelay: '0.1s'}}></div>
          <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{animationDelay: '0.2s'}}></div>
        </div>
      </div>
    </div>
  );

  return (
    <div className={`w-full max-w-2xl mx-auto bg-white rounded-2xl shadow-lg my-8 overflow-hidden ${className}`}>
      {/* Header */}
      <div className="bg-gradient-to-r from-emerald-500 to-emerald-600 p-4">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center">
            <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
            </svg>
          </div>
          <div>
            <h3 className="text-white font-semibold">Pac-Zen Assistant</h3>
            <div className="flex items-center space-x-2">
              <div className="w-2 h-2 bg-green-300 rounded-full"></div>
              <span className="text-white/90 text-sm">Online</span>
            </div>
          </div>
          <div className="ml-auto flex space-x-2">
            <button 
              onClick={resetChat}
              className="text-white/80 hover:text-white p-1 rounded transition-colors"
              title="Riavvia chat"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
            </button>
            {onClose && (
              <button 
                onClick={onClose}
                className="text-white/80 hover:text-white p-1 rounded transition-colors"
                title="Chiudi chat"
              >
                <X className="w-5 h-5" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Chat Messages */}
      <div className="h-96 overflow-y-auto p-4 bg-slate-50">
        {messages.map((message, index) => (
          <div key={index} className={`mb-4 ${message.type === 'user' ? 'text-right' : 'text-left'}`}>
            <div className={`flex items-start space-x-3 ${message.type === 'user' ? 'flex-row-reverse space-x-reverse' : ''}`}>
              {message.type === 'bot' && (
                <div className="w-8 h-8 bg-emerald-500 rounded-full flex items-center justify-center flex-shrink-0">
                  <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                  </svg>
                </div>
              )}
              
              <div className={`max-w-xs lg:max-w-md px-4 py-3 rounded-2xl ${
                message.type === 'user' 
                  ? 'bg-emerald-500 text-white rounded-tr-sm' 
                  : 'bg-white rounded-tl-sm shadow-sm border'
              }`}>
                <div className={`text-sm ${message.type === 'user' ? 'text-white' : 'text-slate-800'}`}>
                  {message.content.split('\n').map((line, i) => (
                    <div key={i}>{line || <br />}</div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        ))}

        {isTyping && <TypingIndicator />}

        {/* Initial Start Button */}
        {messages.length === 1 && !isTyping && (
          <div className="text-center">
            <button
              onClick={handleStart}
              className="bg-emerald-500 hover:bg-emerald-600 text-white px-6 py-3 rounded-xl font-medium transition-all duration-200 transform hover:scale-105"
            >
              Sì, iniziamo! 🚀
            </button>
          </div>
        )}
      </div>

      {/* Options */}
      {showOptions && !conversationFlow[currentStep]?.isFinal && (
        <div className="p-4 bg-white border-t border-slate-200">
          <div className="space-y-2">
            {conversationFlow[currentStep]?.options?.map((option) => (
              <button
                key={option.id}
                onClick={() => handleAnswer(option.id, option.text)}
                className="w-full text-left p-3 border border-slate-200 rounded-xl hover:border-emerald-300 hover:bg-emerald-50 transition-all duration-200 text-sm"
              >
                {option.text}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Final CTA */}
      {showOptions && conversationFlow[currentStep]?.isFinal && (
        <div className="p-4 bg-gradient-to-br from-emerald-50 to-blue-50 border-t border-slate-200">
          <div className="text-center">
            <h4 className="text-lg font-semibold text-slate-800 mb-3">
              🎯 Prova il Calcolatore PAC Gratuito
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-4 text-sm">
              <div className="flex items-center justify-center text-slate-600">
                <span className="mr-2">💰</span>
                Quanto accumuli
              </div>
              <div className="flex items-center justify-center text-slate-600">
                <span className="mr-2">📊</span>
                Importo ideale
              </div>
              <div className="flex items-center justify-center text-slate-600">
                <span className="mr-2">⏰</span>
                Tempi obiettivo
              </div>
            </div>
            
            <button className="w-full bg-emerald-500 hover:bg-emerald-600 text-white font-semibold py-4 px-6 rounded-xl transition-all duration-200 transform hover:scale-105 mb-3">
              Calcola il mio PAC gratis
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
