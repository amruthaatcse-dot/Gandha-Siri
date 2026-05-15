import { useState } from 'react';
import { Send, Bot, User, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { getAIResponse } from '../services/geminiService';
import { cn } from '../lib/utils';

export function AIChatbot() {
  const [messages, setMessages] = useState<{ role: 'user' | 'bot', text: string }[]>([
    { role: 'bot', text: 'Namaste! I am Gandha-Siri AI. How can I help you today with your sandalwood plantation?' }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSend = async () => {
    if (!input.trim() || loading) return;

    const userMessage = input.trim();
    setMessages(prev => [...prev, { role: 'user', text: userMessage }]);
    setInput('');
    setLoading(true);

    const response = await getAIResponse(userMessage);
    setMessages(prev => [...prev, { role: 'bot', text: response }]);
    setLoading(false);
  };

  return (
    <div className="flex flex-col h-full max-h-[600px] bg-white rounded-3xl overflow-hidden border border-border-nature shadow-xl">
      <div className="bg-forest-dark p-5 text-white flex items-center justify-between shadow-lg relative overflow-hidden">
        <div className="absolute top-0 right-0 w-24 h-24 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2" />
        <div className="flex items-center gap-3 relative z-10">
          <div className="bg-sandal p-1.5 rounded-lg">
            <Bot className="w-5 h-5 text-forest-dark" />
          </div>
          <div>
            <h3 className="font-bold text-sm tracking-tight">Gemini AI Assistant</h3>
            <p className="text-[10px] text-white/60 font-bold uppercase tracking-widest">Active Insight</p>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-5 space-y-4 bg-cream/20">
        {messages.map((m, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className={cn(
              "flex gap-3 max-w-[90%]",
              m.role === 'user' ? "ml-auto flex-row-reverse" : ""
            )}
          >
            <div className={cn(
              "p-2 rounded-xl h-8 w-8 flex items-center justify-center shrink-0 shadow-sm border",
              m.role === 'user' ? "bg-sandal/20 border-sandal/20 text-sandal" : "bg-forest-dark/10 border-forest-dark/10 text-forest-dark"
            )}>
              {m.role === 'user' ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
            </div>
            <div className={cn(
              "p-3 rounded-2xl text-[13px] leading-relaxed shadow-sm font-medium",
              m.role === 'user' ? "bg-forest text-white" : "bg-white text-forest-dark border border-border-nature/50"
            )}>
              {m.text}
            </div>
          </motion.div>
        ))}
        {loading && (
          <div className="flex gap-3">
             <div className="p-2 rounded-xl h-8 w-8 bg-forest-dark/10 flex items-center justify-center border border-forest-dark/10">
               <Loader2 className="w-4 h-4 animate-spin text-forest-dark" />
             </div>
             <div className="p-3 rounded-2xl bg-white text-forest-dark text-[13px] shadow-sm font-medium border border-border-nature/50 italic">
               Gemini is thinking...
             </div>
          </div>
        )}
      </div>

      <div className="p-4 border-t border-border-nature bg-white">
        <form 
          onSubmit={(e) => { e.preventDefault(); handleSend(); }}
          className="flex gap-2"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask Gandha-Siri AI..."
            className="flex-1 bg-cream/50 border border-border-nature rounded-xl px-4 py-3 text-xs focus:outline-none focus:ring-2 focus:ring-forest/20 font-medium placeholder:text-earth/50"
          />
          <button 
            type="submit"
            disabled={loading}
            className="bg-forest text-white px-4 rounded-xl disabled:opacity-50 shadow-md active:scale-95 transition-all"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
