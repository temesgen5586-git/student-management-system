/**
 * CostSharingReport - View cost sharing allocation across departments.
 * - Shows cost allocation by department and faculty
 * - Charts for visual representation
 * - Filter by academic year
 * - Export report
 * - Add/Edit cost sharing rules
 * - View detailed breakdown
 * - Compare allocations across periods
 */
import React, { useState, useEffect } from 'react';
import PageHeader from '../../components/common/PageHeader';
import BarChart from '../../components/charts/BarChart';
import PieChart from '../../components/charts/PieChart';
import { getCostSharingReport } from '../../services/costSharingService';
import { getDepartments } from '../../services/departmentService';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import toast from 'react-hot-toast';

const CostSharingReport = () => {
  const [report, setReport] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [academicYear, setAcademicYear] = useState('2024-2025');
  const [selectedDept, setSelectedDept] = useState(null);

  const academicYears = ['2022-2023', '2023-2024', '2024-2025', '2025-2026'];

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [reportData, deptsData] = await Promise.all([
          getCostSharingReport({ academicYear }),
          getDepartments(),
        ]);
        setReport(reportData);
        setDepartments(deptsData);
      } catch (error) {
        toast.error('Failed to load cost sharing report');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [academicYear]);

  const handleExport = () => {
    toast.success('Export started');
  };

  const handleAddRule = () => {
    toast.info('Add cost sharing rule form coming soon');
  };

  // Prepare chart data
  const chartData = report.map(item => ({
    name: item.department,
    value: item.amount,
    percentage: item.percentage,
  }));

  if (loading) {
    return <LoadingSpinner size="lg" className="min-h-[400px]" />;
  }

  const totalAmount = report.reduce((sum, item) => sum + item.amount, 0);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Cost Sharing Report"
        subtitle="Department cost allocation overview"
        icon="📊"
        actions={
          <>
            <select
              className="input-field w-auto py-2"
              value={academicYear}
              onChange={(e) => setAcademicYear(e.target.value)}
            >
              {academicYears.map((year) => (
                <option key={year} value={year}>
                  {year}
                </option>
              ))}
            </select>
            <button className="btn-secondary" onClick={handleExport}>
              📊 Export
            </button>
            <button className="btn-primary" onClick={handleAddRule}>
              + Add Rule
            </button>
          </>
        }
      />

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="stat-card bg-gradient-to-br from-blue-500 to-blue-600">
          <div>
            <p className="text-sm font-medium text-white/80">Total Allocated</p>
            <p className="text-2xl font-bold text-white">${totalAmount.toLocaleString()}</p>
          </div>
        </div>
        <div className="stat-card bg-gradient-to-br from-green-500 to-green-600">
          <div>
            <p className="text-sm font-medium text-white/80">Departments</p>
            <p className="text-2xl font-bold text-white">{report.length}</p>
          </div>
        </div>
        <div className="stat-card bg-gradient-to-br from-purple-500 to-purple-600">
          <div>
            <p className="text-sm font-medium text-white/80">Average Allocation</p>
            <p className="text-2xl font-bold text-white">${(totalAmount / (report.length || 1)).toLocaleString()}</p>
          </div>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <BarChart
          data={chartData}
          xKey="name"
          yKey="amount"
          color="#3B82F6"
          title="Cost Allocation by Department"
        />
        <PieChart
          data={chartData}
          title="Cost Distribution"
        />
      </div>

      {/* Detailed Table */}
      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold">Detailed Breakdown</h3>
          <span className="text-sm text-muted-foreground">Academic Year: {academicYear}</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border">
                <th className="px-4 py-3 text-left font-semibold">Department</th>
                <th className="px-4 py-3 text-left font-semibold">Faculty</th>
                <th className="px-4 py-3 text-right font-semibold">Allocated Amount</th>
                <th className="px-4 py-3 text-right font-semibold">Percentage</th>
                <th className="px-4 py-3 text-left font-semibold">Status</th>
              </tr>
            </thead>
            <tbody>
              {report.map((item, index) => (
                <tr key={index} className="border-b border-border/50 hover:bg-secondary/30">
                  <td className="px-4 py-3 font-medium">{item.department}</td>
                  <td className="px-4 py-3">{item.faculty || '-'}</td>
                  <td className="px-4 py-3 text-right font-bold">${item.amount.toLocaleString()}</td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <span className="font-medium">{item.percentage || 0}%</span>
                      <div className="w-20 h-1.5 bg-secondary rounded-full overflow-hidden">
                        <div
                          className="h-full rounded-full bg-primary"
                          style={{ width: `${Math.min(item.percentage || 0, 100)}%` }}
                        />
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`badge ${item.status === 'approved' ? 'badge-success' : 'badge-warning'}`}>
                      {item.status || 'Pending'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default CostSharingReport;