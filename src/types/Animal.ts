export interface Animal {
  id: string;
  animalIdentificationNumber: string;
  animalType: 'Gerbils' | 'Wildlings' | 'Rats' | 'Mice';
  animalBatchId: string; // Keep for backward compatibility
  batchNumber?: string; // New field for batch number
  cageId: string;
  roomId: string;
  animalNumber: string;
  identificationNumber: string;
  gender: 'Male' | 'Female';
  status: 'Active' | 'Deceased' | 'Transferred' | 'Study Complete';
  arrivalDate: string;
  ageAtArrival?: string;
  batchSize: number;
  orderInformation: string;
  currentStudy?: string;
  assignedPermit?: string;
  isGeneticallyModified: boolean;
  breeder: string;
  infectionDate?: string;
  studyTerminationDate?: string;
  euthanasiaMethod?: string;
  lifespanLimit?: number;
  createdAt: string;
  updatedAt: string;
  createdBy: string;
}

export interface AnimalBatch {
  id: string;
  batchId: string;
  totalAnimals: number;
  cages: string[];
  orderInformation: string;
  allAnimalsOk: boolean;
  lastCheckedBy: string;
  lastCheckedAt: string;
  createdAt: string;
}