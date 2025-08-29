import React, { useState } from 'react';
import { Plus, Search, Edit, Trash2, FileText, Shield, AlertCircle, Save, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../contexts/AuthContext';
import { ScoreSheetTemplate, ScoreSheetEntry } from '../../types/ScoreSheetTemplate';

export default function ScoreSheetManagement() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const [searchTerm, setSearchTerm] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState<ScoreSheetTemplate | null>(null);

  // Mock data - in production this would come from your database
  const [scoreSheetTemplates, setScoreSheetTemplates] = useState<ScoreSheetTemplate[]>([
    {
      id: 'ST001',
      permitNumber: 'PERMIT-2024-001',
      title: 'Cancer Research Protocol',
      description: 'Score sheet for cancer research studies with tumor monitoring',
      createdBy: 'MA',
      createdAt: '2024-01-15T08:00:00Z',
      updatedAt: '2024-01-15T08:00:00Z',
      isActive: true,
      entries: [
        {
          id: 'E001',
          number: 1,
          description: 'Normal behavior, no visible symptoms',
          treatmentProtocol: 'Continue standard monitoring',
          severity: 'Mild',
          category: 'Behavioral'
        },
        {
          id: 'E002',
          number: 2,
          description: 'Slight reduction in activity, mild lethargy',
          treatmentProtocol: 'Increase monitoring frequency, check food/water intake',
          severity: 'Mild',
          category: 'Behavioral'
        },
        {
          id: 'E003',
          number: 3,
          description: 'Visible tumor growth <10mm diameter',
          treatmentProtocol: 'Measure and document tumor size, continue study',
          severity: 'Moderate',
          category: 'Physical'
        },
        {
          id: 'E004',
          number: 4,
          description: 'Tumor growth 10-15mm diameter with mild discomfort',
          treatmentProtocol: 'Consider pain management, increase monitoring',
          severity: 'Moderate',
          category: 'Physical'
        },
        {
          id: 'E005',
          number: 5,
          description: 'Severe tumor growth >15mm or signs of distress',
          treatmentProtocol: 'Immediate veterinary consultation, consider endpoint',
          severity: 'Severe',
          category: 'Physical'
        }
      ]
    },
    {
      id: 'ST002',
      permitNumber: 'PERMIT-2024-002',
      title: 'Behavioral Studies Protocol',
      description: 'Score sheet for behavioral and neurological studies',
      createdBy: 'SC',
      createdAt: '2024-01-10T10:00:00Z',
      updatedAt: '2024-01-10T10:00:00Z',
      isActive: true,
      entries: [
        {
          id: 'E006',
          number: 1,
          description: 'Normal behavioral patterns and responses',
          treatmentProtocol: 'Continue standard behavioral assessments',
          severity: 'Mild',
          category: 'Behavioral'
        },
        {
          id: 'E007',
          number: 2,
          description: 'Mild behavioral changes, slight reduction in exploration',
          treatmentProtocol: 'Document changes, increase observation periods',
          severity: 'Mild',
          category: 'Behavioral'
        },
        {
          id: 'E008',
          number: 3,
          description: 'Moderate behavioral abnormalities, repetitive behaviors',
          treatmentProtocol: 'Detailed behavioral analysis, consider intervention',
          severity: 'Moderate',
          category: 'Behavioral'
        }
      ]
    }
  ]);

  // Check if user has permission (only Animal Experimenters and Administrators)
  if (user?.role !== 'Animal Experimenter' && user?.role !== 'Administrator' && user?.role !== 'Manager') {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-center">
          <Shield className="w-12 h-12 text-red-600 mx-auto mb-4" />
          <h2 className="text-lg font-semibold text-red-900 mb-2">Access Restricted</h2>
          <p className="text-red-700">
            Score Sheet Management is only accessible to Animal Experimenters, Managers, and Administrators 
            as per license requirements.
          </p>
        </div>
      </div>
    );
  }

  const filteredTemplates = scoreSheetTemplates.filter(template =>
    template.permitNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
    template.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    template.description.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'Mild': return 'bg-green-100 text-green-800 border-green-200';
      case 'Moderate': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'Severe': return 'bg-red-100 text-red-800 border-red-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  if (showAddForm || editingTemplate) {
    return (
      <ScoreSheetTemplateForm
        template={editingTemplate}
        onCancel={() => {
          setShowAddForm(false);
          setEditingTemplate(null);
        }}
        onSave={(template) => {
          if (editingTemplate) {
            setScoreSheetTemplates(templates =>
              templates.map(t => t.id === template.id ? template : t)
            );
          } else {
            setScoreSheetTemplates(templates => [...templates, template]);
          }
          setShowAddForm(false);
          setEditingTemplate(null);
        }}
      />
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Score Sheet Management</h1>
          <p className="text-gray-600 mt-2">Manage license-specific symptom score sheets and protocols</p>
        </div>
        <button
          onClick={() => setShowAddForm(true)}
          className="flex items-center space-x-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition-colors duration-200"
        >
          <Plus className="w-5 h-5" />
          <span>Create Score Sheet</span>
        </button>
      </div>

      {/* Search and Filters */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
        <div className="flex items-center space-x-4">
          <div className="flex-1">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search by permit number, title, or description..."
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Score Sheet Templates */}
      <div className="space-y-6">
        {filteredTemplates.map(template => (
          <div key={template.id} className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
              <div className="flex items-center justify-between">
                <div>
                  <div className="flex items-center space-x-3">
                    <FileText className="w-5 h-5 text-blue-600" />
                    <h3 className="text-lg font-semibold text-gray-900">{template.title}</h3>
                    <span className="px-2 py-1 bg-blue-100 text-blue-800 text-sm rounded-full">
                      {template.permitNumber}
                    </span>
                    {template.isActive ? (
                      <span className="px-2 py-1 bg-green-100 text-green-800 text-xs rounded-full">Active</span>
                    ) : (
                      <span className="px-2 py-1 bg-gray-100 text-gray-800 text-xs rounded-full">Inactive</span>
                    )}
                  </div>
                  <p className="text-gray-600 mt-1">{template.description}</p>
                  <p className="text-sm text-gray-500 mt-1">
                    Created by {template.createdBy} on {new Date(template.createdAt).toLocaleDateString()}
                  </p>
                </div>
                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => setEditingTemplate(template)}
                    className="p-2 text-blue-600 hover:text-blue-800 hover:bg-blue-50 rounded-md transition-colors duration-200"
                  >
                    <Edit className="w-4 h-4" />
                  </button>
                  <button className="p-2 text-red-600 hover:text-red-800 hover:bg-red-50 rounded-md transition-colors duration-200">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>

            <div className="p-6">
              <h4 className="text-md font-medium text-gray-900 mb-4">Score Sheet Entries</h4>
              <div className="space-y-3">
                {template.entries.map(entry => (
                  <div key={entry.id} className="flex items-start space-x-4 p-3 bg-gray-50 rounded-lg">
                    <div className="flex-shrink-0 w-8 h-8 bg-blue-100 text-blue-800 rounded-full flex items-center justify-center font-semibold">
                      {entry.number}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center space-x-2 mb-1">
                        <span className={`px-2 py-1 text-xs font-medium rounded-full border ${getSeverityColor(entry.severity || 'Mild')}`}>
                          {entry.severity}
                        </span>
                        {entry.category && (
                          <span className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded">
                            {entry.category}
                          </span>
                        )}
                      </div>
                      <p className="text-sm font-medium text-gray-900 mb-1">{entry.description}</p>
                      {entry.treatmentProtocol && (
                        <p className="text-sm text-gray-600">
                          <strong>Protocol:</strong> {entry.treatmentProtocol}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>

      {filteredTemplates.length === 0 && (
        <div className="text-center py-12">
          <FileText className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-500 mb-2">No score sheet templates found</p>
          <p className="text-sm text-gray-400">Create your first score sheet template to get started</p>
        </div>
      )}
    </div>
  );
}

interface ScoreSheetTemplateFormProps {
  template?: ScoreSheetTemplate | null;
  onCancel: () => void;
  onSave: (template: ScoreSheetTemplate) => void;
}

function ScoreSheetTemplateForm({ template, onCancel, onSave }: ScoreSheetTemplateFormProps) {
  const { user } = useAuth();
  const { t } = useTranslation();
  const [formData, setFormData] = useState({
    permitNumber: template?.permitNumber || '',
    title: template?.title || '',
    description: template?.description || '',
    isActive: template?.isActive ?? true
  });
  const [entries, setEntries] = useState<ScoreSheetEntry[]>(template?.entries || []);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? (e.target as HTMLInputElement).checked : value
    }));

    if (errors[name]) {
      setErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[name];
        return newErrors;
      });
    }
  };

  const addEntry = () => {
    const newEntry: ScoreSheetEntry = {
      id: `E${Date.now()}`,
      number: 0,
      description: '',
      treatmentProtocol: '',
      severity: 'Mild',
      category: ''
    };
    setEntries([...entries, newEntry]);
  };

  const updateEntry = (id: string, updates: Partial<ScoreSheetEntry>) => {
    setEntries(entries.map(entry => 
      entry.id === id ? { ...entry, ...updates } : entry
    ));
  };

  const removeEntry = (id: string) => {
    setEntries(entries.filter(entry => entry.id !== id));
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
    if (entries.length === 0) {
      newErrors.entries = 'At least one score sheet entry is required';
    }
    
    // Validate that all entries have valid Kennziffer numbers
    entries.forEach((entry, index) => {
      if (!entry.number || entry.number <= 0) {
        newErrors[`entry_${entry.id}`] = `Kennziffer for entry ${index + 1} must be a positive number`;
      }
    });

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    const scoreSheetTemplate: ScoreSheetTemplate = {
      id: template?.id || `ST${Date.now()}`,
      ...formData,
      entries,
      createdBy: template?.createdBy || user?.initials || 'Unknown',
      createdAt: template?.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    onSave(scoreSheetTemplate);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">
            {template ? 'Edit Score Sheet Template' : 'Create Score Sheet Template'}
          </h2>
          <p className="text-gray-600 mt-1">
            {template ? 'Update score sheet template and entries' : 'Create a new license-specific score sheet template'}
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
              placeholder="Describe the purpose and scope of this score sheet..."
            />
            {errors.description && (
              <div className="flex items-center mt-1 text-sm text-red-600">
                <AlertCircle className="w-4 h-4 mr-1" />
                {errors.description}
              </div>
            )}
          </div>

          <div className="mt-4">
            <label className="flex items-center space-x-2">
              <input
                type="checkbox"
                name="isActive"
                checked={formData.isActive}
                onChange={handleChange}
                className="text-blue-600 focus:ring-blue-500"
              />
              <span className="text-sm font-medium text-gray-700">Active Template</span>
            </label>
          </div>
        </div>

        {/* Score Sheet Entries */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-medium text-gray-900">Score Sheet Entries</h3>
            <button
              type="button"
              onClick={addEntry}
              className="flex items-center space-x-2 bg-blue-600 hover:bg-blue-700 text-white px-3 py-2 rounded-md text-sm transition-colors duration-200"
            >
              <Plus className="w-4 h-4" />
              <span>Add Entry</span>
            </button>
          </div>

          {errors.entries && (
            <div className="flex items-center mb-4 text-sm text-red-600">
              <AlertCircle className="w-4 h-4 mr-1" />
              {errors.entries}
            </div>
          )}

          <div className="space-y-4">
            {entries.map((entry, index) => (
              <div key={entry.id} className="bg-gray-50 rounded-lg p-4">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center space-x-2">
                    <span className="text-sm font-medium text-gray-700">{t('scoreSheetManagement.kennziffer')}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeEntry(entry.id)}
                    className="p-1 text-red-600 hover:text-red-800 hover:bg-red-50 rounded transition-colors duration-200"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <div className="mb-3">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    {t('scoreSheetManagement.kennziffer')} *
                  </label>
                  <input
                    type="number"
                    value={entry.number || ''}
                    onChange={(e) => updateEntry(entry.id, { number: parseInt(e.target.value) || 0 })}
                    min="1"
                    className={`w-24 px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                      errors[`entry_${entry.id}`] ? 'border-red-300 bg-red-50' : 'border-gray-300'
                    }`}
                    placeholder="1"
                    required
                  />
                  {errors[`entry_${entry.id}`] && (
                    <div className="flex items-center mt-1 text-sm text-red-600">
                      <AlertCircle className="w-4 h-4 mr-1" />
                      {errors[`entry_${entry.id}`]}
                    </div>
                  )}
                </div>

                <div className="mb-3">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    {t('scoreSheetManagement.kennziffer')} *
                  </label>
                  <input
                    type="number"
                    value={entry.number || ''}
                    onChange={(e) => updateEntry(entry.id, { number: parseInt(e.target.value) || 0 })}
                    min="1"
                    className={`w-24 px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                      errors[`entry_${entry.id}`] ? 'border-red-300 bg-red-50' : 'border-gray-300'
                    }`}
                    placeholder="1"
                    required
                  />
                  {errors[`entry_${entry.id}`] && (
                    <div className="flex items-center mt-1 text-sm text-red-600">
                      <AlertCircle className="w-4 h-4 mr-1" />
                      {errors[`entry_${entry.id}`]}
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-3">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Severity
                    </label>
                    <select
                      value={entry.severity}
                      onChange={(e) => updateEntry(entry.id, { severity: e.target.value as ScoreSheetEntry['severity'] })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                      <option value="Mild">Mild</option>
                      <option value="Moderate">Moderate</option>
                      <option value="Severe">Severe</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Category
                    </label>
                    <input
                      type="text"
                      value={entry.category || ''}
                      onChange={(e) => updateEntry(entry.id, { category: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="e.g., Behavioral, Physical"
                    />
                  </div>
                </div>

                <div className="mb-3">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Description *
                  </label>
                  <textarea
                    value={entry.description}
                    onChange={(e) => updateEntry(entry.id, { description: e.target.value })}
                    rows={2}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Describe the symptom or condition..."
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Treatment Protocol
                  </label>
                  <textarea
                    value={entry.treatmentProtocol || ''}
                    onChange={(e) => updateEntry(entry.id, { treatmentProtocol: e.target.value })}
                    rows={2}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Describe the recommended treatment or protocol..."
                  />
                </div>
              </div>
            ))}
          </div>

          {entries.length === 0 && (
            <div className="text-center py-8 text-gray-500">
              <p>No entries added yet</p>
              <p className="text-sm mt-1">Click "Add Entry" to create your first score sheet entry</p>
            </div>
          )}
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
            <span>{template ? 'Update Template' : 'Create Template'}</span>
          </button>
        </div>
      </form>
    </div>
  );
}