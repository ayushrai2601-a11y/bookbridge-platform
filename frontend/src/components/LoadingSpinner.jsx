import React from 'react';
import { Loader2 } from 'lucide-react';

export default function LoadingSpinner({ label = 'Loading...', fullScreen = false }) {
  return (
    <div
      className={`flex flex-col items-center justify-center gap-3 ${
        fullScreen ? 'min-h-[60vh]' : 'py-16'
      }`}
    >
      <Loader2 className="h-8 w-8 animate-spin text-navy-800" />
      <p className="text-sm font-medium text-navy-500">{label}</p>
    </div>
  );
}
