import React from 'react';

const ProcessingScreen = ({ progress, onCancel, darkMode }) => {
  return (
    <div className="max-w-2xl mx-auto">
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-8 text-center">
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-8">
          Step 2: Processing Your Story
        </h2>
        
        {/* Spinner */}
        <div className="flex justify-center mb-6">
          <div className="spinner"></div>
        </div>
        
        {/* Progress Message */}
        <div className="space-y-4">
          <p className="text-lg text-gray-700 dark:text-gray-300" aria-live="polite">
            {progress}
          </p>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            This may take a few minutes for longer stories...
          </p>
        </div>
        
        {/* Cancel Button */}
        <div className="mt-8">
          <button
            onClick={onCancel}
            className="px-6 py-2 bg-red-600 text-white font-medium rounded-lg hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 dark:focus:ring-offset-gray-800 transition-colors"
            aria-label="Cancel processing"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProcessingScreen;
