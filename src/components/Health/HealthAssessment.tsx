import React, { useState } from 'react';
import { Search, Calendar, Plus, Heart, AlertTriangle, Eye, Edit } from 'lucide-react';
import { useData } from '../../contexts/DataContext';
import { useAuth } from '../../contexts/AuthContext';
import { useSystemLog } from '../../contexts/SystemLogContext';
import HealthRecordForm from './HealthRecordForm';

export default function HealthAssessment() {
  const { animals, healthRecords, getHealthRecordsForAnimal } = useData();
  const { user } = useAuth();
  const { addLogEntry } = useSystemLog();
  
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [selectedAnimal, setSelectedAnimal] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState<string | null>(null);

  // Log access to Health Assessment
  React.useEffect(() => {
    addLogEntry({
      actionType: 'ACCESS',
      section: 'Health Assessment',
      details: 'Accessed Health Assessment section'
    });
  }, [addLogEntry]);

  const filteredAnimals = animals.filter(animal => 
    animal.status === 'Active' && (
      animal.animalIdentificationNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      animal.cageId.toLowerCase().includes(searchTerm.toLowerCase())
    )
  );

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Normal': return 'bg-green-100 text-green-800 border-green-200';
      case 'Mild Concern': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'Significant Concern': return 'bg-orange-100 text-orange-800 border-orange-200';
      case 'Critical': return 'bg-red-100 text-red-800 border-red-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getTodaysHealthRecords = () => {
    return healthRecords.filter(record => 
      record.date === selectedDate &&
      (selectedAnimal ? record.animalId === selectedAnimal : true)
    );
  };

  if (showAddForm) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <HealthRecordForm 
          onCancel={() => setShowAddForm(false)}
          onSave={() => setShowAddForm(false)}
        />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Health Assessment</h1>
          <p className="text-gray-600 mt-2">Daily health monitoring and symptom tracking</p>
        </div>
        <button
          onClick={() => setShowAddForm(true)}
          className="flex items-center space-x-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition-colors duration-200"
        >
          <Plus className="w-5 h-5" />
          <span>New Health Record</span>
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Search Animals
            </label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search by ID or Cage..."
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Assessment Date
            </label>
            <div className="relative">
              <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Specific Animal
            </label>
            <select
              value={selectedAnimal}
              onChange={(e) => setSelectedAnimal(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="">All Animals</option>
              {filteredAnimals.map(animal => (
                <option key={animal.id} value={animal.id}>
                  {animal.animalIdentificationNumber} - Cage {animal.cageId}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Today's Health Records */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 mb-6">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">
            Health Records for {new Date(selectedDate).toLocaleDateString()}
          </h3>
        </div>
        <div className="p-6">
          {getTodaysHealthRecords().length > 0 ? (
            <div className="space-y-4">
              {getTodaysHealthRecords().map(record => {
                const animal = animals.find(a => a.id === record.animalId);
                return (
                  <div key={record.id} className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center space-x-4">
                        <div>
                          <p className="font-medium text-gray-900">
                            {animal?.animalIdentificationNumber}
                          </p>
                          <p className="text-sm text-gray-600">
                            Cage {animal?.cageId} • Assessed by {record.assessedBy}
                          </p>
                        </div>
                        <span className={`px-3 py-1 text-xs font-medium rounded-full border ${getStatusColor(record.overallStatus)}`}>
                          {record.overallStatus}
                        </span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <span className="text-sm text-gray-500">{record.time}</span>
                        <button className="text-blue-600 hover:text-blue-800">
                          <Eye className="w-4 h-4" />
                        </button>
                        <button className="text-gray-600 hover:text-gray-800">
                          <Edit className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                    
                    {record.symptoms.length > 0 && (
                      <div className="mb-3">
                        <p className="text-sm font-medium text-gray-700 mb-1">Symptoms:</p>
                        <div className="flex flex-wrap gap-1">
                          {record.symptoms.map(symptom => (
                            <span key={symptom.id} className="px-2 py-1 bg-orange-100 text-orange-800 text-xs rounded">
                              {symptom.type} - {symptom.location} ({symptom.severity})
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {record.treatments.length > 0 && (
                      <div className="mb-3">
                        <p className="text-sm font-medium text-gray-700 mb-1">Treatments:</p>
                        <div className="flex flex-wrap gap-1">
                          {record.treatments.map(treatment => (
                            <span key={treatment.id} className="px-2 py-1 bg-green-100 text-green-800 text-xs rounded">
                              {treatment.type} {treatment.medication && `(${treatment.medication})`}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {record.notes && (
                      <p className="text-sm text-gray-600 mt-2">{record.notes}</p>
                    )}

                    {/* Weight Alert */}
                    {record.hasWeightAlert && (
                      <div className="mt-2 p-2 bg-red-100 border border-red-200 rounded text-sm text-red-800">
                        ⚠️ WEIGHT ALERT: Significant weight loss detected
                        {record.weightLossPercentage && ` (${record.weightLossPercentage.toFixed(1)}%)`}
                      </div>
                    )}

                    {/* Critical Score Alert */}
                    {record.hasCriticalScore && (
                      <div className="mt-2 p-2 bg-red-100 border border-red-200 rounded text-sm text-red-800">
                        🚨 CRITICAL SCORE: Immediate attention required
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-12">
              <Heart className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500 mb-2">No health records found for this date</p>
              <p className="text-sm text-gray-400">Start by adding a health assessment for an animal</p>
            </div>
          )}
        </div>
      </div>

      {/* Animals Requiring Assessment */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">Active Animals</h3>
          <p className="text-sm text-gray-600">Animals available for health assessment</p>
        </div>
        <div className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredAnimals.map(animal => {
              const todaysRecord = healthRecords.find(r => 
                r.animalId === animal.id && r.date === selectedDate
              );
              const lastRecord = getHealthRecordsForAnimal(animal.id)[0];
              
              return (
                <div key={animal.id} className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50">
                  <div className="flex items-center justify-between mb-2">
                    <div>
                      <p className="font-medium text-gray-900">
                        {animal.animalIdentificationNumber}
                      </p>
                      <p className="text-sm text-gray-600">Cage {animal.cageId}</p>
                    </div>
                    {todaysRecord ? (
                      <span className={`px-2 py-1 text-xs font-medium rounded-full border ${getStatusColor(todaysRecord.overallStatus)}`}>
                        Assessed
                      </span>
                    ) : (
                      <span className="px-2 py-1 text-xs font-medium rounded-full bg-gray-100 text-gray-600 border border-gray-200">
                        Pending
                      </span>
                    )}
                  </div>
                  
                  {lastRecord && (
                    <div className="text-xs text-gray-500 mb-2">
                      Last: {new Date(lastRecord.date).toLocaleDateString()} - {lastRecord.overallStatus}
                    </div>
                  )}
                  
                  <button
                    onClick={() => {
                      setSelectedAnimal(animal.id);
                      addLogEntry({
                        actionType: 'CREATE',
                        section: 'Health Assessment',
                        details: `Started creating health record for animal: ${animal.animalIdentificationNumber}`,
                        animalId: animal.animalIdentificationNumber
                      });
                      setShowAddForm(true);
                    }}
                    className="w-full text-center px-3 py-2 text-sm bg-blue-50 text-blue-600 rounded-md hover:bg-blue-100 transition-colors duration-200"
                  >
                    Add Assessment
                  </button>
                </div>
              );
            })}
          </div>

          {filteredAnimals.length === 0 && (
            <div className="text-center py-8">
              <p className="text-gray-500">No active animals found matching your search.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}