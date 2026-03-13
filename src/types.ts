export type DocType = 'IAA' | 'IRA' | 'WIRE' | 'BENEFICIARY' | 'MARGIN' | 'PRIVATE_WEALTH';

export type Message = {
  id: string;
  sender: 'agent' | 'user';
  text: string;
};

export type Action = {
  id: string;
  label: string;
  primary?: boolean;
  onClick: () => void;
};

// --- AEM Headless Types ---
export type AEMContentFragment = {
  id: string;
  title: string;
  content: string;
  version: string;
  tags: string[];
};

export type AEMFormField = {
  name: string;
  label: string;
  type: 'string' | 'ssn' | 'date' | 'phone' | 'currency';
  required: boolean;
  validationRegex?: string;
  errorMessage?: string;
};

export type AEMFormComponent = {
  id: string;
  title: string;
  fields: AEMFormField[];
};

export type AEMHeadlessResponse = {
  fragments: Record<string, AEMContentFragment>;
  formModels: Record<string, AEMFormComponent>;
};
