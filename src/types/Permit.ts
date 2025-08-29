export interface Permit {
  id: string;
  permitNumber: string;
  title: string;
  description: string;
  validFrom: string;
  validUntil: string;
  associatedScoreSheetId: string;
  status: 'Active' | 'Expired' | 'Pending' | 'Suspended';
  principalInvestigator: string;
  institution: string;
  animalTypes: ('Gerbils' | 'Wildlings' | 'Rats' | 'Mice')[];
  maxAnimals: number;
  currentAnimals: number;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
  externalResearcher?: string;
  bloodSamplingTimePoints?: string[];
  notes?: string;
}