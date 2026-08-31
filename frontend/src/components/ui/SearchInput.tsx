import React from 'react';
import { Search } from 'lucide-react';

interface SearchInputProps extends React.InputHTMLAttributes<HTMLInputElement> {}

export const SearchInput: React.FC<SearchInputProps> = ({
  className = '',
  placeholder = 'Search...',
  ...props
}) => {
  return (
    <div className="relative rounded-lg shadow-xs max-w-xs w-full">
      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
        <Search className="h-4 w-4" />
      </div>
      <input
        type="text"
        placeholder={placeholder}
        className={`block w-full py-2 pl-9 pr-3 border border-slate-200 dark:border-zinc-800 rounded-lg text-xs bg-white dark:bg-black text-slate-900 dark:text-white placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all ${className}`}
        {...props}
      />
    </div>
  );
};
export default SearchInput;
