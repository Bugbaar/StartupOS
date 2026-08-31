import React from 'react';

interface ValidationMessageProps {
  message?: string;
  error?: boolean;
}

export const ValidationMessage: React.FC<ValidationMessageProps> = ({ message, error = true }) => {
  if (!message) return null;

  return (
    <p
      className={`mt-1.5 text-xs font-semibold flex items-center ${
        error ? 'text-rose-600 dark:text-rose-455' : 'text-emerald-600 dark:text-emerald-450'
      }`}
      role="alert"
    >
      <span>✗</span>
      <span className="ml-1">{message}</span>
    </p>
  );
};
export default ValidationMessage;
