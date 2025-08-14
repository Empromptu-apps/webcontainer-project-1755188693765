import React, { useState, useEffect } from 'react';

const VoiceSelection = ({ results, originalText, onBack, onReset, darkMode }) => {
  const [voiceAssignments, setVoiceAssignments] = useState({});
  const [notes, setNotes] = useState({});

  // Get unique characters from results
  const characters = [...new Set(results.map(r => r.speaker))].sort();

  useEffect(() => {
    // Initialize voice assignments object
    const initialAssignments = {};
    const initialNotes = {};
    characters.forEach(character => {
      initialAssignments[character] = '';
      initialNotes[character] = '';
    });
    setVoiceAssignments(initialAssignments);
    setNotes(initialNotes);
  }, [results]);

  const handleVoiceIdChange = (character, voiceId) => {
    setVoiceAssignments(prev => ({
      ...prev,
      [character]: voiceId
    }));
  };

  const handleNotesChange = (character, note) => {
    setNotes(prev => ({
      ...prev,
      [character]: note
    }));
  };

  const getCharacterStats = (character) => {
    const characterEntries = results.filter(r => r.speaker === character);
    const totalLines = characterEntries.length;
    const dialogueLines = characterEntries.filter(r => r.type === 'character dialogue').length;
    const thoughtLines = characterEntries.filter(r => r.type === 'character thought').length;
    const narrationLines = characterEntries.filter(r => r.type === 'narration').length;
    
    return { totalLines, dialogueLines, thoughtLines, narrationLines };
  };

  const downloadVoiceAssignments = () => {
    const assignments = {
      voiceAssignments: voiceAssignments,
      characterNotes: notes,
      characterStats: {},
      metadata: {
        totalCharacters: characters.length,
        storyLength: results.length,
        createdAt: new Date().toISOString(),
        assignedVoices: Object.values(voiceAssignments).filter(id => id.trim()).length
      }
    };

    // Add character statistics
    characters.forEach(character => {
      assignments.characterStats[character] = getCharacterStats(character);
    });
    
    const dataStr = JSON.stringify(assignments, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'voice_assignments.json';
    link.click();
    URL.revokeObjectURL(url);
  };

  const downloadCompleteProject = () => {
    const completeProject = {
      dialogue: results,
      voiceAssignments: voiceAssignments,
      characterNotes: notes,
      characterStats: {},
      metadata: {
        totalCharacters: characters.length,
        totalEntries: results.length,
        createdAt: new Date().toISOString(),
        assignedVoices: Object.values(voiceAssignments).filter(id => id.trim()).length
      }
    };

    // Add character statistics
    characters.forEach(character => {
      completeProject.characterStats[character] = getCharacterStats(character);
    });
    
    const dataStr = JSON.stringify(completeProject, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'complete_audiobook_project.json';
    link.click();
    URL.revokeObjectURL(url);
  };

  const assignedCount = Object.values(voiceAssignments).filter(id => id.trim()).length;
  const completionPercentage = characters.length > 0 ? Math.round((assignedCount / characters.length) * 100) : 0;

  return (
    <div className="max-w-6xl mx-auto">
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg overflow-hidden">
        <div className="p-6 border-b border-gray-200 dark:border-gray-700">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                Step 4: Voice Selection
              </h2>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                Assign Fish Audio voice model IDs to your characters ({assignedCount}/{characters.length} assigned - {completionPercentage}% complete)
              </p>
            </div>
            
            <div className="flex gap-3">
              <button
                onClick={downloadVoiceAssignments}
                className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 dark:focus:ring-offset-gray-800 transition-colors"
                aria-label="Download voice assignments"
              >
                Download Assignments
              </button>

              <button
                onClick={downloadCompleteProject}
                className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 dark:focus:ring-offset-gray-800 transition-colors"
                aria-label="Download complete project"
              >
                Download Complete Project
              </button>
              
              <button
                onClick={onBack}
                className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2 dark:focus:ring-offset-gray-800 transition-colors"
                aria-label="Go back to dialogue review"
              >
                â Back to Dialogue
              </button>
              
              <button
                onClick={onReset}
                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 dark:focus:ring-offset-gray-800 transition-colors"
                aria-label="Start over"
              >
                Start Over
              </button>
            </div>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="px-6 py-3 bg-gray-50 dark:bg-gray-900">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
              Voice Assignment Progress
            </span>
            <span className="text-sm text-gray-500 dark:text-gray-400">
              {assignedCount} of {characters.length} characters
            </span>
          </div>
          <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
            <div 
              className="bg-primary-600 h-2 rounded-full transition-all duration-300"
              style={{ width: `${completionPercentage}%` }}
            ></div>
          </div>
        </div>

        {/* Character Voice Assignments */}
        <div className="p-6">
          <div className="grid gap-6">
            {characters.map(character => {
              const stats = getCharacterStats(character);
              const isNarrator = character === 'Narrator';
              
              return (
                <div key={character} className="border border-gray-200 dark:border-gray-700 rounded-lg p-4">
                  <div className="flex flex-col lg:flex-row lg:items-start gap-4">
                    {/* Character Info */}
                    <div className="lg:w-1/3">
                      <div className="flex items-center gap-2 mb-2">
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                          {character}
                        </h3>
                        {isNarrator && (
                          <span className="px-2 py-1 bg-secondary text-white text-xs rounded-full">
                            Narrator
                          </span>
                        )}
                      </div>
                      
                      <div className="text-sm text-gray-600 dark:text-gray-400 space-y-1">
                        <div>Total lines: <span className="font-medium">{stats.totalLines}</span></div>
                        {stats.dialogueLines > 0 && (
                          <div>Dialogue: <span className="font-medium text-green-600">{stats.dialogueLines}</span></div>
                        )}
                        {stats.thoughtLines > 0 && (
                          <div>Thoughts: <span className="font-medium text-blue-600">{stats.thoughtLines}</span></div>
                        )}
                        {stats.narrationLines > 0 && (
                          <div>Narration: <span className="font-medium text-gray-600">{stats.narrationLines}</span></div>
                        )}
                      </div>
                    </div>

                    {/* Voice Assignment */}
                    <div className="lg:w-2/3 space-y-3">
                      <div>
                        <label 
                          htmlFor={`voice-${character}`}
                          className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
                        >
                          Fish Audio Voice Model ID
                        </label>
                        <input
                          id={`voice-${character}`}
                          type="text"
                          value={voiceAssignments[character] || ''}
                          onChange={(e) => handleVoiceIdChange(character, e.target.value)}
                          placeholder="Enter Fish Audio voice model ID (e.g., 7f92f8afb8ec43bf81429cc1c9199cb1)"
                          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                        />
                      </div>

                      <div>
                        <label 
                          htmlFor={`notes-${character}`}
                          className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
                        >
                          Notes (Optional)
                        </label>
                        <textarea
                          id={`notes-${character}`}
                          value={notes[character] || ''}
                          onChange={(e) => handleNotesChange(character, e.target.value)}
                          placeholder="Add notes about voice characteristics, age, accent, etc."
                          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-primary-500 resize-none"
                          rows="2"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Instructions */}
        <div className="p-6 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900">
          <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Instructions:
          </h4>
          <ul className="text-sm text-gray-600 dark:text-gray-400 space-y-1">
            <li>â¢ Enter the Fish Audio voice model ID for each character</li>
            <li>â¢ Voice model IDs are typically long alphanumeric strings (e.g., 7f92f8afb8ec43bf81429cc1c9199cb1)</li>
            <li>â¢ Add optional notes about voice characteristics for future reference</li>
            <li>â¢ The statistics show how many lines each character has and what types (dialogue, thoughts, narration)</li>
            <li>â¢ Download "Voice Assignments" for just the voice mappings, or "Complete Project" for everything</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default VoiceSelection;
