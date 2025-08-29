export interface InfectionDetails {
  type: string;
  strain: string;
  count: number;
  cycleVsStudyAnimal: 'Cycle' | 'Study Animal';
  notes?: string;
}

export interface HealthRecord {
  id: string;
  animalId: string;
  date: string;
  time: string;
  assessedBy: string;
  assessorInitials: string;
  assessorRole: 'Animal Keeper' | 'Experimental Executor';
  weight?: number;
  previousWeight?: number;
  weightLossPercentage?: number;
  weight?: number;
  previousWeight?: number;
  weightLossPercentage?: number;
  dentalCheck: boolean;
  bloodSampling: boolean;
  infectionDetails?: InfectionDetails;
  euthanasiaMethod?: string;
  symptoms: Symptom[];
  treatments: Treatment[];
  images: string[];
  notes: string;
  overallStatus: 'Normal' | 'Mild Concern' | 'Significant Concern' | 'Critical';
  transferredFromPrevious: boolean;
  hasWeightAlert: boolean;
  hasCriticalScore: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Symptom {
  id: string;
  type: string;
  location: string;
  severity: 'Mild' | 'Moderate' | 'Severe';
  description: string;
  firstObserved: string;
  status: 'Active' | 'Resolved' | 'Improving' | 'Worsening';
}

export interface Treatment {
  id: string;
  type: string;
  medication?: string;
  dosage?: string;
  administration: string;
  administeredAt: string;
  administeredBy: string;
  nextDue?: string;
  notes: string;
}