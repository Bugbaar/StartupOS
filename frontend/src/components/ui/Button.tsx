import React from 'react';
import { Loader } from 'lucide-react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  isLoading?: boolean;
  variant?: 'primary' | 'secondary' | 'danger';
  children: React.ReactNode;
}

export const Button: React.FC<ButtonProps> = ({
  isLoading = false,
  variant = 'primary',
  children,
  className = '',
  disabled,
  ...props
}) => {
  const baseStyle =
    'flex justify-center items-center px-4 py-2.5 rounded-lg text-sm font-semibold shadow-xs transition-all focus:outline-hidden focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap shrink-0';

  const variantStyles = {
    primary:
      'bg-indigo-600 focus:ring-indigo-500 text-white dark:bg-indigo-500',
    secondary:
      'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 focus:ring-slate-500 dark:bg-black dark:border-zinc-800 dark:text-slate-250 dark:hover:bg-zinc-900',
    danger:
      'bg-rose-600 hover:bg-rose-750 focus:ring-rose-500 text-white dark:bg-rose-500 dark:hover:bg-rose-600',
  };

  return (
    <button
      disabled={disabled || isLoading}
      className={`${baseStyle} ${variantStyles[variant]} ${className}`}
      {...props}
    >
      {isLoading ? (
        <>
          <Loader className="animate-spin h-4 w-4 mr-2" />
          <span>Processing...</span>
        </>
      ) : (
        children
      )}
    </button>
  );
};
export default Button;
