/**
 * LeaveRequestTeacher - Teacher can submit leave requests.
 * - Fill leave type, dates, reason
 * - Submit request
 * - View leave history and status
 * - Cancel pending request
 * - Check leave balance
 */
import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import PageHeader from '../../components/common/PageHeader';
import LeaveRequestForm from '../../components/forms/LeaveRequestForm';
import { createLeave, getLeaves, deleteLeave } from '../../services/leaveService';
import toast from 'react-hot-toast';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const LeaveRequestTeacher = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [leaves, setLeaves] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    const fetchLeaves = async () => {
      try {
        const data = await getLeaves({ staffId: user.id });
        setLeaves(data);
      } catch (error) {
        toast.error('Failed to load leave history');
      } finally {
        setLoading(false);
      }
    };
    fetchLeaves();
  }, [user]);

  const handleSubmit = async (data) => {
    setIsSubmitting(true);
    try {
      await createLeave({ ...data, staffId: user.id });
      toast.success('Leave request submitted successfully');
      setSuccess(true);
      // Refresh list
      const updated = await getLeaves({ staffId: user.id });
      setLeaves(updated);
      setSuccess(false);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to submit request');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCancel = async (leaveId) => {
    if (!confirm('Are you sure you want to cancel this request?')) return;
    try {
      await deleteLeave(leaveId);
      toast.success('Request cancelled');
      const updated = await getLeaves({ staffId: user.id });
      setLeaves(updated);
    } catch (error) {
      toast.error('Failed to cancel request');
    }
  };

  if (loading) {
    return <LoadingSpinner size="lg" className="min-h-[400px]" />;
  }

  return (
    <div>
      <PageHeader
        title="Leave Request"
        subtitle="Submit and manage your leave requests"
        icon="🏖️"
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Form */}
        <div className="card">
          <h3 className="text-lg font-semibold mb-4">New Leave Request</h3>
          <LeaveRequestForm
            onSubmit={handleSubmit}
            onCancel={() => window.history.back()}
            isLoading={isSubmitting}
          />
        </div>

        {/* History */}
        <div>
          <div className="card">
            <h3 className="text-lg font-semibold mb-4">Leave History</h3>
            {leaves.length === 0 ? (
              <p className="text-muted-foreground text-sm">No leave requests found</p>
            ) : (
              <div className="space-y-3 max-h-96 overflow-y-auto">
                {leaves.map((leave, index) => (
                  <div key={index} className="p-3 rounded-xl bg-secondary/30">
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="font-medium capitalize">{leave.type}</p>
                        <p className="text-xs text-muted-foreground">
                          {new Date(leave.from).toLocaleDateString()} → {new Date(leave.to).toLocaleDateString()}
                        </p>
                        {leave.reason && <p className="text-xs mt-1">{leave.reason}</p>}
                      </div>
                      <div className="text-right">
                        <span className={`badge ${leave.status === 'approved' ? 'badge-success' : leave.status === 'rejected' ? 'badge-danger' : 'badge-warning'}`}>
                          {leave.status || 'Pending'}
                        </span>
                        {leave.status === 'pending' && (
                          <button
                            className="block text-xs text-destructive hover:underline mt-1"
                            onClick={() => handleCancel(leave.id)}
                          >
                            Cancel
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default LeaveRequestTeacher;