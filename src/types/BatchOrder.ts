export interface BatchOrder {
  id: string;
  batchNumber: string;
  species: 'Mouse' | 'Rat' | 'Big Rat' | 'Hamster' | 'Gerbil';
  quantity: number;
  gender: 'Male' | 'Female' | 'Mixed';
  ageAtArrival: string;
  orderedBy: string;
  arrivalDate: string;
  room: string;
  license: string;
  healthCertificate: boolean;
  relatedItems: string;
  status: 'Pending' | 'Arrived' | 'Processed' | 'Cancelled';
  createdAt: string;
  updatedAt: string;
  createdBy: string;
  processedAnimals?: string[]; // Array of animal IDs created from this batch
}