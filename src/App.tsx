import React, { useState, useEffect, useRef } from 'react';
import { Sparkles, MessageSquare } from 'lucide-react';
import html2pdf from 'html2pdf.js';
import { cn } from './utils/cn';
import { ChatPane } from './components/ChatPane';
import { DocumentPane } from './components/DocumentPane';
import { DocType, Message, Action } from './types';

type FlowStep = 'INIT' | 'SELECT_FORM' | 'AWAITING_SSN' | 'FETCHING' | 'CONFIRM_DELTA' | 'AWAITING_SIGNATURE' | 'EDITING' | 'DONE';

const FORM_OPTIONS: { id: DocType; label: string; deltaQuestion: string; deltaConfirm: string }[] = [
  { 
    id: 'IAA', 
    label: 'New Advisory Agreement',
    deltaQuestion: "First, given the aggressive growth strategy of this mandate, do you confirm your risk tolerance is set to 'High/Aggressive'?",
    deltaConfirm: "Confirm High/Aggressive"
  },
  { 
    id: 'IRA', 
    label: 'Open an IRA',
    deltaQuestion: "For this IRA, are you making a contribution for the current tax year (2026)?",
    deltaConfirm: "Yes, 2026 Tax Year"
  },
  { 
    id: 'WIRE', 
    label: 'Wire Transfer',
    deltaQuestion: "Please confirm the authorized transfer amount is exactly $50,000.00 USD to 'Acme Corp Escrow'.",
    deltaConfirm: "Confirm $50,000.00"
  },
  { 
    id: 'BENEFICIARY', 
    label: 'Update Beneficiaries',
    deltaQuestion: "Do you confirm 'Jane E. Sterling' as the 100% Primary Beneficiary for this account?",
    deltaConfirm: "Confirm Jane E. Sterling"
  },
  { 
    id: 'MARGIN', 
    label: 'Margin/Options Application',
    deltaQuestion: "Do you confirm your requested margin limit is $100,000 based on your stated liquid net worth?",
    deltaConfirm: "Confirm $100,000 Limit"
  },
  {
    id: 'PRIVATE_WEALTH',
    label: 'Private Wealth Onboarding',
    deltaQuestion: "Based on your profile, do you confirm your stated liquid net worth exceeds $5,000,000 and you qualify as an Accredited Investor?",
    deltaConfirm: "Confirm Accredited Status"
  }
];

export default function App() {
  const [step, setStep] = useState<FlowStep>('INIT');
  const [messages, setMessages] = useState<Message[]>([]);
  const [docType, setDocType] = useState<DocType | null>(null);
  const [ssn, setSsn] = useState<string>('');
  const [deltaConfirmed, setDeltaConfirmed] = useState(false);
  const [signed, setSigned] = useState(false);
  const [classicMode, setClassicMode] = useState(false);

  const addMessage = (sender: 'agent' | 'user', text: string) => {
    setMessages(prev => [...prev, { id: `msg-${Date.now()}-${Math.random()}`, sender, text }]);
  };

  // Initial Greeting
  useEffect(() => {
    if (step === 'INIT') {
      setTimeout(() => {
        addMessage('agent', "Welcome to AFM Asset Management. How can I help you today?");
        setStep('SELECT_FORM');
      }, 500);
    }
  }, [step]);

  const handleFormSelect = (selectedDocType: DocType) => {
    const option = FORM_OPTIONS.find(o => o.id === selectedDocType)!;
    addMessage('user', option.label);
    setDocType(selectedDocType);
    setStep('AWAITING_SSN');

    setTimeout(() => {
      addMessage('agent', `I can help you with the ${option.label}. To securely retrieve your profile and pre-fill the paperwork, please enter your 9-digit SSN.`);
    }, 1000);
  };

  const handleSSNSubmit = (inputSsn: string) => {
    addMessage('user', `***-**-${inputSsn.slice(-4) || 'XXXX'}`);
    setStep('FETCHING');

    setTimeout(() => {
      addMessage('agent', "Thank you. Securely pulling your records from our database...");
      
      setTimeout(() => {
        setSsn(inputSsn); // This triggers the document pre-fill
        const option = FORM_OPTIONS.find(o => o.id === docType)!;
        addMessage('agent', `I've successfully populated your basic information. ${option.deltaQuestion}`);
        setStep('CONFIRM_DELTA');
      }, 1500);
    }, 1000);
  };

  const handleDeltaConfirm = () => {
    const option = FORM_OPTIONS.find(o => o.id === docType)!;
    addMessage('user', option.deltaConfirm);
    setDeltaConfirmed(true);
    setStep('AWAITING_SIGNATURE');

    setTimeout(() => {
      addMessage('agent', "Perfect. I've updated the document. Please review the completed form on the right and provide your digital signature to execute.");
    }, 1000);
  };

  const handleEdit = () => {
    addMessage('user', "I need to edit some information.");
    setStep('EDITING');

    setTimeout(() => {
      addMessage('agent', "No problem. I've unlocked the document. Please make your changes directly on the form to the right, then click 'Save Changes' when you're done.");
    }, 1000);
  };

  const handleSaveEdit = () => {
    addMessage('user', "Save Changes");
    setStep('AWAITING_SIGNATURE');

    setTimeout(() => {
      addMessage('agent', "Changes saved. Please review the updated document and provide your digital signature to execute.");
    }, 1000);
  };

  const handleSign = () => {
    addMessage('user', "Sign & Execute Document");
    setSigned(true);
    setStep('DONE');

    setTimeout(() => {
      addMessage('agent', "Thank you. Your document has been successfully executed and securely stored. You can download a PDF copy using the button in the header.");
    }, 1500);
  };

  const documentRef = useRef<HTMLDivElement>(null);

  const handleDownload = () => {
    if (!documentRef.current) return;
    
    // Create a clone to manipulate for PDF generation
    const element = documentRef.current.cloneNode(true) as HTMLElement;
    
    // Bypass color stamping/oklab issues by forcing standard colors on the clone
    // This is a workaround for html2canvas failing on modern CSS color functions
    const allElements = element.querySelectorAll('*');
    allElements.forEach((el: any) => {
      if (el.style) {
        el.style.setProperty('color', '#000000', 'important');
        // Only override background if it has a background class
        if (el.className && typeof el.className === 'string' && el.className.includes('bg-')) {
          el.style.setProperty('background-color', '#ffffff', 'important');
        } else {
          el.style.setProperty('background-color', 'transparent', 'important');
        }
        
        if (el.className && typeof el.className === 'string' && el.className.includes('border')) {
          el.style.setProperty('border-color', '#cccccc', 'important');
        }
      }
    });
    
    // Also force the root element
    element.style.setProperty('color', '#000000', 'important');
    element.style.setProperty('background-color', '#ffffff', 'important');
    
    // Remove shadows and rounded corners for a cleaner PDF
    element.style.boxShadow = 'none';
    element.style.borderRadius = '0';
    element.style.padding = '20px';
    element.style.maxWidth = '100%';

    const opt = {
      margin:       0.5,
      filename:     `${docType || 'Document'}_AFM_Services.pdf`,
      image:        { type: 'jpeg' as const, quality: 0.98 },
      html2canvas:  { scale: 2, useCORS: true, logging: false },
      jsPDF:        { unit: 'in', format: 'letter', orientation: 'portrait' as const }
    };

    html2pdf().set(opt).from(element).save();
  };

  // Determine which actions to show based on the current step
  const getActions = (): Action[] => {
    switch (step) {
      case 'SELECT_FORM':
        return FORM_OPTIONS.map(opt => ({
          id: opt.id,
          label: opt.label,
          onClick: () => handleFormSelect(opt.id)
        }));
      case 'CONFIRM_DELTA':
        const option = FORM_OPTIONS.find(o => o.id === docType)!;
        return [
          { id: 'confirm', label: option.deltaConfirm, onClick: handleDeltaConfirm },
          { id: 'review', label: "No, let's review", onClick: () => addMessage('user', "No, let's review") }
        ];
      case 'AWAITING_SIGNATURE':
        return [
          { id: 'sign', label: "Sign & Execute Document", primary: true, onClick: handleSign },
          { id: 'edit', label: "Review & Edit Manually", onClick: handleEdit }
        ];
      case 'EDITING':
        return [
          { id: 'save', label: "Save Changes", primary: true, onClick: handleSaveEdit },
          { id: 'cancel', label: "Cancel", onClick: () => setStep('AWAITING_SIGNATURE') }
        ];
      default:
        return [];
    }
  };

  return (
    <div className="flex h-screen w-full overflow-hidden bg-slate-100 font-sans">
      {/* Left Pane: Chat */}
      <div className="w-1/2 h-full flex flex-col relative z-10 shadow-xl shadow-slate-200 bg-white">
        
        {/* Top Tabs */}
        <div className="flex border-b border-slate-200 bg-slate-50 shrink-0">
          <button 
            onClick={() => setClassicMode(false)}
            className={cn(
              "flex-1 py-4 text-sm font-bold flex items-center justify-center transition-colors",
              !classicMode ? "bg-white border-t-2 border-t-navy-900 text-navy-900" : "text-slate-500 hover:bg-slate-100 border-t-2 border-t-transparent"
            )}
          >
            <Sparkles size={18} className="mr-2" />
            AI Assistant
          </button>
          <button 
            onClick={() => setClassicMode(true)}
            className={cn(
              "flex-1 py-4 text-sm font-bold flex items-center justify-center transition-colors",
              classicMode ? "bg-white border-t-2 border-t-navy-900 text-navy-900" : "text-slate-500 hover:bg-slate-100 border-t-2 border-t-transparent"
            )}
          >
            <MessageSquare size={18} className="mr-2" />
            Talk to someone
          </button>
        </div>

        <div className="flex-1 overflow-hidden relative">
          <ChatPane 
            messages={messages} 
            actions={getActions()}
            isInputEnabled={step === 'AWAITING_SSN'}
            onSendMessage={handleSSNSubmit}
            onDownload={docType !== null ? handleDownload : undefined}
            classicMode={classicMode}
          />
        </div>
      </div>

      {/* Right Pane: Document */}
      <div className="w-1/2 h-full relative z-0">
        <DocumentPane 
          docType={docType} 
          ssn={ssn} 
          deltaConfirmed={deltaConfirmed} 
          signed={signed} 
          isEditing={step === 'EDITING'}
          ref={documentRef}
        />
        
        {/* Footer Badge */}
        <div id="footer-badge" className="absolute bottom-4 right-6 flex justify-end items-center pointer-events-none">
          <div className="bg-white px-3 py-1.5 rounded-full shadow-sm border border-slate-100 flex items-center text-[10px] font-medium text-slate-500 tracking-wide pointer-events-auto">
            <span className="w-1.5 h-1.5 rounded-full bg-red-500 mr-2"></span>
            Powered by Adobe Experience Manager
          </div>
        </div>
      </div>
    </div>
  );
}
