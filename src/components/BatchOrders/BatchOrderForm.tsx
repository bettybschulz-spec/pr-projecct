import React, { useState } from 'react';
import { Save, X, AlertCircle } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { BatchOrder } from '../../types/BatchOrder';

interface BatchOrderFormProps {
  batchOrder?: BatchOrder;
  onCancel: () => void;
  onSave: (batchOrder: BatchOrder) => void;
}

export default function BatchOrderForm({ batchOrder, onCancel, onSave }: BatchOrderFormProps) {
  const { user } = useAuth();

  // Mock data for dropdowns - in production these would come from your database
  const rooms = ['Room A1', 'Room A2', 'Room B1', 'Room B2', 'Room C1', 'Room C2'];
  const licenses = ['LICENSE-001', 'LICENSE-002', 'LICENSE-003', 'LICENSE-004'];

  const [formData, setFormData] = useState({
    batchNumber: batchOrder?.batchNumber || '',
    species: batchOrder?.species || 'Mouse' as BatchOrder['species'],
    quantity: batchOrder?.quantity || 1,
    gender: batchOrder?.gender || 'Mixed' as BatchOrder['gender'],
    ageAtArrival: batchOrder?.ageAtArrival || '',
    orderedBy: batchOrder?.orderedBy || user?.fullName || '',
    arrivalDate: batchOrder?.arrivalDate || new Date().toISOString().split('T')[0],
    room: batchOrder?.room || '',
    license: batchOrder?.license || '',
    healthCertificate: batchOrder?.healthCertificate || false,
    relatedItems: batchOrder?.relatedItems || '',
    status: batchOrder?.status || 'Pending' as BatchOrder['status']
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    const checked = type === 'checkbox' ? (e.target as HTMLInputElement).checked : undefined;
    
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : 
              name === 'quantity' ? parseInt(value) || 0 : value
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

    if (!formData.batchNumber.trim()) {
      newErrors.batchNumber = 'Batch Number is required';
    }
    if (formData.quantity < 1) {
      newErrors.quantity = 'Quantity must be at least 1';
    }
    if (!formData.ageAtArrival.trim()) {
      newErrors.ageAtArrival = 'Age at Arrival is required';
    }
    if (!formData.orderedBy.trim()) {
      newErrors.orderedBy = 'Ordered By is required';
    }
    if (!formData.arrivalDate) {
      newErrors.arrivalDate = 'Arrival Date is required';
    }
    if (!formData.room) {
      newErrors.room = 'Room is required';
    }
    if (!formData.license) {
      newErrors.license = 'License is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    const batchOrderData: BatchOrder = {
      id: batchOrder?.id || `BO${Date.now()}`,
      ...formData,
      createdAt: batchOrder?.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      createdBy: batchOrder?.createdBy || user?.initials || 'Unknown',
      processedAnimals: batchOrder?.processedAnimals || []
    };

    onSave(batchOrderData);
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">
            {batchOrder ? 'Edit Batch Order' : 'New Batch Order'}
          </h2>
          <p className="text-gray-600 mt-1">
            {batchOrder ? 'Update batch order information' : 'Create a new batch order for animal procurement'}
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 space-y-6">
        {/* Basic Information */}
        <div className="border-b border-gray-200 pb-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Order Information</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Batch Number *
              </label>
              <input
                type="text"
                name="batchNumber"
                value={formData.batchNumber}
                onChange={handleChange}
                className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                  errors.batchNumber ? 'border-red-300 bg-red-50' : 'border-gray-300'
                }`}
                placeholder="e.g., BATCH-2024-001"
              />
              {errors.batchNumber && (
                <div className="flex items-center mt-1 text-sm text-red-600">
                  <AlertCircle className="w-4 h-4 mr-1" />
                  {errors.batchNumber}
                </div>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Species *
              </label>
              <select
                name="species"
                value={formData.species}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="Mouse">Mouse</option>
                <option value="Rat">Rat</option>
                <option value="Big Rat">Big Rat</option>
                <option value="Hamster">Hamster</option>
                <option value="Gerbil">Gerbil</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Quantity *
              </label>
              <input
                type="number"
                name="quantity"
                value={formData.quantity}
                onChange={handleChange}
                min="1"
                className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                  errors.quantity ? 'border-red-300 bg-red-50' : 'border-gray-300'
                }`}
              />
              {errors.quantity && (
                <div className="flex items-center mt-1 text-sm text-red-600">
                  <AlertCircle className="w-4 h-4 mr-1" />
                  {errors.quantity}
                </div>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Gender *
              </label>
              <select
                name="gender"
                value={formData.gender}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Mixed">Mixed</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Age at Arrival *
              </label>
              <input
                type="text"
                name="ageAtArrival"
                value={formData.ageAtArrival}
                onChange={handleChange}
                className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                  errors.ageAtArrival ? 'border-red-300 bg-red-50' : 'border-gray-300'
                }`}
                placeholder="e.g., 6-8 weeks"
              />
              {errors.ageAtArrival && (
                <div className="flex items-center mt-1 text-sm text-red-600">
                  <AlertCircle className="w-4 h-4 mr-1" />
                  {errors.ageAtArrival}
                </div>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Ordered By *
              </label>
              <input
                type="text"
                name="orderedBy"
                value={formData.orderedBy}
                onChange={handleChange}
                className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                  errors.orderedBy ? 'border-red-300 bg-red-50' : 'border-gray-300'
                }`}
              />
              {errors.orderedBy && (
                <div className="flex items-center mt-1 text-sm text-red-600">
                  <AlertCircle className="w-4 h-4 mr-1" />
                  {errors.orderedBy}
                </div>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Arrival Date *
              </label>
              <input
                type="date"
                name="arrivalDate"
                value={formData.arrivalDate}
                onChange={handleChange}
                className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                  errors.arrivalDate ? 'border-red-300 bg-red-50' : 'border-gray-300'
                }`}
              />
              {errors.arrivalDate && (
                <div className="flex items-center mt-1 text-sm text-red-600">
                  <AlertCircle className="w-4 h-4 mr-1" />
                  {errors.arrivalDate}
                </div>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Room *
              </label>
              <select
                name="room"
                value={formData.room}
                onChange={handleChange}
                className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                  errors.room ? 'border-red-300 bg-red-50' : 'border-gray-300'
                }`}
              >
                <option value="">Select Room</option>
                {ROOMS.map(room => (
                  <option key={room.id} value={room.id}>{room.name}</option>
                ))}
              </select>
              {errors.room && (
                <div className="flex items-center mt-1 text-sm text-red-600">
                  <AlertCircle className="w-4 h-4 mr-1" />
                  {errors.room}
                </div>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                License *
              </label>
              <select
                name="license"
                value={formData.license}
                onChange={handleChange}
                className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                  errors.license ? 'border-red-300 bg-red-50' : 'border-gray-300'
                }`}
              >
                <option value="">Select License</option>
                {licenses.map(license => (
                  <option key={license} value={license}>{license}</option>
                ))}
              </select>
              {errors.license && (
                <div className="flex items-center mt-1 text-sm text-red-600">
                  <AlertCircle className="w-4 h-4 mr-1" />
                  {errors.license}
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
                <option value="Arrived">Arrived</option>
                <option value="Processed">Processed</option>
                <option value="Cancelled">Cancelled</option>
              </select>
            </div>
          </div>

          <div className="mt-4">
            <label className="flex items-center space-x-2">
              <input
                type="checkbox"
                name="healthCertificate"
                checked={formData.healthCertificate}
                onChange={handleChange}
                className="text-blue-600 focus:ring-blue-500"
              />
              <span className="text-sm font-medium text-gray-700">Health Certificate Required</span>
            </label>
          </div>

          <div className="mt-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Related Items (PDF Filename)
            </label>
            <input
              type="text"
              name="relatedItems"
              value={formData.relatedItems}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="e.g., health_certificate_batch001.pdf"
            />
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
            <span>{batchOrder ? 'Update Batch Order' : 'Create Batch Order'}</span>
          </button>
        </div>
      </form>
    </div>
  );
}