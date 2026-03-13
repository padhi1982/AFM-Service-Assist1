import { AEMHeadlessResponse } from '../types';

// Mocking a headless AEM GraphQL/REST API response
export const fetchAEMContent = async (): Promise<AEMHeadlessResponse> => {
  // Simulate network latency
  await new Promise(resolve => setTimeout(resolve, 800));

  return {
    fragments: {
      generalRiskDisclosure: {
        id: "cf-risk-001",
        title: "General Risk Disclosure",
        content: "All investments involve risk, including the potential loss of principal. Past performance does not guarantee future results. The Advisor does not guarantee any specific level of performance or return. This account is not FDIC insured.",
        version: "v2.4",
        tags: ["legal", "disclosure", "risk"]
      },
      feeScheduleText: {
        id: "cf-fee-002",
        title: "Standard Fee Schedule Intro",
        content: "For the services provided under this Agreement, the Client agrees to pay the Advisor an annualized fee based on the assets under management (AUM) in the Account, calculated and billed quarterly in arrears.",
        version: "v1.1",
        tags: ["billing", "fees"]
      },
      wireFraudWarning: {
        id: "cf-fraud-003",
        title: "Wire Fraud Warning",
        content: "WARNING: Wire fraud is on the rise. Always verify wiring instructions verbally using a known, trusted phone number before transmitting funds. We will never email you updated wiring instructions.",
        version: "v3.0",
        tags: ["security", "wire"]
      }
    },
    formModels: {
      standardClientInfo: {
        id: "fm-client-info-base",
        title: "Standard Client Information Block",
        fields: [
          { name: "name", label: "Full Legal Name", type: "string", required: true },
          { name: "accountNumber", label: "Account Number", type: "string", required: true },
          { name: "ssn", label: "Social Security Number", type: "ssn", required: true, validationRegex: "^\\d{3}-\\d{2}-\\d{4}$", errorMessage: "Must be in XXX-XX-XXXX format" },
          { name: "address", label: "Primary Address", type: "string", required: true }
        ]
      },
      signatureBlock: {
        id: "fm-sig-block",
        title: "Universal Digital Signature Block",
        fields: [
          { name: "signature", label: "Client Signature", type: "string", required: true },
          { name: "date", label: "Date", type: "date", required: true }
        ]
      }
    }
  };
};
