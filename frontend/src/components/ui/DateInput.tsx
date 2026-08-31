import React from 'react';
import { Calendar } from 'lucide-react';
import { ValidationMessage } from './ValidationMessage';

interface DateInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
}

export const DateInput: React.FC<DateInputProps> = ({
  label,
  error,
  className = '',
  id,
  ...props
}) => {
  const inputId = id || `date-${label.replace(/\s+/g, '-').toLowerCase()}`;

  return (
    <div className="space-y-1">
      <label
        htmlFor={inputId}
        className="block text-xs font-bold text-slate-700 dark:text-slate-350 uppercase tracking-wider"
      >
        {label}
      </label>
      <div className="relative rounded-lg shadow-xs">
        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-450">
          <Calendar className="h-4 w-4" />
        </div>
        <input
          id={inputId}
          type="date"
          aria-invalid={!!error}
          aria-describedby={error ? `${inputId}-error` : undefined}
          className={`block w-full py-2.5 pl-10 pr-3 border rounded-lg text-sm bg-white dark:bg-black text-slate-900 dark:text-white placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:border-transparent transition-all ${
            error
              ? 'border-rose-500 focus:ring-rose-500'
              : 'border-slate-200 dark:border-zinc-800 focus:ring-indigo-500 focus:border-indigo-500'
          } ${className}`}
          {...props}
        />
      </div>
      {error && (
        <span id={`${inputId}-error`}>
          <ValidationMessage message={error} />
        </span>
      )}
    </div>
  );
};
export default DateInput;
