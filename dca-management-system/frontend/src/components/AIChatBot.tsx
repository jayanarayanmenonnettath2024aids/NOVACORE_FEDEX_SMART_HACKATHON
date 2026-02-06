import { useState, useRef, useEffect } from 'react';
import { Iphone16Pro } from './Iphone16Pro';
import { MessageCircle, X, Send, Loader2, Bot, User } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import RippleLoader from './ui/RippleLoader';

interface Message {
    role: 'user' | 'assistant';
    content: string;
}

// User provided OpenAI Key - Moved to Backend
// const API_KEY = process.env.VITE_OPENAI_API_KEY;

import api from '../lib/api'; // Use the configured axios instance

export default function AIChatBot() {
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState<Message[]>([
        { role: 'assistant', content: 'Hello! I am your AI assistant. How can I help you today?' }
    ]);
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const scrollRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    }, [messages]);

    const handleSend = async () => {
        if (!input.trim()) return;

        const userMessage = { role: 'user' as const, content: input };
        setMessages(prev => [...prev, userMessage]);
        setInput('');
        setIsLoading(true);

        try {
            // Using backend proxy
            const response = await api.post('/chat', {
                messages: [
                    { role: "system", content: "You are a helpful AI assistant for the DCA Management System." },
                    ...messages.map(m => ({ role: m.role, content: m.content })),
                    { role: userMessage.role, content: userMessage.content }
                ]
            });

            const data = response.data;

            if (data.choices && data.choices.length > 0) {
                const aiMessage = { role: 'assistant' as const, content: data.choices[0].message.content };
                setMessages(prev => [...prev, aiMessage]);
            } else {
                console.error("API Error:", data);
                const errorMessage = data.message || "Sorry, I encountered an error. Please try again.";
                setMessages(prev => [...prev, { role: 'assistant', content: `Error: ${errorMessage}` }]);
            }

        } catch (error: any) {
            console.error("Network Error:", error);
            const msg = error.response?.data?.message || "Network error. Please check your connection.";
            setMessages(prev => [...prev, { role: 'assistant', content: msg }]);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end">
            <style>{`
                /* Sleek Scrollbar */
                .custom-scrollbar::-webkit-scrollbar {
                    width: 4px;
                }
                .custom-scrollbar::-webkit-scrollbar-track {
                    background: transparent;
                }
                .custom-scrollbar::-webkit-scrollbar-thumb {
                    background: rgba(0, 0, 0, 0.1);
                    border-radius: 10px;
                }
                .custom-scrollbar::-webkit-scrollbar-thumb:hover {
                    background: rgba(0, 0, 0, 0.2);
                }
            `}</style>
            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0, y: 20, scale: 0.9 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 20, scale: 0.9 }}
                        className="mb-4 origin-bottom-right"
                    >
                        <Iphone16Pro
                            width={380} // Increased width
                            height={700} // Slightly increased height to maintain aspect ratio
                            // frameColor default (Silver/Light)
                            screenRadius={50}
                            statusBarColor="black" // Light Top -> Black Text
                        >
                            <div className="flex flex-col h-full bg-slate-900 text-white font-sans">
                                {/* Header - Light Theme */}
                                <div className="pt-14 pb-4 px-5 bg-white/90 backdrop-blur-xl border-b border-white/10 flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center shadow-lg shadow-indigo-500/20">
                                        <Bot className="w-6 h-6 text-white" />
                                    </div>
                                    <div>
                                        <h3 className="font-bold text-sm tracking-wide text-slate-900">AI Assistant</h3>
                                        <p className="text-[10px] text-slate-500 flex items-center gap-1.5 font-medium">
                                            <span className="relative flex h-2 w-2">
                                                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-500 opacity-75"></span>
                                                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                                            </span>
                                            Online
                                        </p>
                                    </div>
                                    <button
                                        onClick={() => setIsOpen(false)}
                                        className="ml-auto p-2 hover:bg-slate-200/50 rounded-full transition-colors duration-200"
                                    >
                                        <X className="w-5 h-5 text-slate-900" />
                                    </button>
                                </div>

                                {/* Messages */}
                                <div
                                    className="flex-1 overflow-y-auto p-4 space-y-5 custom-scrollbar"
                                    ref={scrollRef}
                                >
                                    {messages.map((msg, index) => (
                                        <div
                                            key={index}
                                            className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}
                                        >
                                            <div className={`
                                                w-8 h-8 rounded-full flex items-center justify-center shrink-0 shadow-sm
                                                ${msg.role === 'user' ? 'bg-slate-700' : 'bg-gradient-to-br from-indigo-500 to-violet-600'}
                                            `}>
                                                {msg.role === 'user' ? <User className="w-4 h-4 text-slate-200" /> : <Bot className="w-4 h-4 text-white" />}
                                            </div>
                                            <div className={`
                                                max-w-[80%] rounded-2xl px-4 py-3 text-[13px] leading-relaxed shadow-sm
                                                ${msg.role === 'user'
                                                    ? 'bg-indigo-600 text-white rounded-br-none'
                                                    : 'bg-slate-800 text-slate-100 rounded-bl-none border border-slate-700/50'}
                                            `}>
                                                {msg.content}
                                            </div>
                                        </div>
                                    ))}
                                    {isLoading && (
                                        <div className="flex gap-3">
                                            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center shrink-0">
                                                <Bot className="w-4 h-4 text-white" />
                                            </div>
                                            <div className="bg-slate-800 rounded-2xl rounded-bl-none p-3 flex items-center justify-center border border-slate-700/50">
                                                <RippleLoader size={60} duration={1.5} logoColor="#818cf8" icon={<Bot />} />
                                            </div>
                                        </div>
                                    )}
                                </div>

                                {/* Input */}
                                <div className="p-4 bg-slate-900/90 backdrop-blur-md pt-2 pb-8">
                                    <form
                                        onSubmit={(e) => { e.preventDefault(); handleSend(); }}
                                        className="relative flex items-center group"
                                    >
                                        <input
                                            type="text"
                                            value={input}
                                            onChange={(e) => setInput(e.target.value)}
                                            placeholder="Ask anything..."
                                            className="w-full bg-slate-800/80 border border-slate-700 rounded-full py-3.5 pl-5 pr-12 text-sm text-white focus:outline-none focus:border-indigo-500/50 focus:ring-2 focus:ring-indigo-500/20 transition-all placeholder:text-slate-500 shadow-inner"
                                        />
                                        <button
                                            type="submit"
                                            disabled={!input.trim() || isLoading}
                                            className="absolute right-2 p-2 bg-indigo-600 rounded-full text-white hover:bg-indigo-500 disabled:opacity-50 disabled:hover:bg-indigo-600 transition-all shadow-md hover:shadow-indigo-500/25 active:scale-95"
                                        >
                                            <Send className="w-4 h-4" />
                                        </button>
                                    </form>
                                </div>
                            </div>
                        </Iphone16Pro>
                    </motion.div>
                )}
            </AnimatePresence>

            {!isOpen && (
                <button
                    onClick={() => setIsOpen(true)}
                    className="w-14 h-14 bg-indigo-600 rounded-full shadow-lg shadow-indigo-600/30 flex items-center justify-center text-white hover:bg-indigo-500 hover:scale-110 active:scale-95 transition-all duration-300 group"
                >
                    <MessageCircle className="w-7 h-7 group-hover:rotate-12 transition-transform duration-300" />
                </button>
            )}
        </div>
    );
}
