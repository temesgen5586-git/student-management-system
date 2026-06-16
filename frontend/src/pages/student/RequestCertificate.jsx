/**
 * RequestCertificate - Student can request a certificate.
 * - Select course for certificate
 * - Choose certificate type
 * - Enter purpose/notes
 * - Submit request
 * - View request status
 * - Track processing progress
 */
import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import PageHeader from '../../components/common/PageHeader';
import CertificateRequestForm from '../../components/forms/CertificateRequestForm';
import { requestCertificate } from '../../services/certificateService';
import { getStudentEnrollments } from '../../services/studentService';
import toast from 'react-hot-toast';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const RequestCertificate = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [courses, setCourses] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [requestData, setRequestData] = useState(null);

  useEffect(() => {
    const fetchCourses = async () => {
      try {
        const data = await getStudentEnrollments(user.id);
        setCourses(data.filter(c => c.status === 'completed' || c.status === 'active'));
      } catch (error) {
        toast.error('Failed to load courses');
      } finally {
        setLoading(false);
      }
    };
    fetchCourses();
  }, [user]);

  const handleSubmit = async (data) => {
    setIsSubmitting(true);
    try {
      const result = await requestCertificate({
        ...data,
        studentId: user.id,
      });
      setRequestData(result);
      setSuccess(true);
      toast.success('Certificate request submitted successfully');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to submit request');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReset = () => {
    setSuccess(false);
    setRequestData(null);
  };

  if (loading) {
    return <LoadingSpinner size="lg" className="min-h-[400px]" />;
  }

  return (
    <div>
      <PageHeader
        title="Request Certificate"
        subtitle="Request a certificate for a completed course"
        icon="📜"
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div>
          {success ? (
            <div className="card">
              <div className="text-center py-6">
                <div className="text-6xl mb-4">✅</div>
                <h3 className="text-xl font-bold text-green-600">Request Submitted!</h3>
                <p className="text-muted-foreground mt-2">Your certificate request has been submitted successfully.</p>
                {requestData && (
                  <div className="mt-4 text-left bg-secondary/20 rounded-xl p-4 space-y-1">
                    <p><span className="text-muted-foreground">Request ID:</span> #{requestData.id}</p>
                    <p><span className="text-muted-foreground">Status:</span> <span className="badge badge-warning">Pending</span></p>
                    <p><span className="text-muted-foreground">Course:</span> {requestData.course}</p>
                    <p><span className="text-muted-foreground">Submitted:</span> {new Date(requestData.createdAt).toLocaleString()}</p>
                  </div>
                )}
                <div className="mt-4 flex gap-3 justify-center">
                  <button className="btn-primary" onClick={handleReset}>
                    Request Another
                  </button>
                  <button className="btn-secondary" onClick={() => window.location.href = '/student/certificates'}>
                    View My Certificates
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="card">
              <h3 className="text-lg font-semibold mb-4">Request Form</h3>
              {courses.length === 0 ? (
                <div className="text-center py-6">
                  <span className="text-4xl block mb-3">📚</span>
                  <p className="text-muted-foreground">You don't have any completed courses to request a certificate for.</p>
                </div>
              ) : (
                <CertificateRequestForm
                  courses={courses}
                  onSubmit={handleSubmit}
                  onCancel={() => window.history.back()}
                  isLoading={isSubmitting}
                />
              )}
            </div>
          )}
        </div>

        {/* Information Sidebar */}
        <div>
          <div className="card">
            <h3 className="text-lg font-semibold mb-4">Certificate Information</h3>
            <div className="space-y-3 text-sm">
              <div className="p-3 rounded-xl bg-secondary/30">
                <p className="font-medium">Processing Time</p>
                <p className="text-muted-foreground">Certificate requests are typically processed within 3-5 business days.</p>
              </div>
              <div className="p-3 rounded-xl bg-secondary/30">
                <p className="font-medium">Requirements</p>
                <ul className="list-disc list-inside text-muted-foreground space-y-1">
                  <li>Course must be completed</li>
                  <li>No outstanding fees</li>
                  <li>Minimum grade: C</li>
                </ul>
              </div>
              <div className="p-3 rounded-xl bg-secondary/30">
                <p className="font-medium">Certificate Types</p>
                <ul className="list-disc list-inside text-muted-foreground space-y-1">
                  <li>Course Completion Certificate</li>
                  <li>Academic Achievement Certificate</li>
                  <li>Participation Certificate</li>
                </ul>
              </div>
              <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20">
                <p className="font-medium text-amber-600 dark:text-amber-400">Need Help?</p>
                <p className="text-muted-foreground">Contact the Registrar's Office at registrar@example.com</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RequestCertificate;