import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Animal, AnimalBatch } from '../types/Animal';
import { ScoreSheetEntry, ControlSheetEntry } from '../types/ScoreSheet';
import { HealthRecord, Symptom, Treatment } from '../types/HealthRecord';
import { Permit } from '../types/Permit';
import { BatchOrder } from '../types/BatchOrder';
import { Room } from '../types/Room';

interface DataContextType {
  animals: Animal[];
  batches: AnimalBatch[];
  scoreSheets: ScoreSheetEntry[];
  healthRecords: HealthRecord[];
  permits: Permit[];
  batchOrders: BatchOrder[];
  addAnimal: (animal: Animal) => void;
  updateAnimal: (id: string, updates: Partial<Animal>) => void;
  addScoreSheetEntry: (entry: ScoreSheetEntry) => void;
  addHealthRecord: (record: HealthRecord) => void;
  updateHealthRecord: (id: string, updates: Partial<HealthRecord>) => void;
  addPermit: (permit: Permit) => void;
  updatePermit: (id: string, updates: Partial<Permit>) => void;
  deletePermit: (id: string) => void;
  addBatchOrder: (batchOrder: BatchOrder) => void;
  updateBatchOrder: (id: string, updates: Partial<BatchOrder>) => void;
  deleteBatchOrder: (id: string) => void;
  rooms: Room[];
  getRoomById: (id: string) => Room | undefined;
  getAnimalById: (id: string) => Animal | undefined;
  getHealthRecordsForAnimal: (animalId: string) => HealthRecord[];
  getPermitByNumber: (permitNumber: string) => Permit | undefined;
  getAnimalsForPermit: (permitNumber: string) => Animal[];
}

const DataContext = createContext<DataContextType | undefined>(undefined);

// Mock data for demonstration
const mockAnimals: Animal[] = [
  {
    id: 'A001',
    animalIdentificationNumber: 'RAT-2024-001',
    animalType: 'Rats',
    animalBatchId: 'BATCH-001',
    batchNumber: 'BATCH-2024-001',
    cageId: 'C001',
    roomId: '125',
    animalNumber: '1',
    identificationNumber: 'ID001',
    gender: 'Male',
    status: 'Active',
    arrivalDate: '2024-01-15',
    ageAtArrival: '6-8 weeks',
    batchSize: 10,
    orderInformation: 'Cancer Research Study - Phase 1',
    currentStudy: 'CANCER-2024-01',
    assignedPermit: 'PERMIT-2024-001',
    isGeneticallyModified: false,
    breeder: 'Charles River Laboratories',
    lifespanLimit: 365,
    createdAt: '2024-01-15T08:00:00Z',
    updatedAt: '2024-01-15T08:00:00Z',
    createdBy: 'MA'
  },
  {
    id: 'A002',
    animalIdentificationNumber: 'RAT-2024-002',
    animalType: 'Rats',
    animalBatchId: 'BATCH-001',
    batchNumber: 'BATCH-2024-001',
    cageId: 'C001',
    roomId: '125',
    animalNumber: '2',
    identificationNumber: 'ID002',
    gender: 'Female',
    status: 'Active',
    arrivalDate: '2024-01-15',
    ageAtArrival: '6-8 weeks',
    batchSize: 10,
    orderInformation: 'Cancer Research Study - Phase 1',
    currentStudy: 'CANCER-2024-01',
    assignedPermit: 'PERMIT-2024-001',
    isGeneticallyModified: false,
    breeder: 'Charles River Laboratories',
    lifespanLimit: 365,
    createdAt: '2024-01-15T08:00:00Z',
    updatedAt: '2024-01-15T08:00:00Z',
    createdBy: 'MA'
  }
];

// Mock permits data
const mockPermits: Permit[] = [
  {
    id: 'P001',
    permitNumber: 'PERMIT-2024-001',
    title: 'Cancer Research Protocol',
    description: 'Comprehensive cancer research study focusing on tumor development and treatment efficacy',
    validFrom: '2024-01-01',
    validUntil: '2024-12-31',
    associatedScoreSheetId: 'ST001',
    status: 'Active',
    principalInvestigator: 'Dr. Maria Anderson',
    institution: 'Research Institute of Oncology',
    animalTypes: ['Rats', 'Mice'],
    maxAnimals: 100,
    currentAnimals: 2,
    createdBy: 'MA',
    createdAt: '2024-01-01T08:00:00Z',
    updatedAt: '2024-01-01T08:00:00Z',
    externalResearcher: 'Dr. Emily Watson, University Medical Center',
    bloodSamplingTimePoints: ['Day 0', 'Day 7', 'Day 14', 'Day 21'],
    notes: 'Primary focus on melanoma and breast cancer models'
  },
  {
    id: 'P002',
    permitNumber: 'PERMIT-2024-002',
    title: 'Behavioral Studies Protocol',
    description: 'Neurological and behavioral assessment studies for cognitive research',
    validFrom: '2024-01-15',
    validUntil: '2025-01-14',
    associatedScoreSheetId: 'ST002',
    status: 'Active',
    principalInvestigator: 'Dr. Sarah Chen',
    institution: 'Neuroscience Research Center',
    animalTypes: ['Rats', 'Mice', 'Gerbils'],
    maxAnimals: 50,
    currentAnimals: 0,
    createdBy: 'SC',
    createdAt: '2024-01-10T10:00:00Z',
    updatedAt: '2024-01-10T10:00:00Z',
    externalResearcher: undefined,
    bloodSamplingTimePoints: undefined,
    notes: 'Focus on memory and learning behaviors'
  },
  {
    id: 'P003',
    permitNumber: 'PERMIT-2024-003',
    title: 'Infectious Disease Protocol',
    description: 'Study of infectious diseases and immune system responses',
    validFrom: '2024-02-01',
    validUntil: '2024-11-30',
    associatedScoreSheetId: 'ST003',
    status: 'Active',
    principalInvestigator: 'Dr. Robert Chen',
    institution: 'Institute of Infectious Diseases',
    animalTypes: ['Mice', 'Wildlings'],
    maxAnimals: 75,
    currentAnimals: 0,
    createdBy: 'RC',
    createdAt: '2024-01-12T09:00:00Z',
    updatedAt: '2024-01-12T09:00:00Z',
    externalResearcher: 'Prof. Michael Johnson, Institute of Virology',
    bloodSamplingTimePoints: ['Day 0', 'Day 3', 'Day 7'],
    notes: 'Viral and bacterial infection studies'
  }
];
export function DataProvider({ children }: { children: ReactNode }) {
  const [animals, setAnimals] = useState<Animal[]>([]);
  const [batches, setBatches] = useState<AnimalBatch[]>([]);
  const [scoreSheets, setScoreSheets] = useState<ScoreSheetEntry[]>([]);
  const [healthRecords, setHealthRecords] = useState<HealthRecord[]>([]);
  const [permits, setPermits] = useState<Permit[]>([]);
  const [batchOrders, setBatchOrders] = useState<BatchOrder[]>([]);
  const [rooms, setRooms] = useState<Room[]>([]);

  useEffect(() => {
    // Load data from localStorage or use mock data
    const storedAnimals = localStorage.getItem('etes_animals');
    if (storedAnimals) {
      setAnimals(JSON.parse(storedAnimals));
    } else {
      setAnimals(mockAnimals);
      localStorage.setItem('etes_animals', JSON.stringify(mockAnimals));
    }

    const storedScoreSheets = localStorage.getItem('etes_scoresheets');
    if (storedScoreSheets) {
      setScoreSheets(JSON.parse(storedScoreSheets));
    }

    const storedHealthRecords = localStorage.getItem('etes_healthrecords');
    if (storedHealthRecords) {
      setHealthRecords(JSON.parse(storedHealthRecords));
    }

    const storedPermits = localStorage.getItem('etes_permits');
    if (storedPermits) {
      setPermits(JSON.parse(storedPermits));
    } else {
      setPermits(mockPermits);
      localStorage.setItem('etes_permits', JSON.stringify(mockPermits));
    }
  }, []);

  const addAnimal = (animal: Animal) => {
    const newAnimals = [...animals, animal];
    setAnimals(newAnimals);
    localStorage.setItem('etes_animals', JSON.stringify(newAnimals));
  };

  const updateAnimal = (id: string, updates: Partial<Animal>) => {
    const updatedAnimals = animals.map(animal =>
      animal.id === id ? { ...animal, ...updates, updatedAt: new Date().toISOString() } : animal
    );
    setAnimals(updatedAnimals);
    localStorage.setItem('etes_animals', JSON.stringify(updatedAnimals));
  };

  const addScoreSheetEntry = (entry: ScoreSheetEntry) => {
    const newEntries = [...scoreSheets, entry];
    setScoreSheets(newEntries);
    localStorage.setItem('etes_scoresheets', JSON.stringify(newEntries));
  };

  const addHealthRecord = (record: HealthRecord) => {
    const newRecords = [...healthRecords, record];
    setHealthRecords(newRecords);
    localStorage.setItem('etes_healthrecords', JSON.stringify(newRecords));
  };

  const updateHealthRecord = (id: string, updates: Partial<HealthRecord>) => {
    const updatedRecords = healthRecords.map(record =>
      record.id === id ? { ...record, ...updates, updatedAt: new Date().toISOString() } : record
    );
    setHealthRecords(updatedRecords);
    localStorage.setItem('etes_healthrecords', JSON.stringify(updatedRecords));
  };

  const addPermit = (permit: Permit) => {
    const newPermits = [...permits, permit];
    setPermits(newPermits);
    localStorage.setItem('etes_permits', JSON.stringify(newPermits));
  };

  const updatePermit = (id: string, updates: Partial<Permit>) => {
    const updatedPermits = permits.map(permit =>
      permit.id === id ? { ...permit, ...updates, updatedAt: new Date().toISOString() } : permit
    );
    setPermits(updatedPermits);
    localStorage.setItem('etes_permits', JSON.stringify(updatedPermits));
  };

  const deletePermit = (id: string) => {
    const updatedPermits = permits.filter(permit => permit.id !== id);
    setPermits(updatedPermits);
    localStorage.setItem('etes_permits', JSON.stringify(updatedPermits));
  };

  const addBatchOrder = (batchOrder: BatchOrder) => {
    const newBatchOrders = [...batchOrders, batchOrder];
    setBatchOrders(newBatchOrders);
    localStorage.setItem('etes_batchorders', JSON.stringify(newBatchOrders));
  };

  const updateBatchOrder = (id: string, updates: Partial<BatchOrder>) => {
    const updatedBatchOrders = batchOrders.map(batchOrder =>
      batchOrder.id === id ? { ...batchOrder, ...updates, updatedAt: new Date().toISOString() } : batchOrder
    );
    setBatchOrders(updatedBatchOrders);
    localStorage.setItem('etes_batchorders', JSON.stringify(updatedBatchOrders));
  };

  const deleteBatchOrder = (id: string) => {
    const updatedBatchOrders = batchOrders.filter(batchOrder => batchOrder.id !== id);
    setBatchOrders(updatedBatchOrders);
    localStorage.setItem('etes_batchorders', JSON.stringify(updatedBatchOrders));
  };

  const getRoomById = (id: string): Room | undefined => {
    return rooms.find(room => room.id === id);
  };

  const getAnimalById = (id: string): Animal | undefined => {
    return animals.find(animal => animal.id === id);
  };

  const getHealthRecordsForAnimal = (animalId: string): HealthRecord[] => {
    return healthRecords.filter(record => record.animalId === animalId)
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  };

  const getPermitByNumber = (permitNumber: string): Permit | undefined => {
    return permits.find(permit => permit.permitNumber === permitNumber);
  };

  const getAnimalsForPermit = (permitNumber: string): Animal[] => {
    return animals.filter(animal => animal.assignedPermit === permitNumber);
  };
  return (
    <DataContext.Provider value={{
      animals,
      batches,
      scoreSheets,
      healthRecords,
      permits,
      batchOrders,
      addAnimal,
      updateAnimal,
      addScoreSheetEntry,
      addHealthRecord,
      updateHealthRecord,
      addPermit,
      updatePermit,
      deletePermit,
      addBatchOrder,
      updateBatchOrder,
      deleteBatchOrder,
      rooms,
      getRoomById,
      getAnimalById,
      getHealthRecordsForAnimal,
      getPermitByNumber,
      getAnimalsForPermit
    }}>
      {children}
    </DataContext.Provider>
  );
}

export function useData() {
  const context = useContext(DataContext);
  if (context === undefined) {
    throw new Error('useData must be used within a DataProvider');
  }
  return context;
}