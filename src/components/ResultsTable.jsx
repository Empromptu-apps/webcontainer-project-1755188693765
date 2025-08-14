import React, { useState } from 'react';

const ResultsTable = ({ results, onReset, onProceedToVoiceSelection, darkMode }) => {
  const [editableResults, setEditableResults] = useState(results);
  const [sortField, setSortField] = useState(null);
  const [sortDirection, setSortDirection] = useState('asc');
  const [filterSpeaker, setFilterSpeaker] = useState('');
  const [filterType, setFilterType] = useState('');
  const [editingIndex, setEditingIndex] = useState(null);

  // Update editableResults when results prop changes
  React.useEffect(() => {
    // Ensure all results have a type field with a default value
    const resultsWithTypes = results.map(result => ({
      ...result,
      type: result.type || (result.speaker === 'Narrator' ? 'narration' : 'character dialogue')
    }));
    setEditableResults(resultsWithTypes);
  }, [results]);

  // Get all unique speakers and types from the current results
  const allSpeakers = [...new Set(editableResults.map(r => r.speaker))].sort();
  const allTypes = ['narration', 'character dialogue', 'character thought'];

  const handleSpeakerChange = (index, newSpeaker) => {
    const updatedResults = [...editableResults];
    updatedResults[index] = { ...updatedResults[index], speaker: newSpeaker };
    setEditableResults(updatedResults);
  };

  const handleTypeChange = (index, newType) => {
    const updatedResults = [...editableResults];
    updatedResults[index] = { ...updatedResults[index], type: newType };
    setEditableResults(updatedResults);
  };

  const handleTextChange = (index, newText) => {
    const updatedResults = [...editableResults];
    updatedResults[index] = { ...updatedResults[index], text: newText };
    setEditableResults(updatedResults);
  };

  const handleTextClick = (index) => {
    setEditingIndex(index);
  };

  const handleTextBlur = () => {
    setEditingIndex(null);
  };

  const handleTextKeyPress = (e, index) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      setEditingIndex(null);
    } else if (e.key === 'Escape') {
      setEditingIndex(null);
    }
  };

  const handleSort = (field) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  const filteredResults = editableResults.filter(result => 
    (!filterSpeaker || result.speaker === filterSpeaker) &&
    (!filterType || result.type === filterType)
  );

  const sortedResults = [...filteredResults].sort((a, b) => {
    if (!sortField) return 0;
    
    let aVal = a[sortField];
    let bVal = b[sortField];
    
    if (typeof aVal === 'string') {
      aVal = aVal.toLowerCase();
      bVal = bVal.toLowerCase();
    }
    
    if (sortDirection === 'asc') {
      return aVal < bVal ? -1 : aVal > bVal ? 1 : 0;
    } else {
      return aVal > bVal ? -1 : aVal < bVal ? 1 : 0;
    }
  });

  const downloadJSON = () => {
    // Ensure all entries have the required fields in the correct order
    const formattedResults = editableResults.map(entry => ({
      speaker: entry.speaker,
      type: entry.type || (entry.speaker === 'Narrator' ? 'narration' : 'character dialogue'),
      text: entry.text
    }));
    
    const dataStr = JSON.stringify(formattedResults, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'audiobook_dialogue.json';
    link.click();
    URL.revokeObjectURL(url);
  };

  const getSpeakerBadgeClass = (speaker) => {
    if (speaker === 'Narrator') return 'bg-secondary';
    if (speaker === 'Unknown') return 'bg-warning text-dark';
    return 'bg-primary';
  };

  const getTypeBadgeClass = (type) => {
    switch (type) {
      case 'narration': return 'bg-secondary';
      case 'character dialogue': return 'bg-success';
      case 'character thought': return 'bg-info';
      default: return 'bg-dark';
    }
  };

  const hasAudioTags = (text) => {
    return /\([^)]+\)/.test(text);
  };

  return (
    <div className="max-w-7xl mx-auto">
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg overflow-hidden">
        <div className="p-6 border-b border-gray-200 dark:border-gray-700">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                Step 3: Extracted Dialogue
              </h2>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                {editableResults.length} entries found â¢ Click speaker names, types, and text to edit
              </p>
            </div>
            
            <div className="flex flex-col sm:flex-row gap-3">
              <select
                value={filterSpeaker}
                onChange={(e) => setFilterSpeaker(e.target.value)}
                className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500"
                aria-label="Filter by speaker"
              >
                <option value="">All Speakers</option>
                {allSpeakers.map(speaker => (
                  <option key={speaker} value={speaker}>{speaker}</option>
                ))}
              </select>

              <select
                value={filterType}
                onChange={(e) => setFilterType(e.target.value)}
                className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500"
                aria-label="Filter by type"
              >
                <option value="">All Types</option>
                {allTypes.map(type => (
                  <option key={type} value={type}>{type}</option>
                ))}
              </select>
              
              <button
                onClick={downloadJSON}
                className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 dark:focus:ring-offset-gray-800 transition-colors"
                aria-label="Download as JSON"
              >
                Download JSON
              </button>

              <button
                onClick={onProceedToVoiceSelection}
                className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 dark:focus:ring-offset-gray-800 transition-colors"
                aria-label="Proceed to voice selection"
              >
                Select Voices â
              </button>
              
              <button
                onClick={onReset}
                className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2 dark:focus:ring-offset-gray-800 transition-colors"
                aria-label="Start over"
              >
                Start Over
              </button>
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="table table-striped table-hover w-100">
            <thead className="table-dark">
              <tr>
                <th 
                  scope="col"
                  className="cursor-pointer user-select-none"
                  onClick={() => handleSort('speaker')}
                  aria-sort={sortField === 'speaker' ? sortDirection : 'none'}
                  style={{ width: '180px' }}
                >
                  Speaker
                  {sortField === 'speaker' && (
                    <span className="ms-1">
                      {sortDirection === 'asc' ? 'â' : 'â'}
                    </span>
                  )}
                </th>
                <th 
                  scope="col"
                  className="cursor-pointer user-select-none"
                  onClick={() => handleSort('type')}
                  aria-sort={sortField === 'type' ? sortDirection : 'none'}
                  style={{ width: '160px' }}
                >
                  Type
                  {sortField === 'type' && (
                    <span className="ms-1">
                      {sortDirection === 'asc' ? 'â' : 'â'}
                    </span>
                  )}
                </th>
                <th 
                  scope="col"
                  className="cursor-pointer user-select-none"
                  onClick={() => handleSort('text')}
                  aria-sort={sortField === 'text' ? sortDirection : 'none'}
                >
                  Text
                  {sortField === 'text' && (
                    <span className="ms-1">
                      {sortDirection === 'asc' ? 'â' : 'â'}
                    </span>
                  )}
                </th>
              </tr>
            </thead>
            <tbody>
              {sortedResults.map((entry, index) => {
                // Find the original index in editableResults for proper updating
                const originalIndex = editableResults.findIndex((item, idx) => 
                  idx === editableResults.indexOf(entry)
                );
                
                const isEditingText = editingIndex === originalIndex;
                
                return (
                  <tr key={originalIndex}>
                    <td>
                      <select
                        value={entry.speaker}
                        onChange={(e) => handleSpeakerChange(originalIndex, e.target.value)}
                        className={`form-select form-select-sm fw-bold text-white border-0 ${getSpeakerBadgeClass(entry.speaker)}`}
                        style={{ 
                          minWidth: '120px',
                          fontSize: '0.875rem'
                        }}
                        aria-label={`Change speaker for entry ${originalIndex + 1}`}
                      >
                        {allSpeakers.map(speaker => (
                          <option 
                            key={speaker} 
                            value={speaker}
                            className="text-dark bg-white"
                          >
                            {speaker}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td>
                      <select
                        value={entry.type || (entry.speaker === 'Narrator' ? 'narration' : 'character dialogue')}
                        onChange={(e) => handleTypeChange(originalIndex, e.target.value)}
                        className={`form-select form-select-sm fw-bold text-white border-0 ${getTypeBadgeClass(entry.type)}`}
                        style={{ 
                          minWidth: '140px',
                          fontSize: '0.875rem'
                        }}
                        aria-label={`Change type for entry ${originalIndex + 1}`}
                      >
                        {allTypes.map(type => (
                          <option 
                            key={type} 
                            value={type}
                            className="text-dark bg-white"
                          >
                            {type}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="position-relative">
                      {isEditingText ? (
                        <textarea
                          value={entry.text}
                          onChange={(e) => handleTextChange(originalIndex, e.target.value)}
                          onBlur={handleTextBlur}
                          onKeyDown={(e) => handleTextKeyPress(e, originalIndex)}
                          className="form-control form-control-sm"
                          style={{ 
                            minHeight: '60px',
                            resize: 'vertical',
                            fontSize: '0.875rem'
                          }}
                          autoFocus
                          aria-label={`Edit text for entry ${originalIndex + 1}`}
                        />
                      ) : (
                        <div
                          onClick={() => handleTextClick(originalIndex)}
                          className={`text-break cursor-pointer p-2 rounded ${
                            hasAudioTags(entry.text) 
                              ? 'bg-light border-start border-info border-3' 
                              : ''
                          }`}
                          style={{ 
                            minHeight: '40px',
                            fontSize: '0.875rem',
                            lineHeight: '1.4'
                          }}
                          title="Click to edit text and Fish Audio tags"
                        >
                          {entry.text}
                          {hasAudioTags(entry.text) && (
                            <small className="text-info d-block mt-1">
                              ðµ Contains audio tags
                            </small>
                          )}
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {sortedResults.length === 0 && (
          <div className="p-8 text-center text-gray-500 dark:text-gray-400">
            No results match the current filter.
          </div>
        )}

        {/* Fish Audio Tags Help */}
        <div className="p-6 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Summary Statistics */}
            <div>
              <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                Summary:
              </h4>
              <div className="grid grid-cols-2 gap-4">
                {/* Character Summary */}
                <div>
                  <h5 className="text-xs font-medium text-gray-600 dark:text-gray-400 mb-2">Characters:</h5>
                  <div className="flex flex-wrap gap-1">
                    {allSpeakers.map(speaker => {
                      const count = editableResults.filter(r => r.speaker === speaker).length;
                      return (
                        <span
                          key={speaker}
                          className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getSpeakerBadgeClass(speaker)} text-white`}
                        >
                          {speaker} ({count})
                        </span>
                      );
                    })}
                  </div>
                </div>

                {/* Type Summary */}
                <div>
                  <h5 className="text-xs font-medium text-gray-600 dark:text-gray-400 mb-2">Content Types:</h5>
                  <div className="flex flex-wrap gap-1">
                    {allTypes.map(type => {
                      const count = editableResults.filter(r => r.type === type).length;
                      return (
                        <span
                          key={type}
                          className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getTypeBadgeClass(type)} text-white`}
                        >
                          {type} ({count})
                        </span>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>

            {/* Fish Audio Tags Quick Reference */}
            <div>
              <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                Fish Audio Tags Quick Reference:
              </h4>
              <div className="text-xs text-gray-600 dark:text-gray-400 space-y-1">
                <div><strong>Emotions:</strong> (excited), (angry), (sad), (surprised), (nervous), (confident)</div>
                <div><strong>Tones:</strong> (whispering), (shouting), (soft tone), (in a hurry tone)</div>
                <div><strong>Sounds:</strong> (laughing), (sighing), (sobbing), (break), (long-break)</div>
                <div><strong>Natural:</strong> um, uh, (breath), (cough)</div>
                <div className="text-info"><strong>Example:</strong> (excited)We did it! (laughing)I can't believe it worked!</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ResultsTable;
