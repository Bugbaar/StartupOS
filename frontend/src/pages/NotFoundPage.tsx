import React from 'react';
import { Link } from 'react-router-dom';

export const NotFoundPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-center items-center px-4">
      <h1 className="text-6xl font-extrabold text-slate-900">404</h1>
      <p className="mt-2 text-lg font-medium text-slate-600">Page not found</p>
      <Link to="/app/dashboard" className="mt-4 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition">
        Go to Dashboard
      </Link>
    </div>
  );
};
