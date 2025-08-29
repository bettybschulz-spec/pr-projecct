export interface ScoreSheetTemplate {
  id: string;
  permitNumber: string;
  title: string;
  description: string;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
  isActive: boolean;
  entries: ScoreSheetEntry[];
}

export interface ScoreSheetEntry {
  id: string;
  number: number;
  description: string;
  treatmentProtocol?: string;
  severity?: 'Mild' | 'Moderate' | 'Severe';
  category?: string;
  isCritical?: boolean;
}

export interface AnimalSymptomScore {
  id: string;
  animalId: string;
  permitNumber: string;
  scoreNumbers: number[];
  assessedBy: string;
  assessedAt: string;
  notes?: string;
}