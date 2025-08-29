import React, { useState } from 'react';
import { Save, X, AlertCircle, Calendar } from 'lucide-react';
import { useData } from '../../contexts/DataContext';
import { useAuth } from '../../contexts/AuthContext';
import { Permit } from '../../types/Permit';

interface PermitFormProps {
  permit?: Permit;
  onCancel: () => void;
  onSave: () => void;
}

export default function PermitForm({ permit, onCancel, onSave }: PermitFormProps) {
  const { addPermit, updatePermit } = useData();
  const { user } = useAuth();

  // Mock score sheet templates - in production this would come from your database
  const scoreSheetTemplates = [
    { id: 'ST001', title: 'Cancer Research Protocol', permitNumber: 'PERMIT-2024-001' },
    { id: 'ST002', title: 'Behavioral Studies Protocol', permitNumber: 'PERMIT-2024-002' },
    { id: 'ST003', title: 'Infectious Disease Protocol', permitNumber: 'PERMIT-2024-003' }
  ];

  const [formData, setFormData] = useState({
    permitNumber: permit?.permitNumber || '',
    title: permit?.title || '',
    description: permit?.description || '',
    validFrom: permit?.validFrom || new Date().toISOString().split('T')[0],
    validUntil: permit?.validUntil || '',
    associatedScoreSheetId: permit?.associatedScoreSheetId || '',
    status: permit?.status || 'Pending' as Permit['status'],
    principalInvestigator: permit?.principalInvestigator || '',
    institution: permit?.institution || '',
    animalTypes: permit?.animalTypes || [] as Permit['animalTypes'],
    maxAnimals: permit?.maxAnimals || 50,
    notes: permit?.notes || ''
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    
    if (name === 'maxAnimals') {
      setFormData(prev => ({
        ...prev,
        [name]: parseInt(value) || 0
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: value
      }));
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

  const handleAnimalTypeChange = (animalType: Permit['animalTypes'][0], checked: boolean) => {
    setFormData(prev => ({
      ...prev,
      animalTypes: checked 
        ? [...prev.animalTypes, animalType]
        : prev.animalTypes.filter(type => type !== animalType)
    }));
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.permitNumber.trim()) {
      newErrors.permitNumber = 'Permit number is required';
    }
    if (!formData.title.trim()) {
      newErrors.title = 'Title is required';
    }
    if (!formData.description.trim()) {
      newErrors.description = 'Description is required';
    }
    if (!formData.validFrom) {
      newErrors.validFrom = 'Valid from date is required';
    }
    if (!formData.validUntil) {
      newErrors.validUntil = 'Valid until date is required';
    }
    if (formData.validFrom && formData.validUntil && formData.validFrom >= formData.validUntil) {
      newErrors.validUntil = 'Valid until date must be after valid from date';
    }
    if (!formData.associatedScoreSheetId) {
      newErrors.associatedScoreSheetId = 'Associated score sheet is required';
    }
    if (!formData.principalInvestigator.trim()) {
      newErrors.principalInvestigator = 'Principal investigator is required';
    }
    if (!formData.institution.trim()) {
      newErrors.institution = 'Institution is required';
    }
    if (formData.animalTypes.length === 0) {
      newErrors.animalTypes = 'At least one animal type must be selected';
    }
    if (formData.maxAnimals < 1) {
      newErrors.maxAnimals = 'Maximum animals must be at least 1';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    const permitData: Permit = {
      id: permit?.id || `P${Date.now()}`,
      ...formData,
      bloodSamplingTimePoints: formData.bloodSamplingTimePoints 
        ? formData.bloodSamplingTimePoints.split(',').map(point => point.trim()).filter(point => point.length > 0)
        : undefined,
      currentAnimals: permit?.currentAnimals || 0,
      createdBy: permit?.createdBy || user?.initials || 'Unknown',
      createdAt: permit?.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    if (permit) {
      updatePermit(permit.id, permitData);
      addLogEntry({
        actionType: 'EDIT',
        section: 'Permit Management',
        details: `Updated permit: ${permitData.permitNumber} - ${permitData.title}`
      });
    } else {
      addPermit(permitData);
      addLogEntry({
        actionType: 'CREATE',
        section: 'Permit Management',
        details: `Created new permit: ${permitData.permitNumber} - ${permitData.title}`
      });
    }

    onSave();
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">
            {permit ? 'Edit Permit' : 'Add New Permit'}
          </h2>
          <p className="text-gray-600 mt-1">
            {permit ? 'Update permit information and settings' : 'Create a new research permit with associated score sheet'}
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 space-y-6">
        {/* Basic Information */}
        <div className="border-b border-gray-200 pb-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Basic Information</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Permit Number *
              </label>
              <input
                type="text"
                name="permitNumber"
                value={formData.permitNumber}
                onChange={handleChange}
                className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                  errors.permitNumber ? 'border-red-300 bg-red-50' : 'border-gray-300'
                }`}
                placeholder="e.g., PERMIT-2024-001"
              />
              {errors.permitNumber && (
                <div className="flex items-center mt-1 text-sm text-red-600">
                  <AlertCircle className="w-4 h-4 mr-1" />
                  {errors.permitNumber}
                </div>
              )}
            </div>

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
                <option value="Pending">Pending</option>
                <option value="Active">Active</option>
                <option value="Suspended">Suspended</option>
                <option value="Expired">Expired</option>
              </select>
            </div>
          </div>

          <div className="mt-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Title *
            </label>
            <input
              type="text"
              name="title"
              value={formData.title}
              onChange={handleChange}
              className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                errors.title ? 'border-red-300 bg-red-50' : 'border-gray-300'
              }`}
              placeholder="e.g., Cancer Research Protocol"
            />
            {errors.title && (
              <div className="flex items-center mt-1 text-sm text-red-600">
                <AlertCircle className="w-4 h-4 mr-1" />
                {errors.title}
              </div>
            )}
          </div>

          <div className="mt-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Description *
            </label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              rows={3}
              className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                errors.description ? 'border-red-300 bg-red-50' : 'border-gray-300'
              }`}
              placeholder="Describe the purpose and scope of this research permit..."
            />
            {errors.description && (
              <div className="flex items-center mt-1 text-sm text-red-600">
                <AlertCircle className="w-4 h-4 mr-1" />
                {errors.description}
              </div>
            )}
          </div>
        </div>

        {/* Validity Period */}
        <div className="border-b border-gray-200 pb-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
            <Calendar className="w-5 h-5 mr-2" />
            Validity Period
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Valid From *
              </label>
              <input
                type="date"
                name="validFrom"
                value={formData.validFrom}
                onChange={handleChange}
                className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                  errors.validFrom ? 'border-red-300 bg-red-50' : 'border-gray-300'
                }`}
              />
              {errors.validFrom && (
                <div className="flex items-center mt-1 text-sm text-red-600">
                  <AlertCircle className="w-4 h-4 mr-1" />
                  {errors.validFrom}
                </div>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Valid Until *
              </label>
              <input
                type="date"
                name="validUntil"
                value={formData.validUntil}
                onChange={handleChange}
                className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                  errors.validUntil ? 'border-red-300 bg-red-50' : 'border-gray-300'
                }`}
              />
              {errors.validUntil && (
                <div className="flex items-center mt-1 text-sm text-red-600">
                  <AlertCircle className="w-4 h-4 mr-1" />
                  {errors.validUntil}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Research Details */}
        <div className="border-b border-gray-200 pb-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Research Details</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Principal Investigator *
              </label>
              <input
                type="text"
                name="principalInvestigator"
                value={formData.principalInvestigator}
                onChange={handleChange}
                className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                  errors.principalInvestigator ? 'border-red-300 bg-red-50' : 'border-gray-300'
                }`}
                placeholder="Dr. John Smith"
              />
              {errors.principalInvestigator && (
                <div className="flex items-center mt-1 text-sm text-red-600">
                  <AlertCircle className="w-4 h-4 mr-1" />
                  {errors.principalInvestigator}
                </div>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Institution *
              </label>
              <input
                type="text"
                name="institution"
                value={formData.institution}
                onChange={handleChange}
                className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                  errors.institution ? 'border-red-300 bg-red-50' : 'border-gray-300'
                }`}
                placeholder="University Research Institute"
              />
              {errors.institution && (
                <div className="flex items-center mt-1 text-sm text-red-600">
                  <AlertCircle className="w-4 h-4 mr-1" />
                  {errors.institution}
                </div>
              )}
            </div>
          </div>

          <div className="mt-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Associated Score Sheet *
            </label>
            <select
              name="associatedScoreSheetId"
              value={formData.associatedScoreSheetId}
              onChange={handleChange}
              className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                errors.associatedScoreSheetId ? 'border-red-300 bg-red-50' : 'border-gray-300'
              }`}
            >
              <option value="">Select Score Sheet Template</option>
              {scoreSheetTemplates.map(template => (
                <option key={template.id} value={template.id}>
                  {template.title}
                </option>
              ))}
            </select>
            {errors.associatedScoreSheetId && (
              <div className="flex items-center mt-1 text-sm text-red-600">
                <AlertCircle className="w-4 h-4 mr-1" />
                {errors.associatedScoreSheetId}
              </div>
            )}
          </div>

          <div className="mt-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Maximum Animals *
            </label>
            <input
              type="number"
              name="maxAnimals"
              value={formData.maxAnimals}
              onChange={handleChange}
              min="1"
              className={`w-full max-w-xs px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                errors.maxAnimals ? 'border-red-300 bg-red-50' : 'border-gray-300'
              }`}
            />
            {errors.maxAnimals && (
              <div className="flex items-center mt-1 text-sm text-red-600">
                <AlertCircle className="w-4 h-4 mr-1" />
                {errors.maxAnimals}
              </div>
            )}
          </div>
        </div>

        {/* Animal Types */}
        <div className="border-b border-gray-200 pb-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Approved Animal Types *</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {(['Gerbils', 'Wildlings', 'Rats', 'Mice'] as const).map(animalType => (
              <label key={animalType} className="flex items-center space-x-2 p-3 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.animalTypes.includes(animalType)}
                  onChange={(e) => handleAnimalTypeChange(animalType, e.target.checked)}
                  className="text-blue-600 focus:ring-blue-500"
                />
                <span className="text-sm font-medium text-gray-700">{animalType}</span>
              </label>
            ))}
          </div>
          {errors.animalTypes && (
            <div className="flex items-center mt-2 text-sm text-red-600">
              <AlertCircle className="w-4 h-4 mr-1" />
              {errors.animalTypes}
            </div>
          )}
        </div>

        {/* Additional Notes */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Additional Notes
          </label>
          <textarea
            name="notes"
            value={formData.notes}
            onChange={handleChange}
            rows={3}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="Any additional notes or special requirements..."
          />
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
            <span>{permit ? 'Update Permit' : 'Create Permit'}</span>
          </button>
        </div>
      </form>
    </div>
  );
}