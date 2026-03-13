import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ShieldCheck, Send, CheckCircle2, ChevronRight, Download, AlertCircle, Bot } from 'lucide-react';
import { cn } from '../utils/cn';
import { Message, Action } from '../types';

interface ChatPaneProps {
  messages: Message[];
  actions: Action[];
  isInputEnabled: boolean;
  onSendMessage: (text: string) => void;
  onDownload?: () => void;
  classicMode?: boolean;
}

export function ChatPane({ messages, actions, isInputEnabled, onSendMessage, onDownload, classicMode }: ChatPaneProps) {
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [inputValue, setInputValue] = useState('');
  const [error, setError] = useState('');

  // Classic mode form state
  const [classicForm, setClassicForm] = useState({ name: '', email: '', message: '' });
  const [classicErrors, setClassicErrors] = useState({ name: '', email: '', message: '' });
  const [classicSubmitted, setClassicSubmitted] = useState(false);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, actions, error]);

  const formatSSN = (val: string) => {
    const cleaned = ('' + val).replace(/\D/g, '');
    const match = cleaned.match(/^(\d{0,3})(\d{0,2})(\d{0,4})$/);
    if (match) {
      return !match[2] ? match[1] : `${match[1]}-${match[2]}${match[3] ? `-${match[3]}` : ''}`;
    }
    return val;
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const formatted = formatSSN(e.target.value);
    setInputValue(formatted);
    if (error) setError('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (inputValue.trim() && isInputEnabled) {
      // Robust SSN Validation
      // Cannot start with 000, 666, or 900-999
      // Middle two digits cannot be 00
      // Last four digits cannot be 0000
      const ssnRegex = /^(?!000|666|9\d{2})\d{3}-(?!00)\d{2}-(?!0000)\d{4}$/;
      if (!ssnRegex.test(inputValue)) {
        setError('Invalid SSN. Please enter a valid 9-digit Social Security Number.');
        return;
      }
      
      onSendMessage(inputValue.trim());
      setInputValue('');
      setError('');
    }
  };

  const handleClassicSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    let isValid = true;
    const errors = { name: '', email: '', message: '' };

    // Name validation: At least 2 characters, letters, spaces, hyphens, apostrophes
    if (!/^[a-zA-Z\s\-']{2,50}$/.test(classicForm.name.trim())) {
      errors.name = 'Please enter a valid full name (letters only).';
      isValid = false;
    }

    // Email validation: standard regex
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(classicForm.email.trim())) {
      errors.email = 'Please enter a valid email address.';
      isValid = false;
    }

    // Message validation: At least 10 characters
    if (classicForm.message.trim().length < 10) {
      errors.message = 'Message must be at least 10 characters long.';
      isValid = false;
    }

    setClassicErrors(errors);

    if (isValid) {
      setClassicSubmitted(true);
      // In a real app, send data to backend here
    }
  };

  if (classicMode) {
    if (classicSubmitted) {
      return (
        <div id="chat-pane" className="flex flex-col h-full bg-white border-r border-slate-200 p-8 items-center justify-center text-center">
          <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mb-4">
            <CheckCircle2 size={32} />
          </div>
          <h2 className="text-2xl font-bold text-navy-900 mb-2">Request Received</h2>
          <p className="text-slate-600">Thank you, {classicForm.name}. An advisor will contact you shortly at {classicForm.email}.</p>
          <button 
            onClick={() => { setClassicSubmitted(false); setClassicForm({ name: '', email: '', message: '' }); }}
            className="mt-8 text-navy-600 font-medium hover:underline"
          >
            Submit another request
          </button>
        </div>
      );
    }

    return (
      <div id="chat-pane" className="flex flex-col h-full bg-white border-r border-slate-200 p-8 overflow-y-auto">
        <div className="mb-8 mt-4">
          <h2 className="text-2xl font-bold text-navy-900 mb-2">Talk to an Advisor</h2>
          <p className="text-slate-600">Fill out the form below and one of our human advisors will contact you shortly.</p>
        </div>
        <form onSubmit={handleClassicSubmit} className="space-y-6 max-w-md">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Full Name</label>
            <input 
              type="text" 
              value={classicForm.name}
              onChange={(e) => { setClassicForm({...classicForm, name: e.target.value}); if (classicErrors.name) setClassicErrors({...classicErrors, name: ''}); }}
              className={cn(
                "w-full border rounded-md p-3 focus:ring-1 focus:outline-none transition-colors",
                classicErrors.name ? "border-red-300 focus:border-red-500 focus:ring-red-500 bg-red-50" : "border-slate-300 focus:ring-navy-500 focus:border-navy-500"
              )} 
              placeholder="John Doe" 
            />
            {classicErrors.name && <p className="text-red-600 text-xs mt-1.5 flex items-center"><AlertCircle size={12} className="mr-1" />{classicErrors.name}</p>}
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Email</label>
            <input 
              type="email" 
              value={classicForm.email}
              onChange={(e) => { setClassicForm({...classicForm, email: e.target.value}); if (classicErrors.email) setClassicErrors({...classicErrors, email: ''}); }}
              className={cn(
                "w-full border rounded-md p-3 focus:ring-1 focus:outline-none transition-colors",
                classicErrors.email ? "border-red-300 focus:border-red-500 focus:ring-red-500 bg-red-50" : "border-slate-300 focus:ring-navy-500 focus:border-navy-500"
              )} 
              placeholder="john@example.com" 
            />
            {classicErrors.email && <p className="text-red-600 text-xs mt-1.5 flex items-center"><AlertCircle size={12} className="mr-1" />{classicErrors.email}</p>}
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Message</label>
            <textarea 
              value={classicForm.message}
              onChange={(e) => { setClassicForm({...classicForm, message: e.target.value}); if (classicErrors.message) setClassicErrors({...classicErrors, message: ''}); }}
              className={cn(
                "w-full border rounded-md p-3 h-32 focus:ring-1 focus:outline-none transition-colors resize-none",
                classicErrors.message ? "border-red-300 focus:border-red-500 focus:ring-red-500 bg-red-50" : "border-slate-300 focus:ring-navy-500 focus:border-navy-500"
              )} 
              placeholder="How can we help you?"
            ></textarea>
            {classicErrors.message && <p className="text-red-600 text-xs mt-1.5 flex items-center"><AlertCircle size={12} className="mr-1" />{classicErrors.message}</p>}
          </div>
          <button type="submit" className="w-full bg-navy-900 text-white font-medium py-3 rounded-md hover:bg-navy-800 transition-colors">
            Request Callback
          </button>
        </form>
      </div>
    );
  }

  return (
    <div id="chat-pane" className="flex flex-col h-full bg-white border-r border-slate-200">
      {/* Header */}
      <div className="flex items-center px-6 py-4 border-b border-slate-100 bg-white/80 backdrop-blur-sm sticky top-0 z-10">
        <div className="w-10 h-10 rounded-full bg-navy-900 flex items-center justify-center text-white mr-4 shadow-sm">
          <Bot size={20} />
        </div>
        <div>
          <h2 className="font-semibold text-navy-900 text-lg">AFM Service Agent</h2>
          <div className="flex items-center text-xs text-emerald-600 font-medium">
            <span className="w-2 h-2 rounded-full bg-emerald-500 mr-1.5 animate-pulse"></span>
            Secure Session Active
          </div>
        </div>
        {onDownload && (
          <button 
            onClick={onDownload}
            className="ml-auto flex items-center text-sm font-medium text-navy-900 bg-slate-100 hover:bg-slate-200 px-3 py-1.5 rounded-md transition-colors"
          >
            <Download size={16} className="mr-1.5" />
            Download PDF
          </button>
        )}
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-slate-50/50">
        <AnimatePresence initial={false}>
          {messages.map((msg) => (
            <motion.div
              key={msg.id}
              initial={{ opacity: 0, y: 10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.3, ease: 'easeOut' }}
              className={cn(
                "flex max-w-[85%]",
                msg.sender === 'user' ? "ml-auto justify-end" : ""
              )}
            >
              {msg.sender === 'agent' && (
                <div className="w-8 h-8 rounded-full bg-navy-800 flex-shrink-0 flex items-center justify-center text-white mr-3 mt-1 shadow-sm">
                  <Bot size={14} />
                </div>
              )}
              
              <div
                className={cn(
                  "px-4 py-3 rounded-2xl text-[15px] leading-relaxed shadow-sm",
                  msg.sender === 'user'
                    ? "bg-navy-900 text-white rounded-tr-sm"
                    : "bg-white border border-slate-100 text-slate-700 rounded-tl-sm"
                )}
              >
                {msg.text}
              </div>
            </motion.div>
          ))}
        </AnimatePresence>

        {/* Action Area */}
        {actions.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col gap-3 ml-11 max-w-[85%]"
          >
            {actions.map((action) => (
              <button
                key={action.id}
                onClick={action.onClick}
                className={cn(
                  "flex items-center justify-between w-full px-5 py-3.5 rounded-xl font-medium transition-all shadow-sm group",
                  action.primary
                    ? "bg-navy-900 text-white hover:bg-navy-800 shadow-md shadow-navy-900/20"
                    : "bg-white border-2 border-navy-900 text-navy-900 hover:bg-navy-50"
                )}
              >
                <span className="flex items-center">
                  {action.primary ? (
                    <Send size={16} className="mr-2 group-hover:translate-x-1 transition-transform" />
                  ) : (
                    <CheckCircle2 size={18} className="mr-2 text-emerald-600" />
                  )}
                  {action.label}
                </span>
                {!action.primary && (
                  <ChevronRight size={18} className="text-slate-400 group-hover:text-navy-900 transition-colors" />
                )}
              </button>
            ))}
          </motion.div>
        )}
        
        <div ref={messagesEndRef} className="h-4" />
      </div>

      {/* Input Area */}
      <div className="p-4 bg-white border-t border-slate-100">
        <AnimatePresence>
          {error && (
            <motion.div 
              initial={{ opacity: 0, y: 10, height: 0 }}
              animate={{ opacity: 1, y: 0, height: 'auto' }}
              exit={{ opacity: 0, y: 10, height: 0 }}
              className="mb-3 flex items-center text-sm text-red-600 bg-red-50 p-2 rounded-md border border-red-100"
            >
              <AlertCircle size={16} className="mr-2 flex-shrink-0" />
              {error}
            </motion.div>
          )}
        </AnimatePresence>
        <form onSubmit={handleSubmit} className="relative">
          <input
            type="text"
            value={inputValue}
            onChange={handleInputChange}
            placeholder={isInputEnabled ? "Enter your SSN (e.g., ***-**-1234)..." : "Select an option above..."}
            disabled={!isInputEnabled}
            maxLength={11}
            className={cn(
              "w-full border rounded-full py-3 pl-5 pr-12 text-sm focus:outline-none transition-colors",
              isInputEnabled 
                ? error ? "bg-red-50 border-red-300 focus:border-red-500 focus:ring-1 focus:ring-red-500 text-slate-800" : "bg-white border-slate-300 focus:border-navy-900 focus:ring-1 focus:ring-navy-900 text-slate-800" 
                : "bg-slate-50 border-slate-200 text-slate-500 cursor-not-allowed"
            )}
          />
          <button 
            type="submit"
            disabled={!isInputEnabled || !inputValue.trim()} 
            className={cn(
              "absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 flex items-center justify-center rounded-full transition-colors",
              isInputEnabled && inputValue.trim()
                ? "bg-navy-900 text-white hover:bg-navy-800"
                : "bg-slate-200 text-slate-400 cursor-not-allowed"
            )}
          >
            <Send size={14} className="ml-0.5" />
          </button>
        </form>
      </div>
    </div>
  );
}
