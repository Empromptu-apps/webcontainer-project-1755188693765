import React, { useState } from 'react';

const DebugPanel = ({ apiCalls, rawApiData, processingStats, onClose, darkMode }) => {
  const [activeTab, setActiveTab] = useState('processing-stats');

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl max-w-6xl w-full max-h-[90vh] overflow-hidden">
        <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
            Debug Information
          </h3>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
            aria-label="Close debug panel"
          >
            â
          </button>
        </div>

        <div className="flex border-b border-gray-200 dark:border-gray-700">
          {processingStats && (
            <button
              onClick={() => setActiveTab('processing-stats')}
              className={`px-6 py-3 font-medium text-sm border-b-2 transition-colors ${
                activeTab === 'processing-stats'
                  ? 'border-primary-500 text-primary-600 dark:text-primary-400'
                  : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
              }`}
            >
              Processing Stats
            </button>
          )}
          <button
            onClick={() => setActiveTab('api-calls')}
            className={`px-6 py-3 font-medium text-sm border-b-2 transition-colors ${
              activeTab === 'api-calls'
                ? 'border-primary-500 text-primary-600 dark:text-primary-400'
                : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
            }`}
          >
            API Calls ({apiCalls.length})
          </button>
          <button
            onClick={() => setActiveTab('raw-data')}
            className={`px-6 py-3 font-medium text-sm border-b-2 transition-colors ${
              activeTab === 'raw-data'
                ? 'border-primary-500 text-primary-600 dark:text-primary-400'
                : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
            }`}
          >
            Raw Data
          </button>
        </div>

        <div className="p-6 overflow-y-auto max-h-[60vh]">
          {activeTab === 'processing-stats' && processingStats && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg">
                  <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">
                    {processingStats.totalWords}
                  </div>
                  <div className="text-sm text-blue-800 dark:text-blue-300">Total Words</div>
                </div>
                <div className="bg-green-50 dark:bg-green-900/20 p-4 rounded-lg">
                  <div className="text-2xl font-bold text-green-600 dark:text-green-400">
                    {processingStats.processedChunks}
                  </div>
                  <div className="text-sm text-green-800 dark:text-green-300">Successful Chunks</div>
                </div>
                <div className="bg-red-50 dark:bg-red-900/20 p-4 rounded-lg">
                  <div className="text-2xl font-bold text-red-600 dark:text-red-400">
                    {processingStats.failedChunks}
                  </div>
                  <div className="text-sm text-red-800 dark:text-red-300">Failed Chunks</div>
                </div>
                <div className="bg-purple-50 dark:bg-purple-900/20 p-4 rounded-lg">
                  <div className="text-2xl font-bold text-purple-600 dark:text-purple-400">
                    {processingStats.totalEntries}
                  </div>
                  <div className="text-sm text-purple-800 dark:text-purple-300">Total Entries</div>
                </div>
              </div>

              <div>
                <h4 className="text-lg font-medium text-gray-900 dark:text-white mb-4">
                  Chunk Processing Details
                </h4>
                <div className="space-y-3">
                  {processingStats.chunkDetails.map((chunk, index) => (
                    <div 
                      key={index} 
                      className={`p-4 rounded-lg border ${
                        chunk.success 
                          ? 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800' 
                          : 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-medium">
                          Chunk {chunk.index} ({chunk.words} words)
                        </span>
                        <span className={`px-2 py-1 rounded text-xs font-medium ${
                          chunk.success 
                            ? 'bg-green-100 text-green-800 dark:bg-green-800 dark:text-green-100'
                            : 'bg-red-100 text-red-800 dark:bg-red-800 dark:text-red-100'
                        }`}>
                          {chunk.success ? `${chunk.entries} entries` : 'Failed'}
                        </span>
                      </div>
                      <div className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                        <strong>Content Preview:</strong> {chunk.preview}
                      </div>
                      {chunk.error && (
                        <div className="text-sm text-red-600 dark:text-red-400 mb-2">
                          <strong>Error:</strong> {chunk.error}
                        </div>
                      )}
                      {chunk.rawResponse && (
                        <details className="mt-2">
                          <summary className="cursor-pointer text-sm font-medium text-gray-700 dark:text-gray-300">
                            Raw API Response ({chunk.rawResponse.length} chars)
                          </summary>
                          <pre className="mt-2 p-3 bg-gray-100 dark:bg-gray-800 rounded text-xs overflow-x-auto max-h-40">
                            {chunk.rawResponse}
                          </pre>
                        </details>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'api-calls' && (
            <div className="space-y-4">
              {apiCalls.map((call) => (
                <div key={call.id} className="border border-gray-200 dark:border-gray-700 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-mono text-sm bg-gray-100 dark:bg-gray-700 px-2 py-1 rounded">
                      {call.method} {call.endpoint}
                    </span>
                    <span className="text-xs text-gray-500 dark:text-gray-400">
                      {new Date(call.timestamp).toLocaleTimeString()}
                    </span>
                  </div>
                  
                  <details className="mt-2">
                    <summary className="cursor-pointer text-sm font-medium text-gray-700 dark:text-gray-300">
                      Request Payload
                    </summary>
                    <pre className="mt-2 p-3 bg-gray-50 dark:bg-gray-900 rounded text-xs overflow-x-auto">
                      {JSON.stringify(call.payload, null, 2)}
                    </pre>
                  </details>
                  
                  <details className="mt-2">
                    <summary className="cursor-pointer text-sm font-medium text-gray-700 dark:text-gray-300">
                      Response
                    </summary>
                    <pre className="mt-2 p-3 bg-gray-50 dark:bg-gray-900 rounded text-xs overflow-x-auto">
                      {JSON.stringify(call.response, null, 2)}
                    </pre>
                  </details>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'raw-data' && (
            <div>
              {rawApiData ? (
                <pre className="p-4 bg-gray-50 dark:bg-gray-900 rounded-lg text-xs overflow-x-auto">
                  {JSON.stringify(rawApiData, null, 2)}
                </pre>
              ) : (
                <p className="text-gray-500 dark:text-gray-400">No raw data available</p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default DebugPanel;
