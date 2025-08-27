
export interface Diagnosis {
  diseaseName: string;
  description: string;
  treatment: string[];
  prevention: string[];
  confidence?: string; // Optional confidence level
}
