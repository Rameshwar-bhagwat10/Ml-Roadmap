import React from 'react';

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen flex items-center justify-center p-4" style={{ background: 'linear-gradient(135deg, #f8f9fc 0%, #eef2ff 50%, #f0f9ff 100%)' }}>
      <div className="w-full max-w-md">
        {children}
      </div>
    </div>
  );
}
