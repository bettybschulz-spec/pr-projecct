import React, { useState } from 'react';
import { Search, Filter, Clock, User, Eye, Edit, Plus, Trash2, Shield, Download } from 'lucide-react';
import { useSystemLog } from '../../contexts/SystemLogContext';
import { useAuth } from '../../contexts/AuthContext';
import { SystemLogEntry } from '../../types/SystemLog';

export default function SystemLogViewer() {
  const { logEntries, clearLog } = useSystemLog();
  const { user } = useAuth();
  const [searchTerm, setSearchTerm] = useState('');
  const [actionFilter, setActionFilter] = useState('All');
  const [sectionFilter, setSectionFilter] = useState('All');
  const [dateFilter, setDateFilter] = useState('');

  // Check if user has permission to view system log
  if (user?.role !== 'Administrator' && user?.role !== 'Study Director' && user?.role !== 'Manager') {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-center">
          <Shield className="w-12 h-12 text-red-600 mx-auto mb-4" />
          <h2 className="text-lg font-semibold text-red-900 mb-2">Access Restricted</h2>
          <p className="text-red-700">
            System Log is only accessible to Administrators, Study Directors, and Managers.
          </p>
        </div>
      </div>
    );
  }

  const filteredEntries = logEntries.filter(entry => {
    const matchesSearch = entry.details.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         entry.userFullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         entry.animalId?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesAction = actionFilter === 'All' || entry.actionType === actionFilter;
    const matchesSection = sectionFilter === 'All' || entry.section === sectionFilter;
    const matchesDate = !dateFilter || entry.timestamp.startsWith(dateFilter);
    return matchesSearch && matchesAction && matchesSection && matchesDate;
  });

  const getActionIcon = (actionType: string) => {
    switch (actionType) {
      case 'VIEW': return <Eye className="w-4 h-4" />;
      case 'EDIT': return <Edit className="w-4 h-4" />;
      case 'CREATE': return <Plus className="w-4 h-4" />;
      case 'DELETE': return <Trash2 className="w-4 h-4" />;
      case 'ACCESS': return <Shield className="w-4 h-4" />;
      default: return <Clock className="w-4 h-4" />;
    }
  };

  const getActionColor = (actionType: string) => {
    switch (actionType) {
      case 'VIEW': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'EDIT': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'CREATE': return 'bg-green-100 text-green-800 border-green-200';
      case 'DELETE': return 'bg-red-100 text-red-800 border-red-200';
      case 'ACCESS': return 'bg-purple-100 text-purple-800 border-purple-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const exportLog = () => {
    const csvContent = [
      ['Timestamp', 'User', 'Action', 'Section', 'Details', 'Animal ID'].join(','),
      ...filteredEntries.map(entry => [
        new Date(entry.timestamp).toLocaleString(),
        `${entry.userFullName} (${entry.userInitials})`,
        entry.actionType,
        entry.section,
        `"${entry.details.replace(/"/g, '""')}"`,
        entry.animalId || ''
      ].join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `system_log_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  const uniqueSections = [...new Set(logEntries.map(entry => entry.section))];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">System Log</h1>
          <p className="text-gray-600 mt-2">Complete audit trail of all system activities</p>
        </div>
        <div className="flex items-center space-x-4">
          <button
            onClick={exportLog}
            className="flex items-center space-x-2 bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg transition-colors duration-200"
          >
            <Download className="w-5 h-5" />
            <span>Export CSV</span>
          </button>
          {user?.role === 'Administrator' && (
            <button
              onClick={() => {
                if (confirm('Are you sure you want to clear the entire system log? This action cannot be undone.')) {
                  clearLog();
                }
              }}
              className="flex items-center space-x-2 bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg transition-colors duration-200"
            >
              <Trash2 className="w-5 h-5" />
              <span>Clear Log</span>
            </button>
          )}
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-6 mb-8">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Entries</p>
              <p className="text-3xl font-bold text-gray-900 mt-2">{logEntries.length}</p>
            </div>
            <div className="p-3 bg-gray-100 rounded-full">
              <Clock className="w-6 h-6 text-gray-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Views</p>
              <p className="text-3xl font-bold text-blue-600 mt-2">
                {logEntries.filter(e => e.actionType === 'VIEW').length}
              </p>
            </div>
            <div className="p-3 bg-blue-100 rounded-full">
              <Eye className="w-6 h-6 text-blue-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Edits</p>
              <p className="text-3xl font-bold text-yellow-600 mt-2">
                {logEntries.filter(e => e.actionType === 'EDIT').length}
              </p>
            </div>
            <div className="p-3 bg-yellow-100 rounded-full">
              <Edit className="w-6 h-6 text-yellow-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Creates</p>
              <p className="text-3xl font-bold text-green-600 mt-2">
                {logEntries.filter(e => e.actionType === 'CREATE').length}
              </p>
            </div>
            <div className="p-3 bg-green-100 rounded-full">
              <Plus className="w-6 h-6 text-green-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Deletes</p>
              <p className="text-3xl font-bold text-red-600 mt-2">
                {logEntries.filter(e => e.actionType === 'DELETE').length}
              </p>
            </div>
            <div className="p-3 bg-red-100 rounded-full">
              <Trash2 className="w-6 h-6 text-red-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
          <div>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search details, user, or animal ID..."
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>
          <div>
            <select
              value={actionFilter}
              onChange={(e) => setActionFilter(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="All">All Actions</option>
              <option value="VIEW">View</option>
              <option value="EDIT">Edit</option>
              <option value="CREATE">Create</option>
              <option value="DELETE">Delete</option>
              <option value="ACCESS">Access</option>
            </select>
          </div>
          <div>
            <select
              value={sectionFilter}
              onChange={(e) => setSectionFilter(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="All">All Sections</option>
              {uniqueSections.map(section => (
                <option key={section} value={section}>{section}</option>
              ))}
            </select>
          </div>
          <div>
            <input
              type="date"
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          <div>
            <button
              onClick={() => {
                setSearchTerm('');
                setActionFilter('All');
                setSectionFilter('All');
                setDateFilter('');
              }}
              className="w-full px-3 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors duration-200"
            >
              Clear Filters
            </button>
          </div>
        </div>
      </div>

      {/* Log Entries Table */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Timestamp
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  User
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Action
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Section
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Details
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Animal ID
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredEntries.map((entry) => (
                <tr key={entry.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div>
                      <div className="text-sm text-gray-900">
                        {new Date(entry.timestamp).toLocaleDateString()}
                      </div>
                      <div className="text-sm text-gray-500">
                        {new Date(entry.timestamp).toLocaleTimeString()}
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="flex-shrink-0 h-8 w-8">
                        <div className="h-8 w-8 rounded-full bg-gray-300 flex items-center justify-center">
                          <span className="text-xs font-medium text-gray-700">{entry.userInitials}</span>
                        </div>
                      </div>
                      <div className="ml-3">
                        <div className="text-sm font-medium text-gray-900">{entry.userInitials}</div>
                        <div className="text-sm text-gray-500">{entry.userFullName}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex items-center space-x-1 px-2 py-1 text-xs font-medium rounded-full border ${getActionColor(entry.actionType)}`}>
                      {getActionIcon(entry.actionType)}
                      <span>{entry.actionType}</span>
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {entry.section}
                  </td>
                  <td className="px-6 py-4">
                    <div className="text-sm text-gray-900 max-w-xs truncate" title={entry.details}>
                      {entry.details}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {entry.animalId || '-'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filteredEntries.length === 0 && (
          <div className="text-center py-12">
            <Clock className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-500 mb-2">No log entries found</p>
            <p className="text-sm text-gray-400">Try adjusting your filters or perform some actions to generate log entries</p>
          </div>
        )}
      </div>

      {/* Log Info */}
      <div className="mt-8 bg-blue-50 border border-blue-200 rounded-lg p-4">
        <div className="flex items-start">
          <Shield className="w-5 h-5 text-blue-600 mt-0.5 mr-3" />
          <div>
            <h4 className="text-sm font-medium text-blue-900">System Log Information</h4>
            <p className="text-sm text-blue-700 mt-1">
              This log tracks all user activities for audit and compliance purposes. 
              Entries are automatically created and stored locally. The system retains the last 1,000 entries.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}