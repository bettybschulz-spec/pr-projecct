import React, { useState } from 'react';
import { Save, Calendar, Clock, User, Clipboard, AlertCircle, CheckSquare } from 'lucide-react';
import { useData } from '../../contexts/DataContext';
import { useAuth } from '../../contexts/AuthContext';
import { ControlSheetEntry } from '../../types/ScoreSheet';

export default function ControlSheetForm() {
  const { animals, addControlSheetEntry } = useData();
  const { user } = useAuth();

  // Get unique batches from animals
  const batches = [...new Set(animals.map(a => a.animalBatchId))];

  const [formData, setFormData] = useState({
    batchId: '',
    date: new Date().toISOString().split('T')[0],
    time: new Date().toTimeString().slice(0, 5),
    visa: user?.initials || '',
    role: 'Animal Keeper' as 'Animal Keeper' | 'Experimental Executor',
    totalAnimals: 0,
    healthyAnimals: 0,
    affectedAnimals: 0,
    notes: '',
    allAnimalsChecked: false
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    const checked = type === 'checkbox' ? (e.target as HTMLInputElement).checked : undefined;
    
    if (type === 'checkbox') {
      setFormData(prev => ({
        ...prev,
        [name]: checked
      }));
    } else {
      const numericValue = ['totalAnimals', 'healthyAnimals', 'affectedAnimals'].includes(name) 
        ? parseInt(value) || 0 
        : value;
      
      setFormData(prev => ({
        ...prev,
        [name]: numericValue
      }));

      // Auto-populate animal counts when batch is selected
      if (name === 'batchId' && value) {
        const batchAnimals = animals.filter(animal => 
          animal.animalBatchId === value && animal.status === 'Active'
        );
        setFormData(prev => ({
          ...prev,
          totalAnimals: batchAnimals.length,
          healthyAnimals: batchAnimals.length,
          affectedAnimals: 0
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

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.batchId) {
      newErrors.batchId = 'Batch ID is required';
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
    if (formData.totalAnimals < 0) {
      newErrors.totalAnimals = 'Total animals cannot be negative';
    }
    if (formData.healthyAnimals < 0) {
      newErrors.healthyAnimals = 'Healthy animals cannot be negative';
    }
    if (formData.affectedAnimals < 0) {
      newErrors.affectedAnimals = 'Affected animals cannot be negative';
    }
    if (formData.healthyAnimals + formData.affectedAnimals !== formData.totalAnimals) {
      newErrors.totalAnimals = 'Healthy + Affected animals must equal Total animals';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    const controlSheetEntry: ControlSheetEntry = {
      id: `CS${Date.now()}`,
      ...formData,
      createdAt: new Date().toISOString(),
      createdBy: user?.initials || 'Unknown'
    };

    addControlSheetEntry(controlSheetEntry);
    
    // Reset form
    setFormData({
      batchId: '',
      date: new Date().toISOString().split('T')[0],
      time: new Date().toTimeString().slice(0, 5),
      visa: user?.initials || '',
      role: 'Animal Keeper',
      totalAnimals: 0,
      healthyAnimals: 0,
      affectedAnimals: 0,
      notes: '',
      allAnimalsChecked: false
    });

    alert('Control Sheet entry saved successfully!');
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900">Control Sheet</h1>
        <p className="text-gray-600 mt-2">Digital version of the batch-level animal monitoring control sheet</p>
      </div>

      <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 space-y-6">
        {/* Batch Identification Section */}
        <div className="border-b border-gray-200 pb-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
            <Clipboard className="w-5 h-5 mr-2" />
            Batch Identification
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Batch ID *
              </label>
              <select
                name="batchId"
                value={formData.batchId}
                onChange={handleChange}
                className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                  errors.batchId ? 'border-red-300 bg-red-50' : 'border-gray-300'
                }`}
              >
                <option value="">Select Batch</option>
                {batches.map(batchId => (
                  <option key={batchId} value={batchId}>
                    {batchId}
                  </option>
                ))}
              </select>
              {errors.batchId && (
                <div className="flex items-center mt-1 text-sm text-red-600">
                  <AlertCircle className="w-4 h-4 mr-1" />
                  {errors.batchId}
                </div>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Total Animals in Batch
              </label>
              <input
                type="number"
                name="totalAnimals"
                value={formData.totalAnimals}
                onChange={handleChange}
                min="0"
                className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                  errors.totalAnimals ? 'border-red-300 bg-red-50' : 'border-gray-300'
                }`}
              />
              {errors.totalAnimals && (
                <div className="flex items-center mt-1 text-sm text-red-600">
                  <AlertCircle className="w-4 h-4 mr-1" />
                  {errors.totalAnimals}
                </div>
              )}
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

        {/* Animal Status Section */}
        <div className="border-b border-gray-200 pb-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Animal Status Overview</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Healthy Animals
              </label>
              <input
                type="number"
                name="healthyAnimals"
                value={formData.healthyAnimals}
                onChange={handleChange}
                min="0"
                max={formData.totalAnimals}
                className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                  errors.healthyAnimals ? 'border-red-300 bg-red-50' : 'border-gray-300'
                }`}
              />
              {errors.healthyAnimals && (
                <div className="flex items-center mt-1 text-sm text-red-600">
                  <AlertCircle className="w-4 h-4 mr-1" />
                  {errors.healthyAnimals}
                </div>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Affected Animals
              </label>
              <input
                type="number"
                name="affectedAnimals"
                value={formData.affectedAnimals}
                onChange={handleChange}
                min="0"
                max={formData.totalAnimals}
                className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                  errors.affectedAnimals ? 'border-red-300 bg-red-50' : 'border-gray-300'
                }`}
              />
              {errors.affectedAnimals && (
                <div className="flex items-center mt-1 text-sm text-red-600">
                  <AlertCircle className="w-4 h-4 mr-1" />
                  {errors.affectedAnimals}
                </div>
              )}
            </div>
          </div>

          {/* Status Summary */}
          {formData.totalAnimals > 0 && (
            <div className="mt-4 p-4 bg-gray-50 rounded-lg">
              <h4 className="text-sm font-medium text-gray-900 mb-2">Status Summary</h4>
              <div className="grid grid-cols-3 gap-4 text-center">
                <div>
                  <div className="text-2xl font-bold text-gray-900">{formData.totalAnimals}</div>
                  <div className="text-sm text-gray-600">Total</div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-green-600">{formData.healthyAnimals}</div>
                  <div className="text-sm text-gray-600">Healthy</div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-red-600">{formData.affectedAnimals}</div>
                  <div className="text-sm text-gray-600">Affected</div>
                </div>
              </div>
              {formData.healthyAnimals + formData.affectedAnimals !== formData.totalAnimals && (
                <div className="mt-2 text-sm text-red-600 text-center">
                  ⚠️ Numbers do not add up correctly
                </div>
              )}
            </div>
          )}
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
              rows={4}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Overall batch observations, concerns, or special notes..."
            />
          </div>

          <div>
            <label className="flex items-center space-x-2">
              <input
                type="checkbox"
                name="allAnimalsChecked"
                checked={formData.allAnimalsChecked}
                onChange={handleChange}
                className="text-blue-600 focus:ring-blue-500"
              />
              <span className="text-sm font-medium text-gray-700 flex items-center">
                <CheckSquare className="w-4 h-4 mr-1" />
                All animals in this batch have been checked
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
                  batchId: '',
                  date: new Date().toISOString().split('T')[0],
                  time: new Date().toTimeString().slice(0, 5),
                  visa: user?.initials || '',
                  role: 'Animal Keeper',
                  totalAnimals: 0,
                  healthyAnimals: 0,
                  affectedAnimals: 0,
                  notes: '',
                  allAnimalsChecked: false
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
            <span>Save Control Sheet Entry</span>
          </button>
        </div>
      </form>
    </div>
  );
}