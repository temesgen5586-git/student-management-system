import React, { useState, useEffect } from 'react';
import PageHeader from '../../components/common/PageHeader';
import DataTable from '../../components/tables/DataTable';
import { getFeeStructures } from '../../services/feeService';
import toast from 'react-hot-toast';

const FeeStructure = () => {
  const [fees, setFees] = useState([]);
  const [loading, setLoading] = useState(true);

  const columns = [
    { key: 'program', label: 'Program' },
    { key: 'year', label: 'Academic Year' },
    { key: 'tuition', label: 'Tuition', render: (v) => `$${v}` },
    { key: 'otherFees', label: 'Other Fees', render: (v) => `$${v}` },
    { key: 'total', label: 'Total', render: (v) => `$${v}` },
  ];

  useEffect(() => {
    const fetch = async () => {
      try {
        const data = await getFeeStructures();
        setFees(data);
      } catch (error) {
        toast.error('Failed to load fee structure');
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, []);

  return (
    <div>
      <PageHeader title="Fee Structure" subtitle="Define fee schedules" icon="💰" actions={<button className="btn-primary">+ Add Fee Structure</button>} />
      <DataTable columns={columns} data={fees} isLoading={loading} />
    </div>
  );
};

export default FeeStructure;