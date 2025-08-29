import React, { useState } from 'react';
import { Download, FileSpreadsheet, Calendar, Filter, AlertCircle } from 'lucide-react';
import * as XLSX from 'xlsx';
import { useData } from '../../contexts/DataContext';
import { useAuth } from '../../contexts/AuthContext'; // Removed as ControlSheet is removed

export default function ReportGeneration() {
  const { animals, scoreSheets, controlSheets, healthRecords } = useData();
  const { user } = useAuth();
  
  const [selectedStudy, setSelectedStudy] = useState('');
  const [reportType, setReportType] = useState('comprehensive');
  const [dateRange, setDateRange] = useState({
    startDate: '',
    endDate: new Date().toISOString().split('T')[0]
  });
  const [isGenerating, setIsGenerating] = useState(false);

  // Extract unique studies from animals
  const studies = [...new Set(animals
    .filter(animal => animal.currentStudy)
    .map(animal => animal.currentStudy)
  )].filter(Boolean) as string[];

  const validateInputs = () => {
    if (!selectedStudy) {
      alert('Please select a study to generate the report.');
      return false;
    }
    return true;
  };

  const generateExcelReport = async () => {
    if (!validateInputs()) return;

    setIsGenerating(true);

    try {
      // Find animals in the selected study
      const studyAnimals = animals.filter(animal => animal.currentStudy === selectedStudy);
      
      if (studyAnimals.length === 0) {
        alert('No animals found for the selected study.');
        setIsGenerating(false);
        return;
      }

      // Create workbook
      const workbook = XLSX.utils.book_new();

      // Generate different sheets based on report type
      if (reportType === 'comprehensive' || reportType === 'animals') {
        // Animals Overview Sheet
        const animalsData = studyAnimals.map(animal => ({
          'Animal ID': animal.animalIdentificationNumber,
          'Batch ID': animal.animalBatchId,
          'Cage ID': animal.cageId,
          'Animal Number': animal.animalNumber,
          'Identification Number': animal.identificationNumber,
          'Gender': animal.gender,
          'Status': animal.status,
          'Arrival Date': animal.arrivalDate,
          'Batch Size': animal.batchSize,
          'Order Information': animal.orderInformation,
          'Current Study': animal.currentStudy,
          'Created By': animal.createdBy,
          'Created At': new Date(animal.createdAt).toLocaleString(),
          'Updated At': new Date(animal.updatedAt).toLocaleString()
        }));

        const animalsSheet = XLSX.utils.json_to_sheet(animalsData);
        XLSX.utils.book_append_sheet(workbook, animalsSheet, 'Animals Overview');
      }

      if (reportType === 'comprehensive' || reportType === 'scoresheets') {
        // Score Sheets Data
        const studyAnimalIds = studyAnimals.map(a => a.animalIdentificationNumber);
        const studyScoreSheets = scoreSheets.filter(sheet => 
          studyAnimalIds.includes(sheet.animalIdentificationNumber) &&
          (!dateRange.startDate || sheet.date >= dateRange.startDate) &&
          (!dateRange.endDate || sheet.date <= dateRange.endDate)
        );

        const scoreSheetsData = studyScoreSheets.map(sheet => ({
          'Animal ID': sheet.animalIdentificationNumber,
          'Batch': sheet.animalBatch,
          'Cage ID': sheet.cageId,
          'Animal Number': sheet.animalNumber,
          'Identification Number': sheet.identificationNumber,
          'Date': sheet.date,
          'Time': sheet.time,
          'Visa': sheet.visa,
          'Role': sheet.role,
          'Event Type': sheet.eventType,
          'Symptoms': sheet.symptoms.join(', '),
          'Treatment Location': sheet.treatmentLocation,
          'Treatment Type': sheet.treatmentType,
          'Notes': sheet.notes,
          'All Other Animals OK': sheet.allOtherAnimalsOk ? 'Yes' : 'No',
          'Created By': sheet.createdBy,
          'Created At': new Date(sheet.createdAt).toLocaleString()
        }));

        if (scoreSheetsData.length > 0) {
          const scoreSheetsSheet = XLSX.utils.json_to_sheet(scoreSheetsData);
          XLSX.utils.book_append_sheet(workbook, scoreSheetsSheet, 'Score Sheets');
        }
      }

      if (reportType === 'comprehensive' || reportType === 'health') {
        // Health Records Data
        const studyAnimalIds = studyAnimals.map(a => a.id);
        const studyHealthRecords = healthRecords.filter(record => 
          studyAnimalIds.includes(record.animalId) &&
          (!dateRange.startDate || record.date >= dateRange.startDate) &&
          (!dateRange.endDate || record.date <= dateRange.endDate)
        );

        const healthRecordsData = studyHealthRecords.map(record => {
          const animal = studyAnimals.find(a => a.id === record.animalId);
          return {
            'Animal ID': animal?.animalIdentificationNumber || 'Unknown',
            'Date': record.date,
            'Time': record.time,
            'Assessed By': record.assessedBy,
            'Assessor Initials': record.assessorInitials,
            'Assessor Role': record.assessorRole,
            'Overall Status': record.overallStatus,
            'Symptoms Count': record.symptoms.length,
            'Symptoms Details': record.symptoms.map(s => 
              `${s.type} (${s.location}, ${s.severity}, ${s.status})`
            ).join('; '),
            'Treatments Count': record.treatments.length,
            'Treatments Details': record.treatments.map(t => 
              `${t.type} ${t.medication ? `- ${t.medication}` : ''} (${t.administration})`
            ).join('; '),
            'Notes': record.notes,
            'Transferred From Previous': record.transferredFromPrevious ? 'Yes' : 'No',
            'Created At': new Date(record.createdAt).toLocaleString(),
            'Updated At': new Date(record.updatedAt).toLocaleString()
          };
        });

        if (healthRecordsData.length > 0) {
          const healthRecordsSheet = XLSX.utils.json_to_sheet(healthRecordsData);
          XLSX.utils.book_append_sheet(workbook, healthRecordsSheet, 'Health Records');
        }
      }

      // Add summary sheet for comprehensive reports
      if (reportType === 'comprehensive') {
        const summaryData = [
          { 'Metric': 'Study Name', 'Value': selectedStudy },
          { 'Metric': 'Report Generated By', 'Value': user?.fullName || 'Unknown' },
          { 'Metric': 'Report Generated At', 'Value': new Date().toLocaleString() },
          { 'Metric': 'Date Range', 'Value': `${dateRange.startDate || 'All'} to ${dateRange.endDate}` },
          { 'Metric': 'Total Animals', 'Value': studyAnimals.length },
          { 'Metric': 'Active Animals', 'Value': studyAnimals.filter(a => a.status === 'Active').length },
          { 'Metric': 'Deceased Animals', 'Value': studyAnimals.filter(a => a.status === 'Deceased').length },
          { 'Metric': 'Transferred Animals', 'Value': studyAnimals.filter(a => a.status === 'Transferred').length },
          { 'Metric': 'Study Complete Animals', 'Value': studyAnimals.filter(a => a.status === 'Study Complete').length },
          { 'Metric': 'Total Score Sheet Entries', 'Value': scoreSheets.filter(s => studyAnimals.some(a => a.animalIdentificationNumber === s.animalIdentificationNumber)).length },
          { 'Metric': 'Total Health Records', 'Value': healthRecords.filter(h => studyAnimals.some(a => a.id === h.animalId)).length }
        ];

        const summarySheet = XLSX.utils.json_to_sheet(summaryData);
        XLSX.utils.book_append_sheet(workbook, summarySheet, 'Summary');
      }

      // Generate filename and download
      const fileName = `${selectedStudy.replace(/[^a-zA-Z0-9]/g, '_')}_Report.xlsx`;
      XLSX.writeFile(workbook, fileName);

    } catch (error) {
      console.error('Error generating report:', error);
      alert('An error occurred while generating the report. Please try again.');
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Report Generation</h1>
        <p className="text-gray-600 mt-2">Generate comprehensive Excel reports for study data analysis</p>
      </div>

      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="space-y-6">
          {/* Study Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Select Study *
            </label>
            <select
              value={selectedStudy}
              onChange={(e) => setSelectedStudy(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="">Choose a study...</option>
              {studies.map(study => (
                <option key={study} value={study}>{study}</option>
              ))}
            </select>
            {studies.length === 0 && (
              <div className="flex items-center mt-2 text-sm text-amber-600">
                <AlertCircle className="w-4 h-4 mr-1" />
                No studies found. Please ensure animals are assigned to studies.
              </div>
            )}
          </div>

          {/* Report Type Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Report Type
            </label>
            <select
              value={reportType}
              onChange={(e) => setReportType(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="comprehensive">Comprehensive Report (All Data)</option>
              <option value="animals">Animals Overview Only</option>
              <option value="scoresheets">Score Sheets Only</option>
              <option value="health">Health Records Only</option>
            </select>
          </div>

          {/* Date Range Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Date Range (Optional)
            </label>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-gray-500 mb-1">Start Date</label>
                <input
                  type="date"
                  value={dateRange.startDate}
                  onChange={(e) => setDateRange(prev => ({ ...prev, startDate: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-xs text-gray-500 mb-1">End Date</label>
                <input
                  type="date"
                  value={dateRange.endDate}
                  onChange={(e) => setDateRange(prev => ({ ...prev, endDate: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </div>
          </div>

          {/* Report Preview */}
          {selectedStudy && (
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <h3 className="text-sm font-medium text-blue-900 mb-2">Report Preview</h3>
              <div className="text-sm text-blue-700 space-y-1">
                <p><strong>Study:</strong> {selectedStudy}</p>
                <p><strong>Animals:</strong> {animals.filter(a => a.currentStudy === selectedStudy).length}</p>
                <p><strong>Report Type:</strong> {reportType.charAt(0).toUpperCase() + reportType.slice(1)}</p>
                <p><strong>Date Range:</strong> {dateRange.startDate || 'All'} to {dateRange.endDate}</p>
                <p><strong>File Name:</strong> {selectedStudy.replace(/[^a-zA-Z0-9]/g, '_')}_Report.xlsx</p>
              </div>
            </div>
          )}

          {/* Generate Button */}
          <div className="flex justify-end">
            <button
              onClick={generateExcelReport}
              disabled={!selectedStudy || isGenerating}
              className="flex items-center space-x-2 bg-green-600 hover:bg-green-700 disabled:bg-gray-400 disabled:cursor-not-allowed text-white px-6 py-3 rounded-lg transition-colors duration-200"
            >
              {isGenerating ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  <span>Generating...</span>
                </>
              ) : (
                <>
                  <Download className="w-5 h-5" />
                  <span>Generate Excel Report</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Instructions */}
      <div className="mt-8 bg-gray-50 border border-gray-200 rounded-lg p-6">
        <div className="flex items-start">
          <FileSpreadsheet className="w-5 h-5 text-gray-600 mt-0.5 mr-3" />
          <div>
            <h4 className="text-sm font-medium text-gray-900">Report Generation Instructions</h4>
            <ul className="text-sm text-gray-600 mt-2 space-y-1">
              <li>• Select a study from the dropdown to generate reports for all animals in that study</li>
              <li>• Choose the type of data to include in your report</li>
              <li>• Optionally filter by date range to focus on specific time periods</li>
              <li>• The Excel file will contain separate sheets for different data types</li>
              <li>• Comprehensive reports include a summary sheet with key metrics</li>
              <li>• Files are automatically named with the study name and "_Report.xlsx" suffix</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}