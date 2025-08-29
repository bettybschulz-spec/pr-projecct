import React, { useState } from 'react';
import { Save, Calendar, Clock, User, FileText, AlertCircle, CheckSquare } from 'lucide-react';
import { useData } from '../../contexts/DataContext';
import { useAuth } from '../../contexts/AuthContext';
import { ScoreSheetEntry } from '../../types/ScoreSheet';

export default function ScoreSheetForm() {
  const { animals, addScoreSheetEntry } = useData();
  const { user } = useAuth();

  const [formData, setFormData] = useState({
    animalIdentificationNumber: '',
    animalBatch: '',
    cageId: '',
    animalNumber: '',
    identificationNumber: '',
    date: new Date().toISOString().split('T')[0],
    time: new Date().toTimeString().slice(0, 5),
    visa: user?.initials || '',
    role: 'Animal Keeper' as 'Animal Keeper' | 'Experimental Executor',
    eventType: 'Daily Check' as ScoreSheetEntry['eventType'],
    symptoms: [] as string[],
    treatmentLocation: '',
    treatmentType: '',
    notes: '',
    allOtherAnimalsOk: false,
    images: [] as string[]
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [availableSymptoms] = useState([
    'Weight Loss', 'Lethargy', 'Loss of Appetite', 'Abnormal Posture',
    'Respiratory Distress', 'Abnormal Discharge', 'Skin Lesions', 'Behavioral Changes',
    'Dehydration', 'Abnormal Grooming', 'Vocalization', 'Other'
  ]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? (e.target as HTMLInputElement).checked : value
    }));
    
    // Auto-populate related fields when animal is selected
    if (name === 'animalIdentificationNumber') {
      const selectedAnimal = animals.find(animal => 
        animal.animalIdentificationNumber === value
      );
      if (selectedAnimal) {
        setFormData(prev => ({
          ...prev,
          animalBatch: selectedAnimal.animalBatchId,
          cageId: selectedAnimal.cageId,
          animalNumber: selectedAnimal.animalNumber,
          identificationNumber: selectedAnimal.identificationNumber
        }));
      }
    }

    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[name];
        return newErrors;
      });
    }
  };

  const handleSymptomChange = (symptom: string, checked: boolean) => {
    setFormData(prev => ({
      ...prev,
      symptoms: checked 
        ? [...prev.symptoms, symptom]
        : prev.symptoms.filter(s => s !== symptom)
    }));
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.animalIdentificationNumber) {
      newErrors.animalIdentificationNumber = 'Animal Identification Number is required';
    }
    if (!formData.date) {
      newErrors.date = 'Date is required';
    }
    if (!formData.time) {
      newErrors.time = 'Time is required';
    }
    if (!formData.visa) {
      newErrors.visa = 'Visa (initials) is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    const scoreSheetEntry: ScoreSheetEntry = {
      id: `SS${Date.now()}`,
      ...formData,
      createdAt: new Date().toISOString(),
      createdBy: user?.initials || 'Unknown'
    };

    addScoreSheetEntry(scoreSheetEntry);
    
    // Reset form
    setFormData({
      animalIdentificationNumber: '',
      animalBatch: '',
      cageId: '',
      animalNumber: '',
      identificationNumber: '',
      date: new Date().toISOString().split('T')[0],
      time: new Date().toTimeString().slice(0, 5),
      visa: user?.initials || '',
      role: 'Animal Keeper',
      eventType: 'Daily Check',
      symptoms: [],
      treatmentLocation: '',
      treatmentType: '',
      notes: '',
      allOtherAnimalsOk: false,
      images: []
    });

    alert('Score Sheet entry saved successfully!');
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900">Score Sheet</h1>
        <p className="text-gray-600 mt-2">Digital version of the animal monitoring score sheet</p>
      </div>

      <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 space-y-6">
        {/* Animal Identification Section */}
        <div className="border-b border-gray-200 pb-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
            <FileText className="w-5 h-5 mr-2" />
            Animal Identification
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Animal Identification Number *
              </label>
              <select
                name="animalIdentificationNumber"
                value={formData.animalIdentificationNumber}
                onChange={handleChange}
                className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                  errors.animalIdentificationNumber ? 'border-red-300 bg-red-50' : 'border-gray-300'
                }`}
              >
                <option value="">Select Animal</option>
                {animals.filter(a => a.status === 'Active').map(animal => (
                  <option key={animal.id} value={animal.animalIdentificationNumber}>
                    {animal.animalIdentificationNumber}
                  </option>
                ))}
              </select>
              {errors.animalIdentificationNumber && (
                <div className="flex items-center mt-1 text-sm text-red-600">
                  <AlertCircle className="w-4 h-4 mr-1" />
                  {errors.animalIdentificationNumber}
                </div>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Animal Batch
              </label>
              <input
                type="text"
                name="animalBatch"
                value={formData.animalBatch}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                readOnly
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Cage ID
              </label>
              <input
                type="text"
                name="cageId"
                value={formData.cageId}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                readOnly
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Animal Number
              </label>
              <input
                type="text"
                name="animalNumber"
                value={formData.animalNumber}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                readOnly
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Identification Number
              </label>
              <input
                type="text"
                name="identificationNumber"
                value={formData.identificationNumber}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                readOnly
              />
            </div>
          </div>
        </div>

        {/* Documentation Details Section */}
        <div className="border-b border-gray-200 pb-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
            <Calendar className="w-5 h-5 mr-2" />
            Documentation Details
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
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
                Visa (Initials) *
              </label>
              <input
                type="text"
                name="visa"
                value={formData.visa}
                onChange={handleChange}
                className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                  errors.visa ? 'border-red-300 bg-red-50' : 'border-gray-300'
                }`}
                placeholder="Your initials"
              />
              {errors.visa && (
                <div className="flex items-center mt-1 text-sm text-red-600">
                  <AlertCircle className="w-4 h-4 mr-1" />
                  {errors.visa}
                </div>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Role
              </label>
              <select
                name="role"
                value={formData.role}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="Animal Keeper">Animal Keeper</option>
                <option value="Experimental Executor">Experimental Executor</option>
              </select>
            </div>
          </div>
        </div>

        {/* Event Type Section */}
        <div className="border-b border-gray-200 pb-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Event Type</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2">
            {(['Arrival', 'Infection/Test Start', 'Treatment', 'Test End/Dissection', 'Daily Check', 'Incident'] as ScoreSheetEntry['eventType'][]).map(eventType => (
              <label key={eventType} className="flex items-center space-x-2 p-2 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer">
                <input
                  type="radio"
                  name="eventType"
                  value={eventType}
                  checked={formData.eventType === eventType}
                  onChange={handleChange}
                  className="text-blue-600 focus:ring-blue-500"
                />
                <span className="text-sm">{eventType}</span>
              </label>
            ))}
          </div>
        </div>

        {/* Symptoms Section */}
        <div className="border-b border-gray-200 pb-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Type and Location of Symptoms</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2 mb-4">
            {availableSymptoms.map(symptom => (
              <label key={symptom} className="flex items-center space-x-2 p-2 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.symptoms.includes(symptom)}
                  onChange={(e) => handleSymptomChange(symptom, e.target.checked)}
                  className="text-blue-600 focus:ring-blue-500"
                />
                <span className="text-sm">{symptom}</span>
              </label>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Treatment Location
              </label>
              <input
                type="text"
                name="treatmentLocation"
                value={formData.treatmentLocation}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Specify location if applicable"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Treatment Type
              </label>
              <input
                type="text"
                name="treatmentType"
                value={formData.treatmentType}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Specify treatment if applicable"
              />
            </div>
          </div>
        </div>

        {/* Additional Information Section */}
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Notes
            </label>
            <textarea
              name="notes"
              value={formData.notes}
              onChange={handleChange}
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Additional observations or notes..."
            />
          </div>

          <div>
            <label className="flex items-center space-x-2">
              <input
                type="checkbox"
                name="allOtherAnimalsOk"
                checked={formData.allOtherAnimalsOk}
                onChange={handleChange}
                className="text-blue-600 focus:ring-blue-500"
              />
              <span className="text-sm font-medium text-gray-700 flex items-center">
                <CheckSquare className="w-4 h-4 mr-1" />
                All other animals in the batch OK
              </span>
            </label>
          </div>
        </div>

        {/* Form Actions */}
        <div className="flex justify-end space-x-4 pt-6 border-t border-gray-200">
          <button
            type="button"
            className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors duration-200"
            onClick={() => {
              if (confirm('Are you sure you want to clear the form?')) {
                setFormData({
                  animalIdentificationNumber: '',
                  animalBatch: '',
                  cageId: '',
                  animalNumber: '',
                  identificationNumber: '',
                  date: new Date().toISOString().split('T')[0],
                  time: new Date().toTimeString().slice(0, 5),
                  visa: user?.initials || '',
                  role: 'Animal Keeper',
                  eventType: 'Daily Check',
                  symptoms: [],
                  treatmentLocation: '',
                  treatmentType: '',
                  notes: '',
                  allOtherAnimalsOk: false,
                  images: []
                });
              }
            }}
          >
            Clear Form
          </button>
          <button
            type="submit"
            className="flex items-center space-x-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition-colors duration-200"
          >
            <Save className="w-4 h-4" />
            <span>Save Score Sheet Entry</span>
          </button>
        </div>
      </form>
    </div>
  );
}