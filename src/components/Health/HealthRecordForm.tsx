import React, { useState } from 'react';
import { Save, X, Plus, Trash2, AlertCircle, Camera, CheckCircle } from 'lucide-react';
import { useData } from '../../contexts/DataContext';
import { useAuth } from '../../contexts/AuthContext';
import { useSystemLog } from '../../contexts/SystemLogContext';
import { HealthRecord, Symptom, Treatment } from '../../types/HealthRecord';
import SymptomScoreSelector from './SymptomScoreSelector';

interface HealthRecordFormProps {
  record?: HealthRecord;
  animalId?: string;
  onCancel: () => void;
  onSave: () => void;
}

export default function HealthRecordForm({ record, animalId, onCancel, onSave }: HealthRecordFormProps) {
  const { animals, addHealthRecord, updateHealthRecord, getHealthRecordsForAnimal } = useData();
  const { user } = useAuth();
  const { addLogEntry } = useSystemLog();

  const [formData, setFormData] = useState({
    animalId: record?.animalId || animalId || '',
    date: record?.date || new Date().toISOString().split('T')[0],
    time: record?.time || new Date().toTimeString().slice(0, 5),
    assessedBy: record?.assessedBy || user?.fullName || '',
    assessorInitials: record?.assessorInitials || user?.initials || '',
    assessorRole: record?.assessorRole || 'Animal Keeper' as 'Animal Keeper' | 'Experimental Executor',
    overallStatus: record?.overallStatus || 'Normal' as HealthRecord['overallStatus'],
    weight: record?.weight || '',
    notes: record?.notes || '',
    transferredFromPrevious: record?.transferredFromPrevious || false,
    dentalCheck: record?.dentalCheck || false,
    bloodSampling: record?.bloodSampling || false,
  });

  const [symptoms, setSymptoms] = useState<Symptom[]>(record?.symptoms || []);
  const [treatments, setTreatments] = useState<Treatment[]>(record?.treatments || []);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [selectedScores, setSelectedScores] = useState<number[]>([]);
  const [scoreNotes, setScoreNotes] = useState('');
  const [useScoreSheet, setUseScoreSheet] = useState(record?.assignedPermit ? true : false); // Default to true if permit assigned
  const [imageFiles, setImageFiles] = useState<string[]>(record?.images || []);
  const [isDataAutoPopulated, setIsDataAutoPopulated] = useState(false);

  const availableSymptomTypes = [
    'Weight Loss', 'Lethargy', 'Loss of Appetite', 'Abnormal Posture',
    'Respiratory Distress', 'Abnormal Discharge', 'Skin Lesions', 'Behavioral Changes',
    'Dehydration', 'Abnormal Grooming', 'Vocalization', 'Tumor Growth', 
    'Mobility Issues', 'Other'
  ];

  const availableTreatmentTypes = [
    'Medication', 'Wound Care', 'Monitoring', 'Dietary Change',
    'Environmental Modification', 'Pain Management', 'Antibiotic', 'Other'
  ];

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? (e.target as HTMLInputElement).checked : 
              name === 'weight' ? (value ? parseFloat(value) : '') : value
    }));
    
    // Auto-populate assessor info when animal changes
    if (name === 'animalId') {
      setFormData(prev => ({
        ...prev,
        assessedBy: user?.fullName || '',
        assessorInitials: user?.initials || ''
      }));
    }
  };

  const addSymptom = () => {
    const newSymptom: Symptom = {
      id: `S${Date.now()}`,
      type: 'Weight Loss',
      location: '',
      severity: 'Mild',
      description: '',
      firstObserved: formData.date,
      status: 'Active'
    };
    setSymptoms([...symptoms, newSymptom]);
  };

  const updateSymptom = (id: string, updates: Partial<Symptom>) => {
    setSymptoms(symptoms.map(symptom => 
      symptom.id === id ? { ...symptom, ...updates } : symptom
    ));
  };

  const removeSymptom = (id: string) => {
    setSymptoms(symptoms.filter(symptom => symptom.id !== id));
  };

  const addTreatment = () => {
    const newTreatment: Treatment = {
      id: `T${Date.now()}`,
      type: 'Medication',
      administration: 'Oral',
      administeredAt: `${formData.date}T${formData.time}`,
      administeredBy: formData.assessedBy,
      notes: ''
    };
    setTreatments([...treatments, newTreatment]);
  };

  const updateTreatment = (id: string, updates: Partial<Treatment>) => {
    setTreatments(treatments.map(treatment => 
      treatment.id === id ? { ...treatment, ...updates } : treatment
    ));
  };

  const removeTreatment = (id: string) => {
    setTreatments(treatments.filter(treatment => treatment.id !== id));
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files) {
      const fileNames = Array.from(files).map(file => file.name);
      setImageFiles(prev => [...prev, ...fileNames]);
    }
  };

  const removeImage = (index: number) => {
    setImageFiles(prev => prev.filter((_, i) => i !== index));
  };

  const transferPreviousSymptoms = () => {
    const previousRecords = getHealthRecordsForAnimal(formData.animalId);
    const lastRecord = previousRecords[0];
    
    if (lastRecord && lastRecord.symptoms.length > 0) {
      const transferredSymptoms = lastRecord.symptoms
        .filter(s => s.status === 'Active' || s.status === 'Worsening')
        .map(symptom => ({
          ...symptom,
          id: `S${Date.now()}_${symptom.id}`,
          firstObserved: symptom.firstObserved // Keep original first observed date
        }));
      
      setSymptoms([...symptoms, ...transferredSymptoms]);
      setFormData(prev => ({ ...prev, transferredFromPrevious: true }));
    }
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.animalId) {
      newErrors.animalId = 'Animal selection is required';
    }
    if (!formData.date) {
      newErrors.date = 'Date is required';
    }
    if (!formData.time) {
      newErrors.time = 'Time is required';
    }
    if (!formData.assessedBy) {
      newErrors.assessedBy = 'Assessor name is required';
    }
    if (!formData.assessorInitials) {
      newErrors.assessorInitials = 'Assessor initials are required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    // Calculate weight loss percentage if previous weight exists
    const previousRecords = formData.animalId ? getHealthRecordsForAnimal(formData.animalId) : [];
    const lastRecordWithWeight = previousRecords.find(r => r.weight && r.weight > 0);
    let weightLossPercentage = 0;
    let hasWeightAlert = false;
    
    if (formData.weight && lastRecordWithWeight && lastRecordWithWeight.weight) {
      weightLossPercentage = ((lastRecordWithWeight.weight - formData.weight) / lastRecordWithWeight.weight) * 100;
      hasWeightAlert = weightLossPercentage > 10; // Alert if more than 10% weight loss
    }

    const healthRecord: HealthRecord = {
      id: record?.id || `HR${Date.now()}`,
      ...formData,
      previousWeight: lastRecordWithWeight?.weight,
      weightLossPercentage: weightLossPercentage > 0 ? weightLossPercentage : undefined,
      hasWeightAlert,
      hasCriticalScore: false, // This would be calculated based on score sheet if used
      symptoms,
      treatments,
      images: record?.images || [],
      createdAt: record?.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    if (record) {
      updateHealthRecord(record.id, healthRecord);
      addLogEntry({
        actionType: 'EDIT',
        section: 'Health Assessment',
        details: `Updated health record for animal: ${selectedAnimal?.animalIdentificationNumber}`,
        animalId: selectedAnimal?.animalIdentificationNumber
      });
    } else {
      addHealthRecord(healthRecord);
      addLogEntry({
        actionType: 'CREATE',
        section: 'Health Assessment',
        details: `Created health record for animal: ${selectedAnimal?.animalIdentificationNumber}`,
        animalId: selectedAnimal?.animalIdentificationNumber
      });
    }

    onSave();
  };

  const selectedAnimal = animals.find(a => a.id === formData.animalId);
  const previousRecords = formData.animalId ? getHealthRecordsForAnimal(formData.animalId) : [];
  const hasActiveSymptoms = previousRecords.length > 0 && 
    previousRecords[0].symptoms.some(s => s.status === 'Active' || s.status === 'Worsening');

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">
            {record ? 'Edit Health Record' : 'New Health Assessment'}
          </h2>
          <p className="text-gray-600 mt-1">
            {record ? 'Update health assessment information' : 'Record daily health status and observations'}
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 space-y-6">
        {/* Animal and Assessment Details */}
        <div className="border-b border-gray-200 pb-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Assessment Details</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Animal *
              </label>
              <select
                name="animalId"
                value={formData.animalId}
                onChange={handleChange}
                className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                  errors.animalId ? 'border-red-300 bg-red-50' : 'border-gray-300'
                }`}
                disabled={!!record} // Prevent changing animal for existing records
              >
                <option value="">Select Animal</option>
                {animals.filter(a => a.status === 'Active').map(animal => (
                  <option key={animal.id} value={animal.id}>
                    {animal.animalIdentificationNumber} - Cage {animal.cageId}
                  </option>
                ))}
              </select>
              {errors.animalId && (
                <div className="flex items-center mt-1 text-sm text-red-600">
                  <AlertCircle className="w-4 h-4 mr-1" />
                  {errors.animalId}
                </div>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Date *
              </label>
              <input
                type="date"
                name="date"
                value={formData.date}
                onChange={handleChange}
                className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                  errors.date ? 'border-red-300 bg-red-50' : 'border-gray-300'
                }`}
              />
              {errors.date && (
                <div className="flex items-center mt-1 text-sm text-red-600">
                  <AlertCircle className="w-4 h-4 mr-1" />
                  {errors.date}
                </div>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Time *
              </label>
              <input
                type="time"
                name="time"
                value={formData.time}
                onChange={handleChange}
                className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                  errors.time ? 'border-red-300 bg-red-50' : 'border-gray-300'
                }`}
              />
              {errors.time && (
                <div className="flex items-center mt-1 text-sm text-red-600">
                  <AlertCircle className="w-4 h-4 mr-1" />
                  {errors.time}
                </div>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Assessed By *
              </label>
              <input
                type="text"
                name="assessedBy"
                value={formData.assessedBy}
                onChange={handleChange}
                readOnly
                className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                  errors.assessedBy ? 'border-red-300 bg-red-50' : 'border-gray-300'
                } bg-gray-50`}
              />
              {errors.assessedBy && (
                <div className="flex items-center mt-1 text-sm text-red-600">
                  <AlertCircle className="w-4 h-4 mr-1" />
                  {errors.assessedBy}
                </div>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Initials *
              </label>
              <input
                type="text"
                name="assessorInitials"
                value={formData.assessorInitials}
                onChange={handleChange}
                readOnly
                className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                  errors.assessorInitials ? 'border-red-300 bg-red-50' : 'border-gray-300'
                } bg-gray-50`}
              />
              {errors.assessorInitials && (
                <div className="flex items-center mt-1 text-sm text-red-600">
                  <AlertCircle className="w-4 h-4 mr-1" />
                  {errors.assessorInitials}
                </div>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Role
              </label>
              <select
                name="assessorRole"
                value={formData.assessorRole}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="Animal Keeper">Animal Keeper</option>
                <option value="Experimental Executor">Experimental Executor</option>
              </select>
            </div>
          </div>

          <div className="mt-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Overall Status
            </label>
            <select
              name="overallStatus"
              value={formData.overallStatus}
              onChange={handleChange}
              className="w-full max-w-xs px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="Normal">Normal</option>
              <option value="Mild Concern">Mild Concern</option>
              <option value="Significant Concern">Significant Concern</option>
              <option value="Critical">Critical</option>
            </select>
          </div>
        </div>

        {/* Health Checks */}
        <div className="border-b border-gray-200 pb-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Physical Assessment</h3>
          
          {/* Weight Assessment */}
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Current Weight (grams)
            </label>
            <div className="flex items-center space-x-4">
              <input
                type="number"
                name="weight"
                value={formData.weight}
                onChange={handleChange}
                step="0.1"
                min="0"
                className="w-32 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="0.0"
              />
              {formData.animalId && (() => {
                const previousRecords = getHealthRecordsForAnimal(formData.animalId);
                const lastRecordWithWeight = previousRecords.find(r => r.weight && r.weight > 0);
                if (lastRecordWithWeight && formData.weight) {
                  const weightChange = formData.weight - lastRecordWithWeight.weight;
                  const weightChangePercentage = (weightChange / lastRecordWithWeight.weight) * 100;
                  return (
                    <div className="text-sm">
                      <span className="text-gray-600">
                        Previous: {lastRecordWithWeight.weight}g
                      </span>
                      <span className={`ml-2 font-medium ${
                        weightChange < 0 ? 'text-red-600' : weightChange > 0 ? 'text-green-600' : 'text-gray-600'
                      }`}>
                        ({weightChange > 0 ? '+' : ''}{weightChange.toFixed(1)}g, {weightChangePercentage.toFixed(1)}%)
                      </span>
                      {weightChangePercentage < -10 && (
                        <span className="ml-2 px-2 py-1 bg-red-100 text-red-800 text-xs rounded-full">
                          ⚠️ Significant Loss
                        </span>
                      )}
                    </div>
                  );
                }
                return null;
              })()}
            </div>
          </div>

          {/* Health Checks */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="flex items-center space-x-2 p-3 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer">
                <input
                  type="checkbox"
                  name="dentalCheck"
                  checked={formData.dentalCheck}
                  onChange={handleChange}
                  className="text-blue-600 focus:ring-blue-500"
                />
                <span className="text-sm font-medium text-gray-700">Dental Check Performed</span>
              </label>
            </div>
            <div>
              <label className="flex items-center space-x-2 p-3 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer">
                <input
                  type="checkbox"
                  name="bloodSampling"
                  checked={formData.bloodSampling}
                  onChange={handleChange}
                  className="text-blue-600 focus:ring-blue-500"
                />
                <span className="text-sm font-medium text-gray-700">Blood Sampling Performed</span>
              </label>
            </div>
          </div>
        </div>






        {/* Previous Symptoms Transfer */}
        {hasActiveSymptoms && !formData.transferredFromPrevious && (
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-blue-900">Previous Active Symptoms Found</p>
                <p className="text-sm text-blue-700 mt-1">
                  This animal has active symptoms from the previous assessment. Would you like to transfer them?
                </p>
              </div>
              <button
                type="button"
                onClick={transferPreviousSymptoms}
                className="px-3 py-2 bg-blue-600 text-white text-sm rounded-md hover:bg-blue-700 transition-colors duration-200"
              >
                Transfer Symptoms
              </button>
            </div>
          </div>
        )}

        {/* Symptoms Section */}
        <div className="border-b border-gray-200 pb-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-medium text-gray-900">Symptoms</h3>
            <div className="flex items-center space-x-4">
              <label className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  checked={useScoreSheet}
                  onChange={(e) => setUseScoreSheet(e.target.checked)}
                  disabled={!selectedAnimal?.assignedPermit}
                  className="text-blue-600 focus:ring-blue-500"
                />
                <span className={`text-sm font-medium ${!selectedAnimal?.assignedPermit ? 'text-gray-400' : 'text-gray-700'}`}>
                  Use Score Sheet {!selectedAnimal?.assignedPermit && '(No permit assigned)'}
                </span>
              </label>
              {!useScoreSheet && (
                <button
                  type="button"
                  onClick={addSymptom}
                  className="flex items-center space-x-2 bg-blue-600 hover:bg-blue-700 text-white px-3 py-2 rounded-md text-sm transition-colors duration-200"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add Symptom</span>
                </button>
              )}
            </div>
          </div>

          {useScoreSheet && selectedAnimal?.currentStudy ? (
            <SymptomScoreSelector
              permitNumber={selectedAnimal.assignedPermit || ''}
              selectedScores={selectedScores}
              onScoreChange={setSelectedScores}
              onNotesChange={setScoreNotes}
              notes={scoreNotes}
            />
          ) : !useScoreSheet && symptoms.length > 0 ? (
            <div className="space-y-4">
              {symptoms.map((symptom, index) => (
                <div key={symptom.id} className="bg-gray-50 rounded-lg p-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Symptom Type
                      </label>
                      <select
                        value={symptom.type}
                        onChange={(e) => updateSymptom(symptom.id, { type: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      >
                        {availableSymptomTypes.map(type => (
                          <option key={type} value={type}>{type}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Location
                      </label>
                      <input
                        type="text"
                        value={symptom.location}
                        onChange={(e) => updateSymptom(symptom.id, { location: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        placeholder="e.g., left paw, abdomen"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Severity
                      </label>
                      <select
                        value={symptom.severity}
                        onChange={(e) => updateSymptom(symptom.id, { severity: e.target.value as Symptom['severity'] })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      >
                        <option value="Mild">Mild</option>
                        <option value="Moderate">Moderate</option>
                        <option value="Severe">Severe</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Status
                      </label>
                      <select
                        value={symptom.status}
                        onChange={(e) => updateSymptom(symptom.id, { status: e.target.value as Symptom['status'] })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      >
                        <option value="Active">Active</option>
                        <option value="Improving">Improving</option>
                        <option value="Worsening">Worsening</option>
                        <option value="Resolved">Resolved</option>
                      </select>
                    </div>
                  </div>

                  <div className="mt-3">
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Description
                    </label>
                    <div className="flex items-start space-x-2">
                      <textarea
                        value={symptom.description}
                        onChange={(e) => updateSymptom(symptom.id, { description: e.target.value })}
                        rows={2}
                        className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        placeholder="Detailed description of the symptom..."
                      />
                      <button
                        type="button"
                        onClick={() => removeSymptom(symptom.id)}
                        className="p-2 text-red-600 hover:text-red-800 hover:bg-red-50 rounded-md transition-colors duration-200"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-gray-500">
              <p>{useScoreSheet ? 'Select symptoms from the score sheet above' : 'No symptoms recorded'}</p>
              <p className="text-sm mt-1">
                {useScoreSheet 
                  ? 'Use the score sheet to select observed symptoms by their numbers'
                  : 'Click "Add Symptom" to record any observed symptoms'
                }
              </p>
            </div>
          )}
        </div>

        {/* Treatments Section */}
        <div className="border-b border-gray-200 pb-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-medium text-gray-900">Treatments</h3>
            <button
              type="button"
              onClick={addTreatment}
              className="flex items-center space-x-2 bg-green-600 hover:bg-green-700 text-white px-3 py-2 rounded-md text-sm transition-colors duration-200"
            >
              <Plus className="w-4 h-4" />
              <span>Add Treatment</span>
            </button>
          </div>

          {treatments.length > 0 ? (
            <div className="space-y-4">
              {treatments.map((treatment) => (
                <div key={treatment.id} className="bg-gray-50 rounded-lg p-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Treatment Type
                      </label>
                      <select
                        value={treatment.type}
                        onChange={(e) => updateTreatment(treatment.id, { type: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      >
                        {availableTreatmentTypes.map(type => (
                          <option key={type} value={type}>{type}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Medication
                      </label>
                      <input
                        type="text"
                        value={treatment.medication || ''}
                        onChange={(e) => updateTreatment(treatment.id, { medication: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        placeholder="Medication name"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Dosage
                      </label>
                      <input
                        type="text"
                        value={treatment.dosage || ''}
                        onChange={(e) => updateTreatment(treatment.id, { dosage: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        placeholder="e.g., 5mg, 0.1ml"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Administration
                      </label>
                      <select
                        value={treatment.administration}
                        onChange={(e) => updateTreatment(treatment.id, { administration: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      >
                        <option value="Oral">Oral</option>
                        <option value="Injection">Injection</option>
                        <option value="Topical">Topical</option>
                        <option value="Intravenous">Intravenous</option>
                        <option value="Subcutaneous">Subcutaneous</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Next Due Date
                      </label>
                      <input
                        type="datetime-local"
                        value={treatment.nextDue || ''}
                        onChange={(e) => updateTreatment(treatment.id, { nextDue: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                    </div>

                    <div className="flex items-end">
                      <button
                        type="button"
                        onClick={() => removeTreatment(treatment.id)}
                        className="p-2 text-red-600 hover:text-red-800 hover:bg-red-50 rounded-md transition-colors duration-200"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <div className="mt-3">
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Notes
                    </label>
                    <textarea
                      value={treatment.notes}
                      onChange={(e) => updateTreatment(treatment.id, { notes: e.target.value })}
                      rows={2}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="Treatment notes, observations, or special instructions..."
                    />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-gray-500">
              <p>No treatments recorded</p>
              <p className="text-sm mt-1">Click "Add Treatment" to record any treatments administered</p>
            </div>
          )}
        </div>

        {/* Additional Notes */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            General Notes
          </label>
          <textarea
            name="notes"
            value={formData.notes}
            onChange={handleChange}
            rows={4}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="Overall observations, behavior changes, or other relevant notes..."
          />
        </div>

        {/* Photo Documentation */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Photo Documentation
          </label>
          <div className="space-y-3">
            <input
              type="file"
              multiple
              accept="image/*"
              onChange={handleImageUpload}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
            {imageFiles.length > 0 && (
              <div className="space-y-2">
                <p className="text-sm font-medium text-gray-700">Uploaded Images:</p>
                <div className="flex flex-wrap gap-2">
                  {imageFiles.map((fileName, index) => (
                    <div key={index} className="flex items-center space-x-2 bg-gray-100 px-3 py-1 rounded-md">
                      <Camera className="w-4 h-4 text-gray-600" />
                      <span className="text-sm text-gray-700">{fileName}</span>
                      <button
                        type="button"
                        onClick={() => removeImage(index)}
                        className="text-red-600 hover:text-red-800"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
        {/* Form Actions */}
        <div className="flex justify-end space-x-4 pt-6 border-t border-gray-200">
          <button
            type="button"
            onClick={onCancel}
            className="flex items-center space-x-2 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors duration-200"
          >
            <X className="w-4 h-4" />
            <span>Cancel</span>
          </button>
          <button
            type="submit"
            className="flex items-center space-x-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition-colors duration-200"
          >
            <Save className="w-4 h-4" />
            <span>{record ? 'Update Assessment' : 'Save Assessment'}</span>
          </button>
        </div>
      </form>
    </div>
  );
}