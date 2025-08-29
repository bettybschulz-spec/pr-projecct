import React, { useState } from 'react';
import { Save, X, AlertCircle } from 'lucide-react';
import { useData } from '../../contexts/DataContext';
import { useAuth } from '../../contexts/AuthContext';
import { useSystemLog } from '../../contexts/SystemLogContext';
import { Animal } from '../../types/Animal';
import { ROOMS, getRoomById } from '../../types/Room';

interface AnimalFormProps {
  animal?: Animal;
  onCancel: () => void;
  onSave: () => void;
}

export default function AnimalForm({ animal, onCancel, onSave }: AnimalFormProps) {
  const { addAnimal, updateAnimal, permits } = useData();
  const { user } = useAuth();
  
  const [formData, setFormData] = useState({
    animalIdentificationNumber: animal?.animalIdentificationNumber || '',
    animalType: animal?.animalType || 'Rats',
    animalBatchId: animal?.animalBatchId || '',
    batchNumber: animal?.batchNumber || '',
    cageId: animal?.cageId || '',
    roomId: animal?.roomId || '',
    animalNumber: animal?.animalNumber || '',
    identificationNumber: animal?.identificationNumber || '',
    gender: animal?.gender || 'Male',
    status: animal?.status || 'Active',
    arrivalDate: animal?.arrivalDate || new Date().toISOString().split('T')[0],
    ageAtArrival: animal?.ageAtArrival || '',
    batchSize: animal?.batchSize || 1,
    orderInformation: animal?.orderInformation || '',
    currentStudy: animal?.currentStudy || '',
    isGeneticallyModified: animal?.isGeneticallyModified || false,
    lifespanLimit: animal?.lifespanLimit || 365,
    studyTerminationDate: animal?.studyTerminationDate || '',
    euthanasiaMethod: animal?.euthanasiaMethod || '',
    breeder: animal?.breeder || '',
    infectionDate: animal?.infectionDate || '',
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    const { type } = e.target;
    const checked = type === 'checkbox' ? (e.target as HTMLInputElement).checked : undefined;
    
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : (name === 'batchSize' || name === 'lifespanLimit' ? parseInt(value) || 0 : value)
    }));
    
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[name];
        return newErrors;
      });
    }
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.animalIdentificationNumber.trim()) {
      newErrors.animalIdentificationNumber = 'Animal Identification Number is required';
    }
    if (!formData.animalBatchId.trim()) {
      newErrors.animalBatchId = 'Animal Batch ID is required';
    }
    if (!formData.cageId.trim()) {
      newErrors.cageId = 'Cage ID is required';
    }
    if (!formData.roomId.trim()) {
      newErrors.roomId = 'Room is required';
    }
    if (!formData.animalNumber.trim()) {
      newErrors.animalNumber = 'Animal Number is required';
    }
    if (!formData.identificationNumber.trim()) {
      newErrors.identificationNumber = 'Identification Number is required';
    }
    if (formData.batchSize < 1) {
      newErrors.batchSize = 'Batch Size must be at least 1';
    }
    if (!formData.breeder.trim()) {
      newErrors.breeder = 'Breeder is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    const animalData: Animal = {
      id: animal?.id || `A${Date.now()}`,
      ...formData,
      createdAt: animal?.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      createdBy: animal?.createdBy || user?.initials || 'Unknown',
    };

    if (animal) {
      updateAnimal(animal.id, animalData);
      addLogEntry({
        actionType: 'EDIT',
        section: 'Animal Management',
        details: `Updated animal: ${animalData.animalIdentificationNumber}`,
        animalId: animalData.animalIdentificationNumber
      });
    } else {
      addAnimal(animalData);
      addLogEntry({
        actionType: 'CREATE',
        section: 'Animal Management',
        details: `Created new animal: ${animalData.animalIdentificationNumber}`,
        animalId: animalData.animalIdentificationNumber
      });
    }

    onSave();
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">
            {animal ? 'Edit Animal' : 'Add New Animal'}
          </h2>
          <p className="text-gray-600 mt-1">
            {animal ? 'Update animal information' : 'Register a new animal in the system'}
          </p>
        </div>
      </div>

      {/* Genetically Modified */}
      <div className="mt-6">
        <label className="flex items-center space-x-2">
          <input
            type="checkbox"
            name="isGeneticallyModified"
            checked={formData.isGeneticallyModified}
            onChange={handleChange}
            className="text-blue-600 focus:ring-blue-500"
          />
          <span className="text-sm font-medium text-gray-700">Genetically Modified Animal</span>
        </label>
      </div>

      <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Animal Identification Number */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Animal Identification Number *
            </label>
            <input
              type="text"
              name="animalIdentificationNumber"
              value={formData.animalIdentificationNumber}
              onChange={handleChange}
              className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                errors.animalIdentificationNumber ? 'border-red-300 bg-red-50' : 'border-gray-300'
              }`}
              placeholder="e.g., RAT-2024-001"
            />
            {errors.animalIdentificationNumber && (
              <div className="flex items-center mt-1 text-sm text-red-600">
                <AlertCircle className="w-4 h-4 mr-1" />
                {errors.animalIdentificationNumber}
              </div>
            )}
          </div>

          {/* Animal Type */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Animal Type *
            </label>
            <select
              name="animalType"
              value={formData.animalType}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="Gerbils">Gerbils</option>
              <option value="Wildlings">Wildlings</option>
              <option value="Rats">Rats</option>
              <option value="Mice">Mice</option>
            </select>
          </div>

          {/* Animal Batch ID */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Animal Batch ID *
            </label>
            <input
              type="text"
              name="animalBatchId"
              value={formData.animalBatchId}
              onChange={handleChange}
              className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                errors.animalBatchId ? 'border-red-300 bg-red-50' : 'border-gray-300'
              }`}
              placeholder="e.g., BATCH-001"
            />
            {errors.animalBatchId && (
              <div className="flex items-center mt-1 text-sm text-red-600">
                <AlertCircle className="w-4 h-4 mr-1" />
                {errors.animalBatchId}
              </div>
            )}
          </div>

          {/* Batch Number */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Batch Number
            </label>
            <input
              type="text"
              name="batchNumber"
              value={formData.batchNumber}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="e.g., BATCH-2024-001 (leave empty for individual animals)"
            />
          </div>

          {/* Cage ID */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Cage ID *
            </label>
            <input
              type="text"
              name="cageId"
              value={formData.cageId}
              onChange={handleChange}
              className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                errors.cageId ? 'border-red-300 bg-red-50' : 'border-gray-300'
              }`}
              placeholder="e.g., C001"
            />
            {errors.cageId && (
              <div className="flex items-center mt-1 text-sm text-red-600">
                <AlertCircle className="w-4 h-4 mr-1" />
                {errors.cageId}
              </div>
            )}
          </div>

          {/* Room */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Room *
            </label>
            <select
              name="roomId"
              value={formData.roomId}
              onChange={handleChange}
              className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                errors.roomId ? 'border-red-300 bg-red-50' : 'border-gray-300'
              }`}
            >
              <option value="">Select Room</option>
              {ROOMS.map(room => (
                <option key={room.id} value={room.id}>
                  {room.name}
                </option>
              ))}
            </select>
            {errors.roomId && (
              <div className="flex items-center mt-1 text-sm text-red-600">
                <AlertCircle className="w-4 h-4 mr-1" />
                {errors.roomId}
              </div>
            )}
          </div>

          {/* Animal Number */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Animal Number *
            </label>
            <input
              type="text"
              name="animalNumber"
              value={formData.animalNumber}
              onChange={handleChange}
              className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                errors.animalNumber ? 'border-red-300 bg-red-50' : 'border-gray-300'
              }`}
              placeholder="e.g., 1"
            />
            {errors.animalNumber && (
              <div className="flex items-center mt-1 text-sm text-red-600">
                <AlertCircle className="w-4 h-4 mr-1" />
                {errors.animalNumber}
              </div>
            )}
          </div>

          {/* Identification Number */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Identification Number *
            </label>
            <input
              type="text"
              name="identificationNumber"
              value={formData.identificationNumber}
              onChange={handleChange}
              className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                errors.identificationNumber ? 'border-red-300 bg-red-50' : 'border-gray-300'
              }`}
              placeholder="e.g., ID001"
            />
            {errors.identificationNumber && (
              <div className="flex items-center mt-1 text-sm text-red-600">
                <AlertCircle className="w-4 h-4 mr-1" />
                {errors.identificationNumber}
              </div>
            )}
          </div>

          {/* Gender */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Gender
            </label>
            <select
              name="gender"
              value={formData.gender}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="Male">Male</option>
              <option value="Female">Female</option>
            </select>
          </div>

          {/* Status */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Status
            </label>
            <select
              name="status"
              value={formData.status}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="Active">Active</option>
              <option value="Deceased">Deceased</option>
              <option value="Transferred">Transferred</option>
              <option value="Study Complete">Study Complete</option>
            </select>
          </div>

          {/* Breeder */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Breeder *
            </label>
            <input
              type="text"
              name="breeder"
              value={formData.breeder}
              onChange={handleChange}
              className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                errors.breeder ? 'border-red-300 bg-red-50' : 'border-gray-300'
              }`}
              placeholder="e.g., Charles River Laboratories"
            />
            {errors.breeder && (
              <div className="flex items-center mt-1 text-sm text-red-600">
                <AlertCircle className="w-4 h-4 mr-1" />
                {errors.breeder}
              </div>
            )}
          </div>

          {/* Arrival Date */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Arrival Date
            </label>
            <input
              type="date"
              name="arrivalDate"
              value={formData.arrivalDate}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          {/* Infection Date */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Infection Date
            </label>
            <input
              type="date"
              name="infectionDate"
              value={formData.infectionDate}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          {/* Age at Arrival */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Age at Arrival
            </label>
            <input
              type="text"
              name="ageAtArrival"
              value={formData.ageAtArrival}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="e.g., 6-8 weeks, 3 months"
            />
          </div>

          {/* Batch Size */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Batch Size *
            </label>
            <input
              type="number"
              name="batchSize"
              value={formData.batchSize}
              onChange={handleChange}
              min="1"
              className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                errors.batchSize ? 'border-red-300 bg-red-50' : 'border-gray-300'
              }`}
            />
            {errors.batchSize && (
              <div className="flex items-center mt-1 text-sm text-red-600">
                <AlertCircle className="w-4 h-4 mr-1" />
                {errors.batchSize}
              </div>
            )}
          </div>

          {/* Current Study */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Current Study
            </label>
            <input
              type="text"
              name="currentStudy"
              value={formData.currentStudy}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="e.g., CANCER-2024-01"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Assigned Permit
            </label>
            <select
              name="assignedPermit"
              value={formData.assignedPermit}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="">Select Permit</option>
              {permits
                .filter(permit => permit.status === 'Active' && permit.animalTypes.includes(formData.animalType))
                .map(permit => (
                  <option key={permit.id} value={permit.permitNumber}>
                    {permit.permitNumber} - {permit.title}
                  </option>
                ))}
            </select>
            {permits.filter(permit => permit.status === 'Active' && permit.animalTypes.includes(formData.animalType)).length === 0 && (
              <p className="text-sm text-amber-600 mt-1">
                No active permits available for {formData.animalType}
              </p>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div>

            {/* Lifespan Limit */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Lifespan Limit (days)
              </label>
              <input
                type="number"
                name="lifespanLimit"
                value={formData.lifespanLimit}
                onChange={handleChange}
                min="1"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="365"
              />
            </div>

            {/* Study Termination Date */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Study Termination Date
              </label>
              <input
                type="date"
                name="studyTerminationDate"
                value={formData.studyTerminationDate}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            {/* Euthanasia Method */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Euthanasia Method
              </label>
              <select
                name="euthanasiaMethod"
                value={formData.euthanasiaMethod}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="">Select Method</option>
                <option value="CO2">CO2 Asphyxiation</option>
                <option value="Anesthetic Overdose">Anesthetic Overdose</option>
                <option value="Cervical Dislocation">Cervical Dislocation</option>
                <option value="Pentobarbital">Pentobarbital Injection</option>
                <option value="Other">Other</option>
              </select>
            </div>
          </div>
        </div>

        {/* Order Information */}
        <div className="mt-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Order Information
          </label>
          <textarea
            name="orderInformation"
            value={formData.orderInformation}
            onChange={handleChange}
            rows={3}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="Enter order details, study information, or special requirements..."
          />
        </div>

        {/* Form Actions */}
        <div className="flex justify-end space-x-4 mt-8 pt-6 border-t border-gray-200">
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
            <span>{animal ? 'Update Animal' : 'Add Animal'}</span>
          </button>
        </div>
      </form>
    </div>
  );
}