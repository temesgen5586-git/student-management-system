import React, { useState } from 'react';
import PageHeader from '../../components/common/PageHeader';

const ReportsAnalytics = () => {
  const [reportType, setReportType] = useState('students');

  return (
    <div>
      <PageHeader title="Reports & Analytics" subtitle="Generate insights" icon="📊" actions={<button className="btn-primary">Generate Report</button>} />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="card">
          <h3 className="font-semibold mb-3">Select Report</h3>
          <select className="input-field" value={reportType} onChange={(e) => setReportType(e.target.value)}>
            <option value="students">Student Enrollment</option>
            <option value="teachers">Teacher Statistics</option>
            <option value="grades">Grade Distribution</option>
            <option value="finance">Financial Summary</option>
          </select>
        </div>
        <div className="card">
          <h3 className="font-semibold mb-3">Export Options</h3>
          <div className="flex gap-3">
            <button className="btn-secondary">PDF</button>
            <button className="btn-secondary">Excel</button>
            <button className="btn-secondary">CSV</button>
          </div>
        </div>
      </div>
      <div className="card mt-6">
        <h3 className="font-semibold mb-3">Report Preview</h3>
        <div className="h-64 flex items-center justify-center text-muted-foreground">Chart preview will appear here</div>
      </div>
    </div>
  );
};

export default ReportsAnalytics;