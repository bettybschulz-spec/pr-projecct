import React, { useState } from 'react';
import { Plus, Search, Edit, Trash2, Shield, Users, Mail, Key } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { User, UserRole } from '../../types/User';

export default function UserManagement() {
  const { user } = useAuth();
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState('All');

  // Mock users data - in production this would come from your user management system
  const [users] = useState<User[]>([
    {
      id: '1',
      username: 'admin',
      fullName: 'System Administrator',
      initials: 'SA',
      role: 'Administrator',
      email: 'admin@facility.com',
      licenses: ['ALL'],
      isActive: true,
      createdAt: '2024-01-01T00:00:00Z',
      lastLogin: '2024-01-15T08:30:00Z'
    },
    {
      id: '2',
      username: 'experimenter1',
      fullName: 'Dr. Maria Anderson',
      initials: 'MA',
      role: 'Animal Experimenter',
      email: 'maria.anderson@facility.com',
      licenses: ['CANCER_RESEARCH', 'IMMUNOLOGY'],
      isActive: true,
      createdAt: '2024-01-01T00:00:00Z',
      lastLogin: '2024-01-15T09:15:00Z'
    },
    {
      id: '3',
      username: 'caretaker1',
      fullName: 'John Thompson',
      initials: 'JT',
      role: 'TIPF/Animal Caretaker',
      email: 'john.thompson@facility.com',
      licenses: ['BASIC_CARE', 'MONITORING'],
      isActive: true,
      createdAt: '2024-01-01T00:00:00Z',
      lastLogin: '2024-01-14T16:45:00Z'
    },
    {
      id: '4',
      username: 'researcher1',
      fullName: 'Dr. Sarah Chen',
      initials: 'SC',
      role: 'Animal Experimenter',
      email: 'sarah.chen@facility.com',
      licenses: ['BEHAVIORAL_STUDIES', 'NEUROSCIENCE'],
      isActive: true,
      createdAt: '2024-01-05T00:00:00Z',
      lastLogin: '2024-01-13T14:20:00Z'
    },
    {
      id: '5',
      username: 'caretaker2',
      fullName: 'Mike Wilson',
      initials: 'MW',
      role: 'TIPF/Animal Caretaker',
      email: 'mike.wilson@facility.com',
      licenses: ['BASIC_CARE', 'VETERINARY_ASSIST'],
      isActive: false,
      createdAt: '2023-12-15T00:00:00Z',
      lastLogin: '2024-01-10T10:30:00Z'
    }
  ]);

  const filteredUsers = users.filter(u => {
    const matchesSearch = u.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         u.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         u.email.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesRole = roleFilter === 'All' || u.role === roleFilter;
    return matchesSearch && matchesRole;
  });

  const getRoleColor = (role: UserRole) => {
    switch (role) {
      case 'Administrator': return 'bg-purple-100 text-purple-800 border-purple-200';
      case 'Animal Experimenter': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'TIPF/Animal Caretaker': return 'bg-green-100 text-green-800 border-green-200';
      case 'Study Director': return 'bg-indigo-100 text-indigo-800 border-indigo-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getStatusColor = (isActive: boolean) => {
    return isActive 
      ? 'bg-green-100 text-green-800 border-green-200'
      : 'bg-red-100 text-red-800 border-red-200';
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">User Management</h1>
          <p className="text-gray-600 mt-2">Manage user accounts, roles, and permissions</p>
        </div>
        <button className="flex items-center space-x-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition-colors duration-200">
          <Plus className="w-5 h-5" />
          <span>Add User</span>
        </button>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Users</p>
              <p className="text-3xl font-bold text-gray-900 mt-2">{users.length}</p>
            </div>
            <div className="p-3 bg-blue-100 rounded-full">
              <Users className="w-6 h-6 text-blue-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Active Users</p>
              <p className="text-3xl font-bold text-green-600 mt-2">
                {users.filter(u => u.isActive).length}
              </p>
            </div>
            <div className="p-3 bg-green-100 rounded-full">
              <Shield className="w-6 h-6 text-green-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Experimenters</p>
              <p className="text-3xl font-bold text-blue-600 mt-2">
                {users.filter(u => u.role === 'Animal Experimenter').length}
              </p>
            </div>
            <div className="p-3 bg-blue-100 rounded-full">
              <Key className="w-6 h-6 text-blue-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Caretakers</p>
              <p className="text-3xl font-bold text-amber-600 mt-2">
                {users.filter(u => u.role === 'TIPF/Animal Caretaker').length}
              </p>
            </div>
            <div className="p-3 bg-amber-100 rounded-full">
              <Mail className="w-6 h-6 text-amber-600" />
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
                placeholder="Search by name, username, or email..."
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>
          <div>
            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              className="border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="All">All Roles</option>
              <option value="Administrator">Administrator</option>
              <option value="Animal Experimenter">Animal Experimenter</option>
              <option value="TIPF/Animal Caretaker">TIPF/Animal Caretaker</option>
              <option value="Manager">Manager</option>
              <option value="Student">Student</option>
              <option value="Study Director">Study Director</option>
            </select>
          </div>
        </div>
      </div>

      {/* Users Table */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  User
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Role
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Licenses
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Last Login
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredUsers.map((u) => (
                <tr key={u.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="flex-shrink-0 h-10 w-10">
                        <div className="h-10 w-10 rounded-full bg-gray-300 flex items-center justify-center">
                          <span className="text-sm font-medium text-gray-700">{u.initials}</span>
                        </div>
                      </div>
                      <div className="ml-4">
                        <div className="text-sm font-medium text-gray-900">{u.fullName}</div>
                        <div className="text-sm text-gray-500">{u.email}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full border ${getRoleColor(u.role)}`}>
                      {u.role}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full border ${getStatusColor(u.isActive)}`}>
                      {u.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex flex-wrap gap-1">
                      {u.licenses.slice(0, 2).map(license => (
                        <span key={license} className="px-2 py-1 bg-gray-100 text-gray-800 text-xs rounded">
                          {license}
                        </span>
                      ))}
                      {u.licenses.length > 2 && (
                        <span className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded">
                          +{u.licenses.length - 2} more
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {u.lastLogin ? new Date(u.lastLogin).toLocaleDateString() : 'Never'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <div className="flex items-center space-x-2">
                      <button className="text-blue-600 hover:text-blue-900">
                        <Edit className="w-4 h-4" />
                      </button>
                      {u.id !== user?.id && (
                        <button className="text-red-600 hover:text-red-900">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filteredUsers.length === 0 && (
          <div className="text-center py-12">
            <p className="text-gray-500">No users found matching your criteria.</p>
          </div>
        )}
      </div>

      {/* GDPR Compliance Notice */}
      <div className="mt-8 bg-blue-50 border border-blue-200 rounded-lg p-4">
        <div className="flex items-start">
          <Shield className="w-5 h-5 text-blue-600 mt-0.5 mr-3" />
          <div>
            <h4 className="text-sm font-medium text-blue-900">GDPR Compliance</h4>
            <p className="text-sm text-blue-700 mt-1">
              All user data is handled in compliance with GDPR regulations. User activity is logged for audit purposes, 
              and personal data is protected with appropriate security measures.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}