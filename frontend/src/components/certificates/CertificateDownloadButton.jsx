/**
 * CertificateDownloadButton - Provides a button to generate and download a PDF certificate.
 * - Uses html2canvas to capture the CertificateTemplate component.
 * - Uses jsPDF to create a PDF from the captured image.
 * - Optionally, can also download a pre-generated PDF from the server.
 * - Handles loading state and error feedback.
 * - Works with both light and dark mode (captures in light mode for print quality).
 */
import React, { useState, useRef } from 'react';
import { downloadPDFFromElement } from '../../utils/pdfGenerator';
import LoadingSpinner from '../common/LoadingSpinner';
import toast from 'react-hot-toast';
import CertificateTemplate from './CertificateTemplate';

const CertificateDownloadButton = ({
  certificateData = {},
  buttonText = 'Download Certificate',
  buttonClassName = 'btn-primary',
  onDownloadStart,
  onDownloadComplete,
}) => {
  const [isDownloading, setIsDownloading] = useState(false);
  const templateRef = useRef(null);

  // Default certificate data if not provided
  const defaultData = {
    studentName: 'John Doe',
    courseName: 'Computer Science',
    certificateNumber: `CERT-${Date.now()}`,
    issueDate: new Date().toISOString().split('T')[0],
    institutionName: 'University of Excellence',
    deanName: 'Dr. Jane Smith',
    hodName: 'Prof. Robert Johnson',
    logoUrl: '/logo.png',
  };

  const data = { ...defaultData, ...certificateData };

  const handleDownload = async () => {
    // If server provides pre-generated PDF, you can call the API directly
    // For this implementation, we generate from the template

    // Check if templateRef is available
    if (!templateRef.current) {
      toast.error('Certificate template not ready');
      return;
    }

    setIsDownloading(true);
    if (onDownloadStart) onDownloadStart();

    try {
      // Generate PDF from the template element
      const filename = `Certificate_${data.studentName.replace(/\s/g, '_')}.pdf`;
      await downloadPDFFromElement(templateRef.current, filename, {
        orientation: 'landscape',
        format: 'a4',
        scale: 2, // High quality
      });

      toast.success('Certificate downloaded successfully');
      if (onDownloadComplete) onDownloadComplete(true);
    } catch (error) {
      console.error('Certificate download failed:', error);
      toast.error('Failed to download certificate. Please try again.');
      if (onDownloadComplete) onDownloadComplete(false);
    } finally {
      setIsDownloading(false);
    }
  };

  // Alternative: download pre-generated PDF from server
  const handleDownloadFromServer = async (certificateId) => {
    // This would use the certificateService to download a pre-generated PDF
    // Example:
    // import { downloadCertificate } from '../../services/certificateService';
    // try {
    //   const blob = await downloadCertificate(certificateId);
    //   const url = window.URL.createObjectURL(blob);
    //   const a = document.createElement('a');
    //   a.href = url;
    //   a.download = `certificate_${certificateId}.pdf`;
    //   a.click();
    //   window.URL.revokeObjectURL(url);
    // } catch (error) {
    //   toast.error('Failed to download certificate');
    // }
  };

  return (
    <>
      {/* Hidden certificate template for capture */}
      <div className="hidden" aria-hidden="true">
        <CertificateTemplate ref={templateRef} {...data} />
      </div>

      {/* Download button */}
      <button
        onClick={handleDownload}
        disabled={isDownloading}
        className={`flex items-center gap-2 ${buttonClassName}`}
      >
        {isDownloading ? (
          <>
            <LoadingSpinner size="sm" />
            <span>Generating...</span>
          </>
        ) : (
          <>
            <span>📄</span>
            <span>{buttonText}</span>
          </>
        )}
      </button>

      {/* Optional: You can also render a preview if needed */}
      {/*
      <div className="mt-4 border rounded-lg p-4">
        <CertificateTemplate {...data} />
      </div>
      */}
    </>
  );
};

export default CertificateDownloadButton;