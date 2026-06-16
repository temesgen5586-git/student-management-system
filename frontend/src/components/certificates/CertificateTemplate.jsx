/**
 * CertificateTemplate - Renders a printable certificate view.
 * Used for generating PDF certificates via html2canvas/jsPDF.
 * Supports dynamic content: student name, course, date, certificate number, signatures.
 * Styled with a professional academic design.
 */
import React, { forwardRef } from 'react';

const CertificateTemplate = forwardRef((props, ref) => {
  const {
    studentName = 'John Doe',
    courseName = 'Computer Science',
    certificateNumber = 'CS-2025-001',
    issueDate = new Date().toISOString().split('T')[0],
    institutionName = 'University of Excellence',
    deanName = 'Dr. Jane Smith',
    hodName = 'Prof. Robert Johnson',
    // Optional: custom logo or seal
    logoUrl = '/logo.png',
  } = props;

  const formattedDate = new Date(issueDate).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  return (
    <div
      ref={ref}
      className="certificate-wrapper bg-white text-gray-900 p-8 font-serif"
      style={{
        width: '100%',
        maxWidth: '900px',
        margin: '0 auto',
        border: '8px double #1a3a5c',
        borderRadius: '16px',
        boxShadow: '0 20px 60px rgba(0,0,0,0.15)',
        position: 'relative',
        background: 'linear-gradient(135deg, #faf9f6 0%, #f0ede8 100%)',
      }}
    >
      {/* Decorative border */}
      <div className="absolute inset-4 border-2 border-[#1a3a5c] rounded-lg pointer-events-none"></div>
      <div className="absolute inset-8 border border-[#1a3a5c]/30 rounded-lg pointer-events-none"></div>

      <div className="relative z-10 text-center p-6">
        {/* Institution Logo/Name */}
        <div className="flex items-center justify-center gap-4 mb-6">
          {logoUrl && (
            <img
              src={logoUrl}
              alt="Institution Logo"
              className="h-16 w-auto object-contain"
              onError={(e) => (e.target.style.display = 'none')}
            />
          )}
          <div>
            <h1 className="text-3xl font-bold tracking-wider text-[#1a3a5c] uppercase">
              {institutionName}
            </h1>
            <p className="text-sm text-gray-600 tracking-widest">EST. 1950</p>
          </div>
        </div>

        {/* Decorative line */}
        <div className="w-32 h-1 bg-[#c9a84c] mx-auto mb-4"></div>

        {/* Certificate Title */}
        <h2 className="text-5xl font-bold text-[#1a3a5c] uppercase tracking-widest mb-2">
          Certificate
        </h2>
        <p className="text-xl text-[#c9a84c] font-medium tracking-widest">OF ACHIEVEMENT</p>

        <div className="w-48 h-px bg-gray-300 mx-auto my-6"></div>

        {/* Body */}
        <p className="text-lg text-gray-700 mb-2">This is to certify that</p>
        <p className="text-3xl font-bold text-[#1a3a5c] my-3 border-b-2 border-[#c9a84c] inline-block px-8">
          {studentName}
        </p>
        <p className="text-lg text-gray-700 mt-3 mb-2">
          has successfully completed the course
        </p>
        <p className="text-2xl font-semibold text-[#1a3a5c] my-2">
          {courseName}
        </p>
        <p className="text-lg text-gray-700 mt-4">
          with a grade of <span className="font-bold text-[#1a3a5c]">A</span> and
          demonstrated outstanding performance.
        </p>

        <div className="w-48 h-px bg-gray-300 mx-auto my-6"></div>

        {/* Date and Certificate Number */}
        <div className="flex justify-between text-sm text-gray-600 px-4">
          <div>
            <span className="font-semibold">Date:</span> {formattedDate}
          </div>
          <div>
            <span className="font-semibold">Certificate No:</span> {certificateNumber}
          </div>
        </div>

        {/* Signatures */}
        <div className="flex justify-around mt-8 pt-4 border-t border-gray-300">
          <div className="text-center">
            <div className="w-40 h-12 border-b-2 border-[#1a3a5c] mx-auto mb-1"></div>
            <p className="text-sm font-semibold text-[#1a3a5c]">{deanName}</p>
            <p className="text-xs text-gray-500">Dean, {institutionName}</p>
          </div>
          <div className="text-center">
            <div className="w-40 h-12 border-b-2 border-[#1a3a5c] mx-auto mb-1"></div>
            <p className="text-sm font-semibold text-[#1a3a5c]">{hodName}</p>
            <p className="text-xs text-gray-500">Head of Department</p>
          </div>
        </div>

        {/* Seal / Watermark */}
        <div className="absolute bottom-12 right-12 opacity-10 text-6xl text-[#1a3a5c] pointer-events-none select-none">
          ⚜️
        </div>
      </div>

      {/* CSS for print/PDF export */}
      <style jsx>{`
        @media print {
          .certificate-wrapper {
            box-shadow: none !important;
            border: 4px double #1a3a5c !important;
          }
        }
      `}</style>
    </div>
  );
});

CertificateTemplate.displayName = 'CertificateTemplate';

export default CertificateTemplate;