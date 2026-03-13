import React, { useEffect, useRef, useState, createContext, useContext, forwardRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Cloud, FileText, ShieldAlert } from 'lucide-react';
import { cn } from '../utils/cn';
import { DocType, AEMHeadlessResponse } from '../types';
import { fetchAEMContent } from '../services/aemService';

interface DocumentPaneProps {
  docType: DocType | null;
  ssn: string;
  deltaConfirmed: boolean;
  signed: boolean;
  isEditing: boolean;
}

export const EditingContext = createContext<boolean>(false);

export const DocumentPane = forwardRef<HTMLDivElement, DocumentPaneProps>(({ docType, ssn, deltaConfirmed, signed, isEditing }, ref) => {
  const [aemData, setAemData] = useState<AEMHeadlessResponse | null>(null);
  const [activeTab, setActiveTab] = useState<'FORM' | 'DISCLOSURE'>('FORM');

  useEffect(() => {
    fetchAEMContent().then(setAemData);
  }, []);

  if (!docType || !aemData) {
    return (
      <div id="right-pane" className="flex-1 h-full bg-slate-200 flex items-center justify-center p-8">
        <div className="text-center text-slate-400">
          <div className="w-16 h-16 border-2 border-dashed border-slate-300 rounded-lg mx-auto mb-4 flex items-center justify-center">
            <span className="text-2xl">📄</span>
          </div>
          <p className="font-medium">{!aemData ? "Connecting to AFM Services..." : "Select a form to begin"}</p>
        </div>
      </div>
    );
  }

  // Mock Data generation based on SSN presence
  const hasData = !!ssn;
  const mockData = hasData ? {
    name: "Alexander J. Sterling",
    address: "100 Montgomery St, Suite 1500, San Francisco, CA 94104",
    dob: "08/14/1982",
    phone: "+1 (415) 555-0198",
    ssn: ssn,
    accountNumber: "AFM-8492-X91",
    date: new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })
  } : {
    name: "", address: "", dob: "", phone: "", ssn: "", accountNumber: "", date: ""
  };

  return (
    <EditingContext.Provider value={isEditing}>
      <div id="right-pane" className="flex-1 h-full bg-slate-200 flex flex-col relative z-0">
        {/* Top Tabs for Right Pane */}
      <div className="flex border-b border-slate-300 bg-slate-100 shrink-0">
        <button 
          onClick={() => setActiveTab('FORM')}
          className={cn(
            "flex-1 py-4 text-sm font-bold flex items-center justify-center transition-colors",
            activeTab === 'FORM' ? "bg-white border-t-2 border-t-navy-900 text-navy-900" : "text-slate-500 hover:bg-slate-200 border-t-2 border-t-transparent"
          )}
        >
          <FileText size={18} className="mr-2" />
          Main Document
        </button>
        <button 
          onClick={() => setActiveTab('DISCLOSURE')}
          className={cn(
            "flex-1 py-4 text-sm font-bold flex items-center justify-center transition-colors",
            activeTab === 'DISCLOSURE' ? "bg-white border-t-2 border-t-navy-900 text-navy-900" : "text-slate-500 hover:bg-slate-200 border-t-2 border-t-transparent"
          )}
        >
          <ShieldAlert size={18} className="mr-2" />
          Disclosure Summary
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-8 flex justify-center items-start relative">
        <AnimatePresence mode="wait">
          {activeTab === 'FORM' ? (
            <motion.div 
              key="form-doc"
              id="document-container"
              ref={ref}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3 }}
              className="w-full max-w-[800px] bg-white shadow-xl shadow-slate-200 rounded-sm min-h-[1056px] p-12 relative flex flex-col"
            >
              {/* Document Header */}
              <div className="flex justify-between items-start border-b-2 border-navy-900 pb-6 mb-8">
                <div>
                  <h1 className="text-2xl font-serif font-bold text-navy-900 tracking-tight">
                    {docType === 'IAA' && "INVESTMENT ADVISORY AGREEMENT"}
                    {docType === 'IRA' && "TRADITIONAL / ROTH IRA APPLICATION"}
                    {docType === 'WIRE' && "WIRE TRANSFER AUTHORIZATION"}
                    {docType === 'BENEFICIARY' && "BENEFICIARY DESIGNATION FORM"}
                    {docType === 'MARGIN' && "MARGIN & OPTIONS AGREEMENT"}
                    {docType === 'PRIVATE_WEALTH' && "PRIVATE WEALTH SUITABILITY PROFILE"}
                  </h1>
                  <p className="text-sm text-slate-500 mt-1 uppercase tracking-wider font-medium">
                    {docType === 'IAA' && "Managed Portfolio Services"}
                    {docType === 'IRA' && "Retirement Account Services"}
                    {docType === 'WIRE' && "Funds Transfer Division"}
                    {docType === 'BENEFICIARY' && "Account Maintenance"}
                    {docType === 'MARGIN' && "Advanced Trading Services"}
                    {docType === 'PRIVATE_WEALTH' && "Comprehensive Client Onboarding"}
                  </p>
                </div>
                <div className="text-right">
                  <div className="w-12 h-12 bg-navy-900 text-white flex items-center justify-center font-serif font-bold text-xl rounded-sm ml-auto">
                    AFM
                  </div>
                  <p className="text-xs text-slate-400 mt-2 font-mono">DOC-REF: {docType}-994</p>
                </div>
              </div>

              {/* Dynamic Form Content */}
              <div className="flex-1">
                {docType === 'IAA' && <IAAForm data={mockData} deltaConfirmed={deltaConfirmed} aemData={aemData} />}
                {docType === 'IRA' && <IRAForm data={mockData} deltaConfirmed={deltaConfirmed} aemData={aemData} />}
                {docType === 'WIRE' && <WireForm data={mockData} deltaConfirmed={deltaConfirmed} aemData={aemData} />}
                {docType === 'BENEFICIARY' && <BeneficiaryForm data={mockData} deltaConfirmed={deltaConfirmed} aemData={aemData} />}
                {docType === 'MARGIN' && <MarginForm data={mockData} deltaConfirmed={deltaConfirmed} aemData={aemData} />}
                {docType === 'PRIVATE_WEALTH' && <PrivateWealthForm data={mockData} deltaConfirmed={deltaConfirmed} aemData={aemData} />}
              </div>

              {/* Shared Signature Block */}
              <AEMWrapper type="Form Component" title={aemData.formModels.signatureBlock.title}>
                <SignatureBlock signed={signed} name={mockData.name} date={mockData.date} />
              </AEMWrapper>
            </motion.div>
          ) : (
            <motion.div 
              key="disclosure-doc"
              id="document-container"
              ref={ref}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3 }}
              className="w-full max-w-[800px] bg-white shadow-xl shadow-slate-200 rounded-sm min-h-[1056px] p-12 relative flex flex-col"
            >
              {/* Document Header */}
              <div className="flex justify-between items-start border-b-2 border-navy-900 pb-6 mb-8">
                <div>
                  <h1 className="text-2xl font-serif font-bold text-navy-900 tracking-tight">
                    DISCLOSURE SUMMARY
                  </h1>
                  <p className="text-sm text-slate-500 mt-1 uppercase tracking-wider font-medium">
                    Regulatory & Risk Information
                  </p>
                </div>
                <div className="text-right">
                  <div className="w-12 h-12 bg-navy-900 text-white flex items-center justify-center font-serif font-bold text-xl rounded-sm ml-auto">
                    AFM
                  </div>
                  <p className="text-xs text-slate-400 mt-2 font-mono">DOC-REF: DIS-001</p>
                </div>
              </div>

              <div className="flex-1">
                <FormSection title="General Risk Disclosure">
                  <AEMWrapper type="Content Fragment" title={aemData.fragments.generalRiskDisclosure.title}>
                    <div className="col-span-2 bg-amber-50 border border-amber-200 p-6 rounded-sm">
                      <h3 className="text-lg font-bold text-amber-900 mb-4">{aemData.fragments.generalRiskDisclosure.title}</h3>
                      <p className="text-sm text-amber-800 leading-relaxed text-justify">
                        {aemData.fragments.generalRiskDisclosure.content}
                      </p>
                    </div>
                  </AEMWrapper>
                </FormSection>
                
                <FormSection title="Content Re-use Demonstration">
                  <div className="col-span-2 p-6 bg-slate-50 border border-slate-200 rounded-sm">
                    <p className="text-sm text-slate-600 leading-relaxed">
                      This document demonstrates how a single piece of content (the <strong>General Risk Disclosure</strong>) managed in Adobe Experience Manager can be re-used across multiple different documents and touchpoints. 
                    </p>
                    <p className="text-sm text-slate-600 leading-relaxed mt-4">
                      If the compliance team updates the disclosure text in AEM, the changes will automatically propagate to both the Main Document (where applicable) and this Disclosure Summary, ensuring regulatory consistency without manual duplication.
                    </p>
                  </div>
                </FormSection>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
    </EditingContext.Provider>
  );
});

// --- AEM Wrapper Component ---
function AEMWrapper({ type, title, children }: { type: string, title: string, children: React.ReactNode }) {
  return <>{children}</>;
}

// --- Specific Form Components ---

function IAAForm({ data, deltaConfirmed, aemData }: { data: any, deltaConfirmed: boolean, aemData: AEMHeadlessResponse }) {
  return (
    <>
      <AEMWrapper type="Form Component" title={aemData.formModels.standardClientInfo.title}>
        <FormSection title="1. Client Information">
          <DataField label={aemData.formModels.standardClientInfo.fields.find(f => f.name === 'name')?.label || 'Name'} value={data.name} />
          <DataField label={aemData.formModels.standardClientInfo.fields.find(f => f.name === 'accountNumber')?.label || 'Account Number'} value={data.accountNumber} />
          <DataField label={aemData.formModels.standardClientInfo.fields.find(f => f.name === 'address')?.label || 'Address'} value={data.address} className="col-span-2" />
          <DataField label={aemData.formModels.standardClientInfo.fields.find(f => f.name === 'ssn')?.label || 'SSN'} value={data.ssn} />
          <DataField label="Agreement Date" value={data.date} />
        </FormSection>
      </AEMWrapper>

      <FormSection title="2. Investment Strategy & Risk Profile">
        <AEMWrapper type="Content Fragment" title={aemData.fragments.generalRiskDisclosure.title}>
          <p className="text-sm text-slate-600 leading-relaxed mb-6 text-justify col-span-2">
            {aemData.fragments.generalRiskDisclosure.content}
          </p>
        </AEMWrapper>
        <div className="col-span-2 bg-slate-50 border border-slate-200 p-5 rounded-sm grid grid-cols-2 gap-6">
          <DataField label="Mandate Type" value={data.name ? "Discretionary Managed Portfolio" : ""} />
          <DataField label="Target Allocation" value={data.name ? "80% Equity / 20% Fixed Income" : ""} />
          <DataField 
            label="Risk Tolerance" 
            value={deltaConfirmed ? "High / Aggressive Growth" : ""} 
            emptyPlaceholder="Pending Confirmation..."
            className="col-span-2 border-t border-slate-200 pt-4 mt-2"
            valueClassName={deltaConfirmed ? "text-navy-900 font-bold" : ""}
          />
        </div>
      </FormSection>
      
      <FormSection title="3. Fee Schedule">
        <AEMWrapper type="Content Fragment" title={aemData.fragments.feeScheduleText.title}>
          <p className="text-sm text-slate-600 leading-relaxed mb-4 text-justify col-span-2">
            {aemData.fragments.feeScheduleText.content}
          </p>
        </AEMWrapper>
      </FormSection>
    </>
  );
}

function IRAForm({ data, deltaConfirmed, aemData }: { data: any, deltaConfirmed: boolean, aemData: AEMHeadlessResponse }) {
  return (
    <>
      <AEMWrapper type="Form Component" title={aemData.formModels.standardClientInfo.title}>
        <FormSection title="1. Accountholder Information">
          <DataField label={aemData.formModels.standardClientInfo.fields.find(f => f.name === 'name')?.label || 'Name'} value={data.name} />
          <DataField label="Date of Birth" value={data.dob} />
          <DataField label={aemData.formModels.standardClientInfo.fields.find(f => f.name === 'ssn')?.label || 'SSN'} value={data.ssn} />
          <DataField label="Phone Number" value={data.phone} />
          <DataField label={aemData.formModels.standardClientInfo.fields.find(f => f.name === 'address')?.label || 'Address'} value={data.address} className="col-span-2" />
        </FormSection>
      </AEMWrapper>

      <FormSection title="2. Account Type & Funding">
        <DataField label="IRA Type" value={data.name ? "Roth IRA" : ""} />
        <DataField label="Funding Method" value={data.name ? "ACH Transfer from External Bank" : ""} />
        <DataField 
          label="Contribution Year" 
          value={deltaConfirmed ? "Current Tax Year (2026)" : ""} 
          emptyPlaceholder="Pending Confirmation..."
          className="col-span-2 bg-slate-50 p-4 border border-slate-200 rounded-sm"
          valueClassName={deltaConfirmed ? "text-navy-900 font-bold" : ""}
        />
      </FormSection>
    </>
  );
}

function WireForm({ data, deltaConfirmed, aemData }: { data: any, deltaConfirmed: boolean, aemData: AEMHeadlessResponse }) {
  return (
    <>
      <AEMWrapper type="Form Component" title={aemData.formModels.standardClientInfo.title}>
        <FormSection title="1. Originating Account Details">
          <DataField label={aemData.formModels.standardClientInfo.fields.find(f => f.name === 'name')?.label || 'Name'} value={data.name} />
          <DataField label={aemData.formModels.standardClientInfo.fields.find(f => f.name === 'accountNumber')?.label || 'Account Number'} value={data.accountNumber} />
          <DataField label="Available Balance" value={data.name ? "$142,500.00 USD" : ""} />
          <DataField label={aemData.formModels.standardClientInfo.fields.find(f => f.name === 'ssn')?.label || 'SSN'} value={data.ssn} />
        </FormSection>
      </AEMWrapper>

      <FormSection title="2. Receiving Institution">
        <AEMWrapper type="Content Fragment" title={aemData.fragments.wireFraudWarning.title}>
          <div className="col-span-2 bg-red-50 border border-red-200 text-red-800 p-4 rounded-sm text-sm font-medium mb-4">
            {aemData.fragments.wireFraudWarning.content}
          </div>
        </AEMWrapper>
        <DataField label="Bank Name" value={data.name ? "Acme Corporate Bank, NA" : ""} />
        <DataField label="Routing / ABA Number" value={data.name ? "122000496" : ""} />
        <DataField label="Beneficiary Account Name" value={data.name ? "Acme Corp Escrow" : ""} className="col-span-2" />
      </FormSection>

      <FormSection title="3. Transfer Authorization">
        <DataField 
          label="Authorized Transfer Amount" 
          value={deltaConfirmed ? "$50,000.00 USD" : ""} 
          emptyPlaceholder="Pending Confirmation..."
          className="col-span-2 bg-slate-50 p-4 border border-slate-200 rounded-sm"
          valueClassName={deltaConfirmed ? "text-navy-900 font-bold text-lg" : ""}
        />
      </FormSection>
    </>
  );
}

function BeneficiaryForm({ data, deltaConfirmed, aemData }: { data: any, deltaConfirmed: boolean, aemData: AEMHeadlessResponse }) {
  return (
    <>
      <AEMWrapper type="Form Component" title={aemData.formModels.standardClientInfo.title}>
        <FormSection title="1. Account Owner Information">
          <DataField label={aemData.formModels.standardClientInfo.fields.find(f => f.name === 'name')?.label || 'Name'} value={data.name} />
          <DataField label={aemData.formModels.standardClientInfo.fields.find(f => f.name === 'accountNumber')?.label || 'Account Number'} value={data.accountNumber} />
          <DataField label={aemData.formModels.standardClientInfo.fields.find(f => f.name === 'ssn')?.label || 'SSN'} value={data.ssn} />
          <DataField label="Date" value={data.date} />
        </FormSection>
      </AEMWrapper>

      <FormSection title="2. Primary Beneficiary Designation">
        <p className="text-sm text-slate-600 leading-relaxed mb-4 col-span-2">
          I hereby designate the following individual(s) or entity(ies) as primary beneficiary(ies) of this account.
        </p>
        <div className="col-span-2 bg-slate-50 border border-slate-200 p-5 rounded-sm grid grid-cols-2 gap-6">
          <DataField label="Beneficiary Name" value={data.name ? "Jane E. Sterling" : ""} />
          <DataField label="Relationship" value={data.name ? "Spouse" : ""} />
          <DataField 
            label="Share Percentage" 
            value={deltaConfirmed ? "100%" : ""} 
            emptyPlaceholder="Pending Confirmation..."
            className="col-span-2 border-t border-slate-200 pt-4 mt-2"
            valueClassName={deltaConfirmed ? "text-navy-900 font-bold" : ""}
          />
        </div>
      </FormSection>
    </>
  );
}

function MarginForm({ data, deltaConfirmed, aemData }: { data: any, deltaConfirmed: boolean, aemData: AEMHeadlessResponse }) {
  return (
    <>
      <AEMWrapper type="Form Component" title={aemData.formModels.standardClientInfo.title}>
        <FormSection title="1. Applicant Information">
          <DataField label={aemData.formModels.standardClientInfo.fields.find(f => f.name === 'name')?.label || 'Name'} value={data.name} />
          <DataField label={aemData.formModels.standardClientInfo.fields.find(f => f.name === 'accountNumber')?.label || 'Account Number'} value={data.accountNumber} />
          <DataField label={aemData.formModels.standardClientInfo.fields.find(f => f.name === 'ssn')?.label || 'SSN'} value={data.ssn} />
          <DataField label="Employment Status" value={data.name ? "Employed - Tech Executive" : ""} />
        </FormSection>
      </AEMWrapper>

      <FormSection title="2. Financial Profile & Experience">
        <AEMWrapper type="Content Fragment" title={aemData.fragments.generalRiskDisclosure.title}>
          <p className="text-sm text-slate-600 leading-relaxed mb-6 text-justify col-span-2">
            {aemData.fragments.generalRiskDisclosure.content}
          </p>
        </AEMWrapper>
        <DataField label="Estimated Liquid Net Worth" value={data.name ? "$1,250,000" : ""} />
        <DataField label="Annual Income" value={data.name ? "$250,000+" : ""} />
        <DataField label="Options Trading Experience" value={data.name ? "Extensive (5+ years)" : ""} className="col-span-2" />
      </FormSection>

      <FormSection title="3. Margin Request">
        <DataField 
          label="Requested Margin Limit" 
          value={deltaConfirmed ? "$100,000.00 USD" : ""} 
          emptyPlaceholder="Pending Confirmation..."
          className="col-span-2 bg-slate-50 p-4 border border-slate-200 rounded-sm"
          valueClassName={deltaConfirmed ? "text-navy-900 font-bold text-lg" : ""}
        />
      </FormSection>
    </>
  );
}

function PrivateWealthForm({ data, deltaConfirmed, aemData }: { data: any, deltaConfirmed: boolean, aemData: AEMHeadlessResponse }) {
  return (
    <>
      <AEMWrapper type="Form Component" title={aemData.formModels.standardClientInfo.title}>
        <FormSection title="1. Primary Client Information">
          <DataField label={aemData.formModels.standardClientInfo.fields.find(f => f.name === 'name')?.label || 'Name'} value={data.name} />
          <DataField label="Date of Birth" value={data.dob} />
          <DataField label={aemData.formModels.standardClientInfo.fields.find(f => f.name === 'ssn')?.label || 'SSN'} value={data.ssn} />
          <DataField label="Marital Status" value={data.name ? "Married" : ""} />
          <DataField label={aemData.formModels.standardClientInfo.fields.find(f => f.name === 'address')?.label || 'Address'} value={data.address} className="col-span-2" />
        </FormSection>
      </AEMWrapper>

      <FormSection title="2. Detailed Financial Profile">
        <DataField label="Annual Income (Last 2 Years)" value={data.name ? "$450,000" : ""} />
        <DataField label="Estimated Net Worth" value={data.name ? "$8,200,000" : ""} />
        <DataField 
          label="Liquid Net Worth" 
          value={deltaConfirmed ? "$5,400,000" : ""} 
          emptyPlaceholder="Pending Confirmation..."
          valueClassName={deltaConfirmed ? "text-navy-900 font-bold" : ""}
        />
        <DataField label="Tax Bracket" value={data.name ? "37% (Federal)" : ""} />
        <DataField label="Primary Source of Wealth" value={data.name ? "Business Ownership / Sale" : ""} className="col-span-2" />
      </FormSection>

      <FormSection title="3. Investment Experience">
        <div className="col-span-2 grid grid-cols-4 gap-4 bg-slate-50 p-4 border border-slate-200 rounded-sm">
          <div className="col-span-4 text-xs font-bold text-slate-500 uppercase mb-2 border-b border-slate-200 pb-2">Years of Experience</div>
          <DataField label="Equities" value={data.name ? "15+ Years" : ""} />
          <DataField label="Fixed Income" value={data.name ? "10+ Years" : ""} />
          <DataField label="Options/Derivatives" value={data.name ? "3 Years" : ""} />
          <DataField label="Alternative Inv." value={data.name ? "5 Years" : ""} />
        </div>
      </FormSection>

      <FormSection title="4. Objectives & Liquidity Needs">
        <DataField label="Primary Objective" value={data.name ? "Capital Appreciation & Wealth Transfer" : ""} className="col-span-2" />
        <DataField label="Time Horizon" value={data.name ? "Long Term (10+ Years)" : ""} />
        <DataField label="Liquidity Needs" value={data.name ? "Low (Less than 10% annually)" : ""} />
      </FormSection>

      <FormSection title="5. Risk Tolerance & Disclosures">
        <AEMWrapper type="Content Fragment" title={aemData.fragments.generalRiskDisclosure.title}>
          <p className="text-sm text-slate-600 leading-relaxed mb-6 text-justify col-span-2">
            {aemData.fragments.generalRiskDisclosure.content}
          </p>
        </AEMWrapper>
        <DataField 
          label="Accredited Investor Status" 
          value={deltaConfirmed ? "Confirmed - Meets SEC Requirements" : ""} 
          emptyPlaceholder="Pending Confirmation..."
          className="col-span-2 bg-emerald-50 p-4 border border-emerald-200 rounded-sm"
          valueClassName={deltaConfirmed ? "text-emerald-900 font-bold" : ""}
        />
      </FormSection>

      <FormSection title="6. Regulatory Background">
        <DataField label="Politically Exposed Person (PEP)" value={data.name ? "No" : ""} />
        <DataField label="Control Person (Rule 144)" value={data.name ? "No" : ""} />
        <DataField label="FINRA Affiliation" value={data.name ? "None" : ""} className="col-span-2" />
      </FormSection>
    </>
  );
}

// --- Shared Components ---

function FormSection({ title, children }: { title: string, children: React.ReactNode }) {
  return (
    <div className="mb-10">
      <h2 className="text-sm font-bold text-navy-900 uppercase tracking-wider mb-4 border-b border-slate-200 pb-2">
        {title}
      </h2>
      <div className="grid grid-cols-2 gap-x-8 gap-y-6">
        {children}
      </div>
    </div>
  );
}

function DataField({ 
  label, 
  value, 
  emptyPlaceholder = "", 
  className,
  valueClassName
}: { 
  label: string; 
  value: string; 
  emptyPlaceholder?: string;
  className?: string;
  valueClassName?: string;
}) {
  const isEditing = useContext(EditingContext);
  const [highlight, setHighlight] = useState(false);
  const prevValue = useRef(value);
  const [localValue, setLocalValue] = useState(value);

  useEffect(() => {
    setLocalValue(value);
  }, [value]);

  useEffect(() => {
    if (localValue && !prevValue.current && !isEditing) {
      setHighlight(true);
      const timer = setTimeout(() => setHighlight(false), 2000);
      return () => clearTimeout(timer);
    }
    prevValue.current = localValue;
  }, [localValue, isEditing]);

  return (
    <div className={cn("flex flex-col", className)}>
      <span className="text-xs text-slate-500 uppercase tracking-wider font-medium mb-1">{label}</span>
      <div className="relative flex">
        {isEditing ? (
          <input
            type="text"
            value={localValue}
            onChange={(e) => setLocalValue(e.target.value)}
            placeholder={emptyPlaceholder}
            className={cn(
              "w-full text-sm text-slate-800 font-medium py-1 px-2 -ml-2 rounded border border-slate-300 bg-white focus:outline-none focus:border-navy-500 focus:ring-1 focus:ring-navy-500 transition-shadow",
              valueClassName
            )}
          />
        ) : localValue ? (
          <motion.div
            animate={{ backgroundColor: highlight ? 'rgba(16, 185, 129, 0.2)' : 'rgba(255, 255, 255, 0)' }}
            transition={{ duration: highlight ? 0.3 : 1.5, ease: "easeOut" }}
            className={cn("text-sm text-slate-800 font-medium py-1 px-2 -ml-2 rounded", valueClassName)}
          >
            {localValue}
          </motion.div>
        ) : (
          <div className="text-sm text-slate-400 italic py-1 px-2 -ml-2">
            {emptyPlaceholder}
          </div>
        )}
      </div>
    </div>
  );
}

function SignatureBlock({ signed, name, date }: { signed: boolean, name: string, date: string }) {
  return (
    <div className="mt-auto border-t-2 border-slate-100 pt-8 relative">
      <h2 className="text-sm font-bold text-navy-900 uppercase tracking-wider mb-6">Execution & Consent</h2>
      
      <div className="flex justify-between items-end">
        <div className="w-1/2 pr-8">
          <div className="border-b border-slate-400 pb-2 mb-2 relative h-12 flex items-end">
            {signed && name && (
              <motion.div
                initial={{ opacity: 0, scale: 0.8, rotate: -2 }}
                animate={{ opacity: 1, scale: 1, rotate: 0 }}
                className="absolute bottom-1 left-4 font-['Brush_Script_MT',cursive] text-4xl text-navy-700 whitespace-nowrap"
              >
                {name}
              </motion.div>
            )}
          </div>
          <p className="text-xs text-slate-500 font-medium uppercase tracking-wider">Client Signature</p>
        </div>
        
        <div className="w-1/3">
          <div className="border-b border-slate-400 pb-2 mb-2 relative h-12 flex items-end">
            {signed && date && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.3 }}
                className="absolute bottom-2 left-2 font-mono text-sm text-slate-700"
              >
                {date}
              </motion.div>
            )}
          </div>
          <p className="text-xs text-slate-500 font-medium uppercase tracking-wider">Date</p>
        </div>
      </div>
      
      {signed && (
        <motion.div 
          data-html2canvas-ignore="true"
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.5, type: 'spring' }}
          className="absolute bottom-12 right-12 w-24 h-24 border-4 border-emerald-200 rounded-full flex items-center justify-center rotate-[-15deg] pointer-events-none"
        >
          <div className="text-center">
            <p className="text-emerald-700 font-bold text-[10px] uppercase tracking-widest">Digitally</p>
            <p className="text-emerald-700 font-bold text-sm uppercase tracking-widest border-y border-emerald-200 my-0.5 py-0.5">Executed</p>
            <p className="text-emerald-700 font-bold text-[8px] font-mono">{new Date().toLocaleTimeString()}</p>
          </div>
        </motion.div>
      )}
    </div>
  );
}
