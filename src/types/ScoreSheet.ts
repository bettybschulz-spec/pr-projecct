export interface ScoreSheetEntry {
  id: string;
  animalIdentificationNumber: string;
  animalBatch: string;
  cageId: string;
  animalNumber: string;
  identificationNumber: string;
  date: string;
  time: string;
  visa: string;
  role: 'Animal Keeper' | 'Experimental Executor';
  eventType: 'Arrival' | 'Infection/Test Start' | 'Treatment' | 'Test End/Dissection' | 'Daily Check' | 'Incident';
  symptoms: string[];
  treatmentLocation: string;
  treatmentType: string;
  notes: string;
  allOtherAnimalsOk: boolean;
  images?: string[];
  createdAt: string;
  createdBy: string;
}