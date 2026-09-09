import React from 'react';
import { AlertCircle, CheckCircle2 } from 'lucide-react';

interface ValidationMessageProps {
  message?: string;
  error?: boolean;
}

export const ValidationMessage: React.FC<ValidationMessageProps> = ({ message, error = true }) => {
  if (!message) return null;

  return (
    <div
      className={`flex items-center space-x-1.5 text-xs font-semibold mt-1.5 animate-fade-in ${
        error ? 'text-rose-600 dark:text-rose-400' : 'text-emerald-600 dark:text-emerald-400'
      }`}
    >
      {error ? <AlertCircle className="h-3.5 w-3.5 shrink-0" /> : <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />}
      <span>{message}</span>
    </div>
  );
};
export default ValidationMessage;
