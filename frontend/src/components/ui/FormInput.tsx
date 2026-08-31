import React from 'react';
import { ValidationMessage } from './ValidationMessage';

interface FormInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
  icon?: React.ReactNode;
}

export const FormInput: React.FC<FormInputProps> = ({
  label,
  error,
  icon,
  className = '',
  id,
  ...props
}) => {
  const inputId = id || `input-${label.replace(/\s+/g, '-').toLowerCase()}`;

  return (
    <div className="space-y-1">
      <label
        htmlFor={inputId}
        className="block text-xs font-bold text-slate-700 dark:text-white uppercase tracking-wider"
      >
        {label}
      </label>
      <div className="relative rounded-lg shadow-xs">
        {icon && (
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
            {icon}
          </div>
        )}
        <input
          id={inputId}
          aria-invalid={!!error}
          aria-describedby={error ? `${inputId}-error` : undefined}
          className={`block w-full py-2.5 px-3 border rounded-lg text-sm bg-white dark:bg-black text-slate-900 dark:text-white placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:border-transparent transition-all ${
            icon ? 'pl-10' : ''
          } ${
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
export default FormInput;
