import React, { useState } from 'react';
import { Plus, Search, Filter, Edit, Eye, MoreVertical, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useData } from '../../contexts/DataContext';
import { useSystemLog } from '../../contexts/SystemLogContext';
import { Animal } from '../../types/Animal';
import AnimalForm from './AnimalForm';
// Add missing imports
import { useAuth } from '../../contexts/AuthContext'; // Assuming you have this
// import HealthRecordForm from './HealthRecordForm'; // Uncomment when available

export default function AnimalManagement() {
  const { t } = useTranslation();
  const { animals, updateAnimal, getRoomById } = useData(); // Add getRoomById here
  const { addLogEntry } = useSystemLog(); // Add this
  const { user } = useAuth(); // Add this - adjust import path as needed
  
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [showAddForm, setShowAddForm] = useState(false);
  const [showHealthForm, setShowHealthForm] = useState(false); // Add missing state
  const [selectedAnimal, setSelectedAnimal] = useState<Animal | null>(null);
  const [viewingAnimal, setViewingAnimal] = useState<Animal | null>(null);
  const [editingAnimal, setEditingAnimal] = useState<Animal | null>(null);

  const filteredAnimals = animals?.filter(animal => {
    const matchesSearch = animal.animalIdentificationNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         animal.cageId.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         animal.animalBatchId.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'All' || animal.status === statusFilter;
    return matchesSearch && matchesStatus;
  }) || []; // Add fallback for undefined animals

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Active': return 'bg-green-100 text-green-800';
      case 'Deceased': return 'bg-red-100 text-red-800';
      case 'Transferred': return 'bg-blue-100 text-blue-800';
      case 'Study Complete': return 'bg-purple-100 text-purple-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  if (showAddForm) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <AnimalForm 
          onCancel={() => setShowAddForm(false)}
          onSave={() => setShowAddForm(false)}
        />
      </div>
    );
  }

  if (showHealthForm) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Temporarily comment out until HealthRecordForm is available */}
        <div>HealthRecordForm component not available yet</div>
        {/* 
        <HealthRecordForm 
          animalId={selectedAnimal?.id}
          onCancel={() => {
            setShowHealthForm(false);
            setSelectedAnimal(null);
          }}
          onSave={() => {
            setShowHealthForm(false);
            setSelectedAnimal(null);
          }}
        />
        */}
      </div>
    );
  }

  if (editingAnimal) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <AnimalForm 
          animal={editingAnimal}
          onCancel={() => setEditingAnimal(null)}
          onSave={() => setEditingAnimal(null)}
        />
      </div>
    );
  }

  if (viewingAnimal) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">{t('animals.animalDetails')}</h2>
            <p className="text-gray-600 mt-1">{t('animals.completeInformation', { id: viewingAnimal.animalIdentificationNumber })}</p>
          </div>
          <button
            onClick={() => setViewingAnimal(null)}
            className="flex items-center space-x-2 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors duration-200"
          >
            <X className="w-4 h-4" />
            <span>{t('common.close')}</span>
          </button>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div>
              <h3 className="text-lg font-medium text-gray-900 mb-4">{t('animals.basicInformation')}</h3>
              <div className="space-y-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700">{t('animals.animalId')}</label>
                  <p className="text-sm text-gray-900">{viewingAnimal.animalIdentificationNumber}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">{t('animals.animalType')}</label>
                  <p className="text-sm text-gray-900">{t(`animals.${viewingAnimal.animalType.toLowerCase()}`)}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">{t('animals.batchId')}</label>
                  <p className="text-sm text-gray-900">{viewingAnimal.animalBatchId}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">{t('animals.batchNumber')}</label>
                  <p className="text-sm text-gray-900">{viewingAnimal.batchNumber || 'Individual'}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">{t('animals.cageId')}</label>
                  <p className="text-sm text-gray-900">{viewingAnimal.cageId}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">{t('animals.room')}</label>
                  <p className="text-sm text-gray-900">{getRoomById?.(viewingAnimal.roomId)?.name || 'Unknown'}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">{t('animals.animalNumber')}</label>
                  <p className="text-sm text-gray-900">{viewingAnimal.animalNumber}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">{t('animals.identificationNumber')}</label>
                  <p className="text-sm text-gray-900">{viewingAnimal.identificationNumber}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">{t('animals.gender')}</label>
                  <p className="text-sm text-gray-900">{t(`common.${viewingAnimal.gender.toLowerCase()}`)}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">{t('animals.status')}</label>
                  <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(viewingAnimal.status)}`}>
                    {t(`animals.${viewingAnimal.status.toLowerCase().replace(' ', '')}`)}
                  </span>
                </div>
              </div>
            </div>

            <div>
              <h3 className="text-lg font-medium text-gray-900 mb-4">{t('animals.studyInformation')}</h3>
              <div className="space-y-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700">{t('animals.arrivalDate')}</label>
                  <p className="text-sm text-gray-900">{new Date(viewingAnimal.arrivalDate).toLocaleDateString()}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">{t('animals.ageAtArrival')}</label>
                  <p className="text-sm text-gray-900">{viewingAnimal.ageAtArrival || 'Not specified'}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">{t('animals.breeder')}</label>
                  <p className="text-sm text-gray-900">{viewingAnimal.breeder}</p>
                </div>
                {viewingAnimal.infectionDate && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700">{t('animals.infectionDate')}</label>
                    <p className="text-sm text-gray-900">{new Date(viewingAnimal.infectionDate).toLocaleDateString()}</p>
                  </div>
                )}
                <div>
                  <label className="block text-sm font-medium text-gray-700">{t('animals.batchSize')}</label>
                  <p className="text-sm text-gray-900">{viewingAnimal.batchSize}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">{t('animals.currentStudy')}</label>
                  <p className="text-sm text-gray-900">{viewingAnimal.currentStudy || t('animals.notAssigned')}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">{t('animals.assignedPermit')}</label>
                  <p className="text-sm text-gray-900">{viewingAnimal.assignedPermit || t('animals.notAssigned')}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">{t('animals.geneticallyModified')}</label>
                  <p className="text-sm text-gray-900">{viewingAnimal.isGeneticallyModified ? t('common.yes') : t('common.no')}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">{t('animals.lifespanLimit')}</label>
                  <p className="text-sm text-gray-900">{viewingAnimal.lifespanLimit} {t('animals.days')}</p>
                </div>
                {viewingAnimal.studyTerminationDate && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700">{t('animals.studyTerminationDate')}</label>
                    <p className="text-sm text-gray-900">{new Date(viewingAnimal.studyTerminationDate).toLocaleDateString()}</p>
                  </div>
                )}
                {viewingAnimal.euthanasiaMethod && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700">{t('animals.euthanasiaMethod')}</label>
                    <p className="text-sm text-gray-900">{viewingAnimal.euthanasiaMethod}</p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {viewingAnimal.orderInformation && (
            <div className="mt-6 pt-6 border-t border-gray-200">
              <h3 className="text-lg font-medium text-gray-900 mb-2">{t('animals.orderInformation')}</h3>
              <p className="text-sm text-gray-700">{viewingAnimal.orderInformation}</p>
            </div>
          )}

          <div className="mt-6 pt-6 border-t border-gray-200">
            <h3 className="text-lg font-medium text-gray-900 mb-2">{t('animals.recordInformation')}</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              <div>
                <label className="block text-sm font-medium text-gray-700">{t('animals.createdBy')}</label>
                <p className="text-gray-900">{viewingAnimal.createdBy}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">{t('animals.createdAt')}</label>
                <p className="text-gray-900">{new Date(viewingAnimal.createdAt).toLocaleString()}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">{t('animals.lastUpdated')}</label>
                <p className="text-gray-900">{new Date(viewingAnimal.updatedAt).toLocaleString()}</p>
              </div>
            </div>
          </div>

          <div className="flex justify-end space-x-4 mt-6 pt-6 border-t border-gray-200">
            {user?.role !== 'Study Director' && (
              <button
                onClick={() => {
                  setViewingAnimal(null);
                  setEditingAnimal(viewingAnimal);
                }}
                className="flex items-center space-x-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition-colors duration-200"
              >
                <Edit className="w-4 h-4" />
                <span>{t('animals.editAnimal')}</span>
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }
  
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">{t('animals.title')}</h1>
          <p className="text-gray-600 mt-2">{t('animals.subtitle')}</p>
        </div>
        {user?.role !== 'Study Director' && (
          <button
            onClick={() => setShowAddForm(true)}
            className="flex items-center space-x-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition-colors duration-200"
          >
            <Plus className="w-5 h-5" />
            <span>{t('animals.addAnimal')}</span>
          </button>
        )}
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
                placeholder={t('animals.searchPlaceholder')}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <Filter className="w-5 h-5 text-gray-400" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="All">{t('animals.allStatus')}</option>
              <option value="Active">{t('common.active')}</option>
              <option value="Deceased">{t('animals.deceased')}</option>
              <option value="Transferred">{t('animals.transferred')}</option>
              <option value="Study Complete">{t('animals.studyComplete')}</option>
            </select>
          </div>
        </div>
      </div>

      {/* Animals Table */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  {t('animals.animalId')}
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  {t('animals.animalType')}
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  {t('animals.room')}
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  {t('animals.batchNumber')}
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  {t('animals.ageAtArrival')}
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  {t('animals.gender')}
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  {t('animals.status')}
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  {t('animals.currentStudy')}
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  {t('animals.arrivalDate')}
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  {t('common.actions')}
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredAnimals.map((animal) => (
                <tr key={animal.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div>
                      <div className="text-sm font-medium text-gray-900">
                        {animal.animalIdentificationNumber}
                      </div>
                      <div className="text-sm text-gray-500">
                        #{animal.animalNumber}
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {t(`animals.${animal.animalType.toLowerCase()}`)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">
                      {getRoomById?.(animal.roomId)?.name || 'Unknown'}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">
                      {animal.batchNumber || 'Individual'}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">
                      {animal.ageAtArrival || '-'}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {t(`common.${animal.gender.toLowerCase()}`)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(animal.status)}`}>
                      {t(`animals.${animal.status.toLowerCase().replace(' ', '')}`)}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {animal.currentStudy || '-'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {new Date(animal.arrivalDate).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <div className="flex items-center space-x-2">
                      <button 
                        onClick={() => {
                          if (addLogEntry) {
                            addLogEntry({
                              actionType: 'VIEW',
                              section: 'Animal Management',
                              details: `Viewed animal details: ${animal.animalIdentificationNumber}`,
                              animalId: animal.animalIdentificationNumber
                            });
                          }
                          setViewingAnimal(animal);
                        }}
                        className="text-blue-600 hover:text-blue-900"
                        title={t('common.view')}
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      {user?.role !== 'Study Director' && (
                        <>
                          <button 
                            onClick={() => {
                              if (addLogEntry) {
                                addLogEntry({
                                  actionType: 'EDIT',
                                  section: 'Animal Management',
                                  details: `Started editing animal: ${animal.animalIdentificationNumber}`,
                                  animalId: animal.animalIdentificationNumber
                                });
                              }
                              setEditingAnimal(animal);
                            }}
                            className="text-gray-600 hover:text-gray-900"
                            title={t('animals.editAnimal')}
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                          <button className="text-gray-600 hover:text-gray-900">
                            <MoreVertical className="w-4 h-4" />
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

        {filteredAnimals.length === 0 && (
          <div className="text-center py-12">
            <p className="text-gray-500">{t('animals.noAnimalsFound')}</p>
          </div>
        )}
      </div>
    </div>
  );
}