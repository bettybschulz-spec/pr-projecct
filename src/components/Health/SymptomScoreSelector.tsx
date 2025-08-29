import React, { useState } from 'react';
import { Check, FileText, AlertCircle } from 'lucide-react';
import { ScoreSheetTemplate } from '../../types/ScoreSheetTemplate';

interface SymptomScoreSelectorProps {
  permitNumber: string;
  selectedScores: number[];
  onScoreChange: (scores: number[]) => void;
  onNotesChange: (notes: string) => void;
  notes: string;
}

export default function SymptomScoreSelector({ 
  permitNumber, 
  selectedScores, 
  onScoreChange, 
  onNotesChange, 
  notes 
}: SymptomScoreSelectorProps) {
  // Mock data - in production this would come from your database
  const [scoreSheetTemplates] = useState<ScoreSheetTemplate[]>([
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
          category: 'Behavioral',
          isCritical: false
        },
        {
          id: 'E002',
          number: 2,
          description: 'Slight reduction in activity, mild lethargy',
          treatmentProtocol: 'Increase monitoring frequency, check food/water intake',
          severity: 'Mild',
          category: 'Behavioral',
          isCritical: false
        },
        {
          id: 'E003',
          number: 3,
          description: 'Visible tumor growth <10mm diameter',
          treatmentProtocol: 'Measure and document tumor size, continue study',
          severity: 'Moderate',
          category: 'Physical',
          isCritical: false
        },
        {
          id: 'E004',
          number: 4,
          description: 'Tumor growth 10-15mm diameter with mild discomfort',
          treatmentProtocol: 'Consider pain management, increase monitoring',
          severity: 'Moderate',
          category: 'Physical',
          isCritical: true
        },
        {
          id: 'E005',
          number: 5,
          description: 'Severe tumor growth >15mm or signs of distress',
          treatmentProtocol: 'Immediate veterinary consultation, consider endpoint',
          severity: 'Severe',
          category: 'Physical',
          isCritical: true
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
          category: 'Behavioral',
          isCritical: false
        },
        {
          id: 'E007',
          number: 2,
          description: 'Mild behavioral changes, slight reduction in exploration',
          treatmentProtocol: 'Document changes, increase observation periods',
          severity: 'Mild',
          category: 'Behavioral',
          isCritical: false
        },
        {
          id: 'E008',
          number: 3,
          description: 'Moderate behavioral abnormalities, repetitive behaviors',
          treatmentProtocol: 'Detailed behavioral analysis, consider intervention',
          severity: 'Moderate',
          category: 'Behavioral',
          isCritical: true
        }
      ]
    },
    {
      id: 'ST003',
      permitNumber: 'PERMIT-2024-003',
      title: 'Infectious Disease Protocol',
      description: 'Score sheet for infectious disease and immunology studies',
      createdBy: 'RC',
      createdAt: '2024-01-12T09:00:00Z',
      updatedAt: '2024-01-12T09:00:00Z',
      isActive: true,
      entries: [
        {
          id: 'E009',
          number: 1,
          description: 'No signs of infection, normal immune response',
          treatmentProtocol: 'Continue standard monitoring',
          severity: 'Mild',
          category: 'Immunological',
          isCritical: false
        },
        {
          id: 'E010',
          number: 2,
          description: 'Mild fever or elevated temperature',
          treatmentProtocol: 'Monitor temperature every 4 hours',
          severity: 'Mild',
          category: 'Immunological',
          isCritical: false
        },
        {
          id: 'E011',
          number: 3,
          description: 'Moderate infection symptoms, reduced activity',
          treatmentProtocol: 'Consider antibiotic treatment, increase monitoring',
          severity: 'Moderate',
          category: 'Immunological',
          isCritical: true
        },
        {
          id: 'E012',
          number: 4,
          description: 'Severe infection, sepsis risk',
          treatmentProtocol: 'Immediate veterinary intervention required',
          severity: 'Severe',
          category: 'Immunological',
          isCritical: true
        }
      ]
    }
  ]);

  const scoreSheet = scoreSheetTemplates.find(template => 
    template.permitNumber === permitNumber && template.isActive
  );

  const handleScoreToggle = (scoreNumber: number) => {
    const newScores = selectedScores.includes(scoreNumber)
      ? selectedScores.filter(score => score !== scoreNumber)
      : [...selectedScores, scoreNumber].sort((a, b) => a - b);
    
    onScoreChange(newScores);
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'Mild': return 'bg-green-100 text-green-800 border-green-200';
      case 'Moderate': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'Severe': return 'bg-red-100 text-red-800 border-red-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  if (!scoreSheet) {
    return (
      <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
        <div className="flex items-center">
          <AlertCircle className="w-5 h-5 text-amber-600 mr-2" />
          <div>
            <p className="text-amber-800 font-medium">No Score Sheet Found</p>
            <p className="text-amber-700 text-sm mt-1">
              No active score sheet template found for permit number: {permitNumber || 'Not assigned'}
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <div className="flex items-center space-x-2 mb-2">
          <FileText className="w-5 h-5 text-blue-600" />
          <h4 className="font-medium text-blue-900">{scoreSheet.title}</h4>
          <span className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full">
            {scoreSheet.permitNumber}
          </span>
        </div>
        <p className="text-blue-700 text-sm">{scoreSheet.description}</p>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-3">
          Select Observed Symptoms (Score Numbers)
        </label>
        <div className="space-y-2">
          {scoreSheet.entries.map(entry => (
            <div
              key={entry.id}
              className={`border rounded-lg p-3 cursor-pointer transition-all duration-200 ${
                selectedScores.includes(entry.number)
                  ? 'border-blue-500 bg-blue-50'
                  : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
              }`}
              onClick={() => handleScoreToggle(entry.number)}
            >
              <div className="flex items-start space-x-3">
                <div className="flex-shrink-0 mt-1">
                  <div className={`w-6 h-6 rounded border-2 flex items-center justify-center ${
                    selectedScores.includes(entry.number)
                      ? 'border-blue-500 bg-blue-500'
                      : 'border-gray-300'
                  }`}>
                    {selectedScores.includes(entry.number) && (
                      <Check className="w-4 h-4 text-white" />
                    )}
                  </div>
                </div>
                
                <div className="flex-1 min-w-0">
                  <div className="flex items-center space-x-2 mb-1">
                    <div className="w-6 h-6 bg-blue-100 text-blue-800 rounded-full flex items-center justify-center font-semibold text-sm">
                      {entry.number}
                    </div>
                    <span className={`px-2 py-1 text-xs font-medium rounded-full border ${getSeverityColor(entry.severity || 'Mild')}`}>
                      {entry.severity}
                    </span>
                    {entry.isCritical && (
                      <span className="px-2 py-1 bg-red-100 text-red-800 text-xs font-bold rounded-full border border-red-200">
                        CRITICAL
                      </span>
                    )}
                    {entry.category && (
                      <span className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded">
                        {entry.category}
                      </span>
                    )}
                  </div>
                  
                  <p className="text-sm font-medium text-gray-900 mb-1">
                    {entry.description}
                  </p>
                  
                  {entry.treatmentProtocol && (
                    <p className="text-sm text-gray-600">
                      <strong>Protocol:</strong> {entry.treatmentProtocol}
                    </p>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {selectedScores.length > 0 && (
        <div className="bg-green-50 border border-green-200 rounded-lg p-3">
          <p className="text-green-800 font-medium text-sm mb-1">Selected Scores:</p>
          <p className="text-green-700 text-sm">
            {selectedScores.join(', ')} - {selectedScores.length} symptom(s) selected
          </p>
        </div>
      )}

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Additional Notes
        </label>
        <textarea
          value={notes}
          onChange={(e) => onNotesChange(e.target.value)}
          rows={3}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          placeholder="Additional observations or notes about the selected symptoms..."
        />
      </div>
    </div>
  );
}