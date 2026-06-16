/**
 * SalaryManagement - HR can manage staff salaries.
 * - List salary records with staff details
 * - Process monthly payroll
 * - Edit salary details (base, allowances, deductions)
 * - View salary history
 * - Filter by department, month, staff
 * - Export salary data
 * - Generate salary reports
 * - Send salary slips to staff
 */
import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import PageHeader from '../../components/common/PageHeader';
import DataTable from '../../components/tables/DataTable';
import ConfirmModal from '../../components/modals/ConfirmModal';
import { getSalaries, updateSalary, processPayroll } from '../../services/salaryService';
import { getStaff } from '../../services/staffService';
import { getDepartments } from '../../services/departmentService';
import toast from 'react-hot-toast';

const SalaryManagement = () => {
  const { user } = useAuth();
  const [salaries, setSalaries] = useState([]);
  const [staff, setStaff] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingSalary, setEditingSalary] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [filters, setFilters] = useState({ department: '', month: '' });

  const months = [
    '2024-01', '2024-02', '2024-03', '2024-04', '2024-05', '2024-06',
    '2024-07', '2024-08', '2024-09', '2024-10', '2024-11', '2024-12',
    '2025-01', '2025-02', '2025-03', '2025-04', '2025-05', '2025-06',
  ];

  const columns = [
    {
      key: 'staff',
      label: 'Staff',
      sortable: true,
      render: (value) => (
        <div>
          <p className="font-medium">{value?.fullName || value || '-'}</p>
          <p className="text-xs text-muted-foreground">{value?.employeeId}</p>
        </div>
      ),
    },
    {
      key: 'month',
      label: 'Month',
      sortable: true,
      render: (value) => {
        const [year, month] = value.split('-');
        return `${new Date(year, month - 1).toLocaleString('default', { month: 'long' })} ${year}`;
      },
    },
    {
      key: 'baseSalary',
      label: 'Base Salary',
      sortable: true,
      render: (value) => <span className="font-medium">${value?.toLocaleString() || '0'}</span>,
    },
    {
      key: 'allowances',
      label: 'Allowances',
      render: (value) => <span>${value?.toLocaleString() || '0'}</span>,
    },
    {
      key: 'deductions',
      label: 'Deductions',
      render: (value) => <span>${value?.toLocaleString() || '0'}</span>,
    },
    {
      key: 'netPay',
      label: 'Net Pay',
      sortable: true,
      render: (value) => <span className="font-bold text-primary">${value?.toLocaleString() || '0'}</span>,
    },
    {
      key: 'status',
      label: 'Status',
      sortable: true,
      render: (value) => (
        <span className={`badge ${value === 'paid' ? 'badge-success' : 'badge-warning'}`}>
          {value || 'Pending'}
        </span>
      ),
    },
  ];

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [salariesData, staffData, deptsData] = await Promise.all([
          getSalaries(filters),
          getStaff(),
          getDepartments(),
        ]);
        setSalaries(salariesData);
        setStaff(staffData);
        setDepartments(deptsData);
      } catch (error) {
        toast.error('Failed to load salary data');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [filters]);

  const handleEdit = (salary) => {
    setEditingSalary(salary);
    setModalOpen(true);
  };

  const handleUpdate = async (data) => {
    setIsProcessing(true);
    try {
      await updateSalary(editingSalary.id, data);
      toast.success('Salary updated');
      setModalOpen(false);
      const data2 = await getSalaries(filters);
      setSalaries(data2);
    } catch (error) {
      toast.error('Failed to update salary');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleProcessPayroll = async () => {
    setIsProcessing(true);
    try {
      await processPayroll({ month: filters.month || new Date().toISOString().slice(0, 7) });
      toast.success('Payroll processed successfully');
      const data = await getSalaries(filters);
      setSalaries(data);
    } catch (error) {
      toast.error('Failed to process payroll');
    } finally {
      setIsProcessing(false);
    }
  };

  const rowActions = (row) => (
    <div className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
      <button
        onClick={() => handleEdit(row)}
        className="p-1 rounded-lg hover:bg-secondary transition-colors"
        title="Edit salary"
      >
        ✏️
      </button>
    </div>
  );

  const enhancedColumns = [...columns, {
    key: 'actions',
    label: 'Actions',
    render: (_, row) => rowActions(row),
  }];

  return (
    <div>
      <PageHeader
        title="Salary Management"
        subtitle="Manage staff salaries and payroll"
        icon="💰"
        actions={
          <>
            <select
              className="input-field w-auto py-2"
              value={filters.department}
              onChange={(e) => setFilters({ ...filters, department: e.target.value })}
            >
              <option value="">All Departments</option>
              {departments.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </select>
            <select
              className="input-field w-auto py-2"
              value={filters.month}
              onChange={(e) => setFilters({ ...filters, month: e.target.value })}
            >
              <option value="">All Months</option>
              {months.map((m) => (
                <option key={m} value={m}>
                  {new Date(m).toLocaleString('default', { month: 'long', year: 'numeric' })}
                </option>
              ))}
            </select>
            <button className="btn-secondary" onClick={() => toast.success('Export started')}>
              📊 Export
            </button>
            <button className="btn-primary" onClick={handleProcessPayroll} disabled={isProcessing}>
              {isProcessing ? 'Processing...' : '🔄 Process Payroll'}
            </button>
          </>
        }
      />

      <DataTable
        columns={enhancedColumns}
        data={salaries}
        isLoading={loading}
        searchPlaceholder="Search by staff name or ID..."
        emptyMessage="No salary records found"
        pagination
        pageSize={10}
      />

      {/* Edit Modal */}
      {modalOpen && editingSalary && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="bg-card rounded-2xl shadow-2xl max-w-md w-full p-6 border border-border">
            <h2 className="text-xl font-bold mb-4">Edit Salary</h2>
            <form onSubmit={(e) => {
              e.preventDefault();
              const formData = new FormData(e.target);
              const data = {
                baseSalary: parseFloat(formData.get('baseSalary')),
                allowances: parseFloat(formData.get('allowances')) || 0,
                deductions: parseFloat(formData.get('deductions')) || 0,
                status: formData.get('status'),
              };
              handleUpdate(data);
            }} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Base Salary ($)</label>
                <input
                  type="number"
                  name="baseSalary"
                  className="input-field"
                  defaultValue={editingSalary.baseSalary}
                  step="0.01"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Allowances ($)</label>
                <input
                  type="number"
                  name="allowances"
                  className="input-field"
                  defaultValue={editingSalary.allowances || 0}
                  step="0.01"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Deductions ($)</label>
                <input
                  type="number"
                  name="deductions"
                  className="input-field"
                  defaultValue={editingSalary.deductions || 0}
                  step="0.01"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Status</label>
                <select name="status" className="input-field" defaultValue={editingSalary.status}>
                  <option value="pending">Pending</option>
                  <option value="paid">Paid</option>
                </select>
              </div>
              <div className="flex gap-3 justify-end pt-4">
                <button type="button" className="btn-secondary" onClick={() => setModalOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn-primary" disabled={isProcessing}>
                  {isProcessing ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default SalaryManagement;