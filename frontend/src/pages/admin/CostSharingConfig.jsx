import React, { useState, useEffect } from 'react';
import PageHeader from '../../components/common/PageHeader';
import { getCostSharingConfigs } from '../../services/costSharingService';
import toast from 'react-hot-toast';

const CostSharingConfig = () => {
  const [configs, setConfigs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      try {
        const data = await getCostSharingConfigs();
        setConfigs(data);
      } catch (error) {
        toast.error('Failed to load configs');
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, []);

  return (
    <div>
      <PageHeader title="Cost Sharing Configuration" subtitle="Define cost allocation rules" icon="💰" actions={<button className="btn-primary">+ Add Rule</button>} />
      <div className="card">
        {loading ? <p>Loading...</p> : (
          <div className="space-y-2">
            {configs.map((c, i) => (
              <div key={i} className="flex justify-between p-3 border-b border-border">
                <span>{c.department} - {c.faculty}</span>
                <span className="font-medium">{c.percentage}%</span>
              </div>
            ))}
            {configs.length === 0 && <p className="text-muted-foreground">No configurations yet.</p>}
          </div>
        )}
      </div>
    </div>
  );
};

export default CostSharingConfig;