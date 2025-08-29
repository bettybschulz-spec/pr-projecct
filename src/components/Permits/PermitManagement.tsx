import React, { useState } from 'react';
import { Plus, Search, Edit, Trash2, FileText, Calendar, Users, AlertTriangle, CheckCircle, Clock, XCircle } from 'lucide-react';
import { useData } from '../../contexts/DataContext';
import { useAuth } from '../../contexts/AuthContext';
import { useSystemLog } from '../../contexts/SystemLogContext';
import { Permit } from '../../types/Permit';
import PermitForm from './PermitForm';

export default function PermitManagement() {
  const { permits, deletePermit, getAnimalsForPermit } = useData();
  const { user } = useAuth();
  const { addLogEntry } = useSystemLog();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingPermit, setEditingPermit] = useState<Permit | null>(null);

  // Log access to Permit Management
  React.useEffect(() => {
    addLogEntry({
      actionType: 'ACCESS',
      section: 'Permit Management',
      details: 'Accessed Permit Management section'
    });
  }, [addLogEntry]);

  // Check if user has permission
  if (user?.role !== 'Administrator' && user?.role !== 'Manager' && user?.role !== 'Animal Experimenter' && user?.role !== 'Study Director') {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-center">
          <AlertTriangle className="w-12 h-12 text-red-600 mx-auto mb-4" />
          <h2 className="text-lg font-semibold text-red-900 mb-2">Access Restricted</h2>
          <p className="text-red-700">
            Permit Management is only accessible to Administrators, Managers, Animal Experimenters, and Study Directors.
          </p>
        </div>
      </div>
    );
  }

  const filteredPermits = permits.filter(permit => {
    const matchesSearch = permit.permitNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         permit.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         permit.principalInvestigator.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'All' || permit.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Active': return 'bg-green-100 text-green-800 border-green-200';
      case 'Expired': return 'bg-red-100 text-red-800 border-red-200';
      case 'Pending': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'Suspended': return 'bg-gray-100 text-gray-800 border-gray-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'Active': return <CheckCircle className="w-4 h-4" />;
      case 'Expired': return <XCircle className="w-4 h-4" />;
      case 'Pending': return <Clock className="w-4 h-4" />;
      case 'Suspended': return <AlertTriangle className="w-4 h-4" />;
      default: return <Clock className="w-4 h-4" />;
    }
  };

  const isExpired = (validUntil: string) => {
    return new Date(validUntil) < new Date();
  };

  const isExpiringSoon = (validUntil: string) => {
    const expiryDate = new Date(validUntil);
    const thirtyDaysFromNow = new Date();
    thirtyDaysFromNow.setDate(thirtyDaysFromNow.getDate() + 30);
    return expiryDate <= thirtyDaysFromNow && expiryDate >= new Date();
  };

  const handleDeletePermit = (permit: Permit) => {
    const assignedAnimals = getAnimalsForPermit(permit.permitNumber);
    if (assignedAnimals.length > 0) {
      alert(`Cannot delete permit ${permit.permitNumber}. It has ${assignedAnimals.length} animals assigned to it.`);
      return;
    }
    
    if (confirm(`Are you sure you want to delete permit ${permit.permitNumber}?`)) {
      deletePermit(permit.id);
    }
  };

  if (showAddForm) {
    return (
      <PermitForm
        onCancel={() => setShowAddForm(false)}
        onSave={() => setShowAddForm(false)}
      />
    );
  }

  if (editingPermit) {
    return (
      <PermitForm
        permit={editingPermit}
        onCancel={() => setEditingPermit(null)}
        onSave={() => setEditingPermit(null)}
      />
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Permit Management</h1>
          <p className="text-gray-600 mt-2">Manage research permits, validity periods, and associated score sheets</p>
        </div>
        {user?.role !== 'Study Director' && (
          <button
            onClick={() => setShowAddForm(true)}
            className="flex items-center space-x-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition-colors duration-200"
          >
            <Plus className="w-5 h-5" />
            <span>Add Permit</span>
          </button>
        )}
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Permits</p>
              <p className="text-3xl font-bold text-gray-900 mt-2">{permits.length}</p>
            </div>
            <div className="p-3 bg-blue-100 rounded-full">
              <FileText className="w-6 h-6 text-blue-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Active Permits</p>
              <p className="text-3xl font-bold text-green-600 mt-2">
                {permits.filter(p => p.status === 'Active').length}
              </p>
            </div>
            <div className="p-3 bg-green-100 rounded-full">
              <CheckCircle className="w-6 h-6 text-green-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Expiring Soon</p>
              <p className="text-3xl font-bold text-amber-600 mt-2">
                {permits.filter(p => isExpiringSoon(p.validUntil)).length}
              </p>
            </div>
            <div className="p-3 bg-amber-100 rounded-full">
              <AlertTriangle className="w-6 h-6 text-amber-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Animals</p>
              <p className="text-3xl font-bold text-blue-600 mt-2">
                {permits.reduce((sum, p) => sum + p.currentAnimals, 0)}
              </p>
            </div>
            <div className="p-3 bg-blue-100 rounded-full">
              <Users className="w-6 h-6 text-blue-600" />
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
                placeholder="Search by permit number, title, or PI..."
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
              <option value="Active">Active</option>
              <option value="Expired">Expired</option>
              <option value="Pending">Pending</option>
              <option value="Suspended">Suspended</option>
            </select>
          </div>
        </div>
      </div>

      {/* Permits Table */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Permit Details
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Principal Investigator
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Validity Period
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Animals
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
              {filteredPermits.map((permit) => {
                const assignedAnimals = getAnimalsForPermit(permit.permitNumber);
                const expired = isExpired(permit.validUntil);
                const expiringSoon = isExpiringSoon(permit.validUntil);
                
                return (
                  <tr key={permit.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4">
                      <div>
                        <div className="text-sm font-medium text-gray-900">
                          {permit.permitNumber}
                        </div>
                        <div className="text-sm text-gray-600">{permit.title}</div>
                        <div className="text-xs text-gray-500 mt-1">
                          {permit.animalTypes.join(', ')}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div>
                        <div className="text-sm text-gray-900">{permit.principalInvestigator}</div>
                        <div className="text-sm text-gray-500">{permit.institution}</div>
                        {permit.externalResearcher && (
                          <div className="text-xs text-gray-500">External: {permit.externalResearcher}</div>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div>
                        <div className="text-sm text-gray-900">
                          {new Date(permit.validFrom).toLocaleDateString()} - {new Date(permit.validUntil).toLocaleDateString()}
                        </div>
                        {expired && (
                          <div className="text-xs text-red-600 font-medium">Expired</div>
                        )}
                        {expiringSoon && !expired && (
                          <div className="text-xs text-amber-600 font-medium">Expires Soon</div>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm text-gray-900">
                        {assignedAnimals.length} / {permit.maxAnimals}
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2 mt-1">
                        <div 
                          className="bg-blue-600 h-2 rounded-full" 
                          style={{ width: `${(assignedAnimals.length / permit.maxAnimals) * 100}%` }}
                        ></div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center space-x-1 px-2 py-1 text-xs font-medium rounded-full border ${getStatusColor(permit.status)}`}>
                        {getStatusIcon(permit.status)}
                        <span>{permit.status}</span>
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right text-sm font-medium">
                      <div className="flex items-center space-x-2">
                        {user?.role !== 'Study Director' && (
                          <>
                            <button
                              onClick={() => setEditingPermit(permit)}
                              className="text-blue-600 hover:text-blue-900"
                              title="Edit Permit"
                            >
                              <Edit className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleDeletePermit(permit)}
                              className="text-red-600 hover:text-red-900"
                              title="Delete Permit"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {filteredPermits.length === 0 && (
          <div className="text-center py-12">
            <FileText className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-500 mb-2">No permits found</p>
            <p className="text-sm text-gray-400">Create your first permit to get started</p>
          </div>
        )}
      </div>

      {/* Expiring Permits Alert */}
      {permits.filter(p => isExpiringSoon(p.validUntil)).length > 0 && (
        <div className="mt-8 bg-amber-50 border border-amber-200 rounded-lg p-4">
          <div className="flex items-start">
            <AlertTriangle className="w-5 h-5 text-amber-600 mt-0.5 mr-3" />
            <div>
              <h4 className="text-sm font-medium text-amber-900">Permits Expiring Soon</h4>
              <div className="text-sm text-amber-700 mt-1">
                {permits.filter(p => isExpiringSoon(p.validUntil)).map(permit => (
                  <div key={permit.id}>
                    {permit.permitNumber} expires on {new Date(permit.validUntil).toLocaleDateString()}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}