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
      id: 'knowledge-check',
      botMessage: 'Ciao! 👋 Sono qui per aiutarti a capire come funzionano i Piani di Accumulo del Capitale.\n\nHai mai sentito parlare dei PAC?',
      options: [
        { id: 'mai-sentito', text: 'Mai sentito, cosa sono?' },
        { id: 'sentito-poco', text: 'Ne ho sentito parlare vagamente' },
        { id: 'conosco-teoria', text: 'Li conosco in teoria ma mai provati' }
      ]
    },
    {
      id: 'explanation',
      botMessage: {
        'mai-sentito': 'Perfetto! Ti spiego in parole semplici 📚\n\nUn PAC è come mettere da parte una piccola somma ogni mese in automatico, investendola gradualmente. Invece di investire tutto in una volta, lo fai poco alla volta.\n\nÈ come riempire un salvadanaio, ma più intelligente!',
        'sentito-poco': 'Ottimo! Approfondiamo insieme 🎯\n\nUn PAC funziona così: decidi di investire una somma fissa ogni mese (es. 100€). Il vantaggio? Non devi preoccuparti di "quando" investire - lo fai sempre, sia quando i mercati salgono che quando scendono.',
        'conosco-teoria': 'Capisco! Molti li conoscono ma non li hanno mai sperimentati 💡\n\nLa teoria è semplice: versamenti regolari che sfruttano le oscillazioni del mercato. Il bello è vedere come piccole somme crescono nel tempo grazie al "costo medio".'
      },
      options: [
        { id: 'interessante', text: 'Interessante, dimmi di più' },
        { id: 'vantaggi', text: 'Quali sono i vantaggi?' },
        { id: 'come-iniziare', text: 'Come si inizia?' }
      ]
    },
    {
      id: 'family-context',
      botMessage: 'Ecco il bello dei PAC! 🌟\n\nSono particolarmente utili per obiettivi a lungo termine. Ad esempio, molte famiglie li usano per:\n- Università dei figli\n- Prima casa\n- Viaggi studio\n\nHai figli o stai pianificando di averne?',
      options: [
        { id: 'ho-figli', text: 'Sì, ho figli' },
        { id: 'planifico', text: 'Stiamo pianificando' },
        { id: 'no-figli', text: 'No, ma mi interessa per me' }
      ]
    },
    {
      id: 'objectives',
      botMessage: {
        'ho-figli': 'Fantastico! 👨‍👩‍👧‍👦\n\nQuando i figli sono piccoli, abbiamo un grande vantaggio: il TEMPO. Un PAC di 15-18 anni può crescere molto prima che servano i soldi per l\'università.\n\nHai mai calcolato quanto potrebbe costare l\'università?',
        'planifico': 'Che bello! 🍼\n\nPianificare in anticipo è la scelta più intelligente. Iniziare un PAC prima che nascano ti dà 18+ anni di crescita potenziale.\n\nTi sei mai chiesto/a quanto investire ogni mese?',
        'no-figli': 'Va benissimo! 🎯\n\nI PAC funzionano per qualsiasi obiettivo a lungo termine: casa, pensione integrativa, viaggi importanti.\n\nHai un obiettivo particolare in mente?'
      },
      options: [
        { id: 'mai-calcolato', text: 'No, mai calcolato seriamente' },
        { id: 'idea-vaga', text: 'Ho un\'idea vaga' },
        { id: 'voglio-sapere', text: 'Sì, voglio sapere i numeri' }
      ]
    },
    {
      id: 'simulation-offer',
      botMessage: {
        'mai-calcolato': 'È normalissimo! 📊\n\nLa maggior parte delle famiglie non calcola mai questi costi. Ma sapere i numeri aiuta a pianificare meglio.\n\nVorresti provare un simulatore che ti mostra quanto mettere da parte ogni mese per diversi obiettivi?',
        'idea-vaga': 'Perfetto! Avere un\'idea è già un buon inizio 💪\n\nUn simulatore può aiutarti a trasformare quell\'idea vaga in un piano concreto con numeri reali.\n\nTi piacerebbe vedere alcune simulazioni?',
        'voglio-sapere': 'Ottima mentalità! 🎯\n\nConoscere i numeri è il primo passo per un piano solido. Ho preparato un simulatore gratuito che calcola diversi scenari.\n\nVuoi provarlo?'
      },
      isFinal: true
    }
  ];

  // Inizializza la conversazione
  useEffect(() => {
    if (!isStarted) {
      setIsStarted(true);
      setTimeout(() => {
        addBotMessage("Ciao! Sono qui per spiegarti come funzionano i Piani di Accumulo del Capitale (PAC).\n\nVuoi scoprire se possono essere utili per i tuoi obiettivi?");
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
    addUserMessage("Sì, spiegami!");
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
              Sì, spiegami! 📚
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
              📊 Prova il Simulatore PAC Educativo
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-4 text-sm">
              <div className="flex items-center justify-center text-slate-600">
                <span className="mr-2">🎓</span>
                Obiettivi università
              </div>
              <div className="flex items-center justify-center text-slate-600">
                <span className="mr-2">🏠</span>
                Prima casa
              </div>
              <div className="flex items-center justify-center text-slate-600">
                <span className="mr-2">✈️</span>
                Viaggi studio
              </div>
            </div>
            
            <button className="w-full bg-emerald-500 hover:bg-emerald-600 text-white font-semibold py-4 px-6 rounded-xl transition-all duration-200 transform hover:scale-105 mb-3">
              Esplora il Simulatore Gratuito
            </button>
            
            <p className="text-xs text-slate-500 mt-2">
              Solo a scopo educativo - Non è consulenza finanziaria
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
