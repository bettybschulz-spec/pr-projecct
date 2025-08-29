import React, { useState } from 'react';
import { Plus, Search, Edit, Trash2, Package, Users, CheckCircle, Clock, XCircle, AlertTriangle } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useData } from '../../contexts/DataContext';
import { useSystemLog } from '../../contexts/SystemLogContext';
import { Animal } from '../../types/Animal';
import BatchOrderForm from './BatchOrderForm';

export default function BatchOrderManagement() {
  const { user } = useAuth();
  const { addAnimal, getRoomById } = useData();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingBatchOrder, setEditingBatchOrder] = useState<BatchOrder | null>(null);

  // Mock data - in production this would come from your database
  const [batchOrders, setBatchOrders] = useState<BatchOrder[]>([
    {
      id: 'BO001',
      batchNumber: 'BATCH-2024-001',
      species: 'Mouse',
      quantity: 20,
      gender: 'Mixed',
      ageAtArrival: '6-8 weeks',
      orderedBy: 'Dr. Maria Anderson',
      arrivalDate: '2024-01-20',
      room: 'Room A1',
      license: 'LICENSE-001',
      healthCertificate: true,
      relatedItems: 'health_cert_batch001.pdf',
      status: 'Pending',
      createdAt: '2024-01-15T08:00:00Z',
      updatedAt: '2024-01-15T08:00:00Z',
      createdBy: 'MA',
      processedAnimals: []
    },
    {
      id: 'BO002',
      batchNumber: 'BATCH-2024-002',
      species: 'Rat',
      quantity: 15,
      gender: 'Female',
      ageAtArrival: '8-10 weeks',
      orderedBy: 'Dr. Sarah Chen',
      arrivalDate: '2024-01-18',
      room: 'Room B1',
      license: 'LICENSE-002',
      healthCertificate: true,
      relatedItems: 'health_cert_batch002.pdf',
      status: 'Arrived',
      createdAt: '2024-01-12T10:00:00Z',
      updatedAt: '2024-01-18T14:30:00Z',
      createdBy: 'SC',
      processedAnimals: []
    }
  ]);

  const filteredBatchOrders = batchOrders.filter(batchOrder => {
    const matchesSearch = batchOrder.batchNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         batchOrder.species.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         batchOrder.orderedBy.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'All' || batchOrder.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Pending': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'Arrived': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'Processed': return 'bg-green-100 text-green-800 border-green-200';
      case 'Cancelled': return 'bg-red-100 text-red-800 border-red-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'Pending': return <Clock className="w-4 h-4" />;
      case 'Arrived': return <CheckCircle className="w-4 h-4" />;
      case 'Processed': return <Users className="w-4 h-4" />;
      case 'Cancelled': return <XCircle className="w-4 h-4" />;
      default: return <Clock className="w-4 h-4" />;
    }
  };

  const handleAddBatchOrder = (batchOrder: BatchOrder) => {
    setBatchOrders([...batchOrders, batchOrder]);
    setShowAddForm(false);
  };

  const handleUpdateBatchOrder = (updatedBatchOrder: BatchOrder) => {
    setBatchOrders(batchOrders.map(bo => 
      bo.id === updatedBatchOrder.id ? updatedBatchOrder : bo
    ));
    setEditingBatchOrder(null);
  };

  const handleDeleteBatchOrder = (batchOrder: BatchOrder) => {
    if (confirm(`Are you sure you want to delete batch order ${batchOrder.batchNumber}?`)) {
      setBatchOrders(batchOrders.filter(bo => bo.id !== batchOrder.id));
    }
  };

  const handleAddAnimals = (batchOrder: BatchOrder) => {
    if (batchOrder.status !== 'Arrived' && batchOrder.status !== 'Pending') {
      alert('Can only add animals from Pending or Arrived batch orders.');
      return;
    }

    const confirmMessage = `This will create ${batchOrder.quantity} individual animal records from batch ${batchOrder.batchNumber}. Continue?`;
    if (!confirm(confirmMessage)) {
      return;
    }

    const createdAnimals: string[] = [];

    // Create individual animals based on batch order
    for (let i = 1; i <= batchOrder.quantity; i++) {
      const animalId = `${batchOrder.batchNumber}-${String(i).padStart(3, '0')}`;
      
      // Determine gender for mixed batches
      let animalGender: 'Male' | 'Female';
      if (batchOrder.gender === 'Mixed') {
        animalGender = i % 2 === 0 ? 'Female' : 'Male';
      } else {
        animalGender = batchOrder.gender as 'Male' | 'Female';
      }

      // Map species to animal type
      let animalType: Animal['animalType'];
      switch (batchOrder.species) {
        case 'Mouse':
          animalType = 'Mice';
          break;
        case 'Rat':
        case 'Big Rat':
          animalType = 'Rats';
          break;
        case 'Gerbil':
          animalType = 'Gerbils';
          break;
        case 'Hamster':
          animalType = 'Wildlings'; // Assuming hamsters go under Wildlings
          break;
        default:
          animalType = 'Mice';
      }

      const animal: Animal = {
        id: animalId,
        animalIdentificationNumber: `${batchOrder.species.toUpperCase()}-2024-${String(Date.now() + i).slice(-6)}`,
        animalType: animalType,
        animalBatchId: batchOrder.batchNumber,
        batchNumber: batchOrder.batchNumber,
        cageId: `${batchOrder.room}-C${String(Math.ceil(i / 5)).padStart(2, '0')}`, // 5 animals per cage
        roomId: batchOrder.room,
        animalNumber: String(i),
        identificationNumber: `ID${String(i).padStart(3, '0')}`,
        gender: animalGender,
        status: 'Active',
        arrivalDate: batchOrder.arrivalDate,
        ageAtArrival: batchOrder.ageAtArrival,
        batchSize: batchOrder.quantity,
        orderInformation: `Batch Order: ${batchOrder.batchNumber} - ${batchOrder.species} - Age: ${batchOrder.ageAtArrival}`,
        currentStudy: '',
        assignedPermit: '',
        isGeneticallyModified: false,
        breeder: 'From Batch Order',
        lifespanLimit: 365,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        createdBy: user?.initials || 'System'
      };

      addAnimal(animal);
      createdAnimals.push(animal.id);
    }

    // Update batch order status and track created animals
    const updatedBatchOrder = {
      ...batchOrder,
      status: 'Processed' as BatchOrder['status'],
      processedAnimals: createdAnimals,
      updatedAt: new Date().toISOString()
    };

    setBatchOrders(batchOrders.map(bo => 
      bo.id === batchOrder.id ? updatedBatchOrder : bo
    ));

    addLogEntry({
      actionType: 'CREATE',
      section: 'Batch Orders',
      details: `Created ${batchOrder.quantity} animals from batch order: ${batchOrder.batchNumber}`
    });

    alert(`Successfully created ${batchOrder.quantity} animals from batch ${batchOrder.batchNumber}`);
  };

  if (showAddForm) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <BatchOrderForm
          onCancel={() => setShowAddForm(false)}
          onSave={handleAddBatchOrder}
        />
      </div>
    );
  }

  if (editingBatchOrder) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <BatchOrderForm
          batchOrder={editingBatchOrder}
          onCancel={() => setEditingBatchOrder(null)}
          onSave={handleUpdateBatchOrder}
        />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Batch Orders</h1>
          <p className="text-gray-600 mt-2">Manage animal batch orders and procurement</p>
        </div>
        {user?.role !== 'Study Director' && (
          <button
            onClick={() => setShowAddForm(true)}
            className="flex items-center space-x-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition-colors duration-200"
          >
            <Plus className="w-5 h-5" />
            <span>New Batch Order</span>
          </button>
        )}
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Orders</p>
              <p className="text-3xl font-bold text-gray-900 mt-2">{batchOrders.length}</p>
            </div>
            <div className="p-3 bg-blue-100 rounded-full">
              <Package className="w-6 h-6 text-blue-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Pending Orders</p>
              <p className="text-3xl font-bold text-yellow-600 mt-2">
                {batchOrders.filter(bo => bo.status === 'Pending').length}
              </p>
            </div>
            <div className="p-3 bg-yellow-100 rounded-full">
              <Clock className="w-6 h-6 text-yellow-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Arrived Orders</p>
              <p className="text-3xl font-bold text-blue-600 mt-2">
                {batchOrders.filter(bo => bo.status === 'Arrived').length}
              </p>
            </div>
            <div className="p-3 bg-blue-100 rounded-full">
              <CheckCircle className="w-6 h-6 text-blue-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Animals</p>
              <p className="text-3xl font-bold text-green-600 mt-2">
                {batchOrders.reduce((sum, bo) => sum + bo.quantity, 0)}
              </p>
            </div>
            <div className="p-3 bg-green-100 rounded-full">
              <Users className="w-6 h-6 text-green-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
        <div className="flex flex-col lg:flex-row lg:items-center space-y-4 lg:space-y-0 lg:space-x-4">
          <div className="flex-1">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search by batch number, species, or ordered by..."
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>
          <div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="All">All Status</option>
              <option value="Pending">Pending</option>
              <option value="Arrived">Arrived</option>
              <option value="Processed">Processed</option>
              <option value="Cancelled">Cancelled</option>
            </select>
          </div>
        </div>
      </div>

      {/* Batch Orders Table */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Batch Number
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Species
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Quantity
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Room
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Ordered By
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredBatchOrders.map((batchOrder) => (
                <tr key={batchOrder.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div>
                      <div className="text-sm font-medium text-gray-900">
                        {batchOrder.batchNumber}
                      </div>
                      <div className="text-sm text-gray-500">
                        Arrival: {new Date(batchOrder.arrivalDate).toLocaleDateString()}
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div>
                      <div className="text-sm text-gray-900">{batchOrder.species}</div>
                      <div className="text-sm text-gray-500">{batchOrder.gender} • {batchOrder.ageAtArrival}</div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {batchOrder.quantity}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div>
                      <div className="text-sm text-gray-900">{getRoomById(batchOrder.room)?.name || 'Unknown Room'}</div>
                      <div className="text-sm text-gray-500">{batchOrder.license}</div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {batchOrder.orderedBy}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex items-center space-x-1 px-2 py-1 text-xs font-medium rounded-full border ${getStatusColor(batchOrder.status)}`}>
                      {getStatusIcon(batchOrder.status)}
                      <span>{batchOrder.status}</span>
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <div className="flex items-center space-x-2">
                      {user?.role !== 'Study Director' && (batchOrder.status === 'Pending' || batchOrder.status === 'Arrived') && (
                        <button
                          onClick={() => handleAddAnimals(batchOrder)}
                          className="bg-green-600 hover:bg-green-700 text-white px-3 py-1 rounded text-xs transition-colors duration-200"
                          title="Add Animals"
                        >
                          Add Animals
                        </button>
                      )}
                      {user?.role !== 'Study Director' && (
                        <>
                          <button
                            onClick={() => setEditingBatchOrder(batchOrder)}
                            className="text-blue-600 hover:text-blue-900"
                            title="Edit Batch Order"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDeleteBatchOrder(batchOrder)}
                            className="text-red-600 hover:text-red-900"
                            title="Delete Batch Order"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filteredBatchOrders.length === 0 && (
          <div className="text-center py-12">
            <Package className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-500 mb-2">No batch orders found</p>
            <p className="text-sm text-gray-400">Create your first batch order to get started</p>
          </div>
        )}
      </div>
    </div>
  );
}