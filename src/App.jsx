import React, { useState, useRef } from 'react';
import FileUpload from './components/FileUpload';
import ProcessingScreen from './components/ProcessingScreen';
import ResultsTable from './components/ResultsTable';
import VoiceSelection from './components/VoiceSelection';
import DebugPanel from './components/DebugPanel';

const App = () => {
  const [currentStep, setCurrentStep] = useState(1);
  const [inputText, setInputText] = useState('');
  const [fileName, setFileName] = useState('');
  const [results, setResults] = useState([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState('');
  const [darkMode, setDarkMode] = useState(false);
  const [apiCalls, setApiCalls] = useState([]);
  const [createdObjects, setCreatedObjects] = useState([]);
  const [rawApiData, setRawApiData] = useState(null);
  const [showDebug, setShowDebug] = useState(false);
  const [processingStats, setProcessingStats] = useState(null);
  
  const cancelRef = useRef(false);

  const API_BASE = 'https://staging.empromptu.ai/api_tools';
  const headers = {
    'Content-Type': 'application/json',
    'Authorization': 'Bearer f6b6dd9ed77bcbd92045056c7ce2a84b',
    'X-Generated-App-ID': 'd8305db9-c750-49c4-bc06-d911446b0349',
    'X-Usage-Key': '0fa26870b41300015380dbc86f77204b'
  };

  const logApiCall = (method, endpoint, payload, response) => {
    const call = {
      timestamp: new Date().toISOString(),
      method,
      endpoint,
      payload,
      response,
      id: Date.now()
    };
    setApiCalls(prev => [...prev, call]);
  };

  const chunkTextByWords = (text, maxWords = 5000) => {
    // Split by sentences to maintain sentence integrity
    const sentences = text.split(/(?<=[.!?])\s+/);
    const chunks = [];
    let currentChunk = '';
    let currentWordCount = 0;

    console.log(`=== CHUNKING DEBUG ===`);
    console.log(`Total sentences to process: ${sentences.length}`);
    console.log(`Total words in input: ${text.split(/\s+/).length}`);
    console.log(`Target max words per chunk: ${maxWords}`);

    for (let i = 0; i < sentences.length; i++) {
      const sentence = sentences[i].trim();
      if (!sentence) continue;
      
      const sentenceWords = sentence.split(/\s+/).length;
      
      // If adding this sentence would exceed the limit and we have content
      if (currentWordCount + sentenceWords > maxWords && currentChunk) {
        chunks.push(currentChunk.trim());
        console.log(`Created chunk ${chunks.length} with ${currentWordCount} words (sentences ${i - Math.floor(currentWordCount / 20)} to ${i})`);
        currentChunk = sentence;
        currentWordCount = sentenceWords;
      } else {
        currentChunk += (currentChunk ? ' ' : '') + sentence;
        currentWordCount += sentenceWords;
      }
    }
    
    // Add the final chunk
    if (currentChunk.trim()) {
      chunks.push(currentChunk.trim());
      console.log(`Created final chunk ${chunks.length} with ${currentWordCount} words`);
    }
    
    console.log(`=== CHUNKING COMPLETE ===`);
    console.log(`Total chunks created: ${chunks.length}`);
    
    // Verify we didn't lose content
    const totalWordsInChunks = chunks.reduce((sum, chunk) => sum + chunk.split(/\s+/).length, 0);
    const originalWords = text.split(/\s+/).length;
    console.log(`Original words: ${originalWords}, Words in chunks: ${totalWordsInChunks}`);
    
    if (Math.abs(totalWordsInChunks - originalWords) > 10) {
      console.error('CRITICAL: Significant word count difference detected!');
      console.log('First chunk preview:', chunks[0]?.substring(0, 200));
      console.log('Last chunk preview:', chunks[chunks.length - 1]?.substring(0, 200));
    }
    
    return chunks;
  };

  const parseJsonFromValue = (valueString, chunkIndex = 0) => {
    console.log(`=== PARSING CHUNK ${chunkIndex + 1} ===`);
    console.log(`Raw value type:`, typeof valueString);
    console.log(`Raw value length:`, valueString?.length || 0);
    console.log(`Raw value (first 1000 chars):`, valueString?.substring(0, 1000) || 'No data');
    
    let jsonText = '';
    
    try {
      // First, try to parse the value directly if it's already JSON
      if (typeof valueString === 'object') {
        console.log('Value is already an object, returning directly');
        return valueString;
      }
      
      if (!valueString || typeof valueString !== 'string') {
        console.error('Invalid value string:', valueString);
        return [];
      }
      
      // If it's a string, clean it up and parse
      jsonText = valueString.trim();
      
      // Remove any markdown code blocks or extra formatting
      jsonText = jsonText.replace(/```json\s*/g, '').replace(/```\s*/g, '');
      jsonText = jsonText.replace(/```/g, '');
      
      console.log(`After markdown removal (first 500 chars):`, jsonText.substring(0, 500));
      
      // Find the JSON array boundaries
      const jsonStart = jsonText.indexOf('[');
      const jsonEnd = jsonText.lastIndexOf(']') + 1;
      
      if (jsonStart !== -1 && jsonEnd > jsonStart) {
        jsonText = jsonText.substring(jsonStart, jsonEnd);
        console.log(`Extracted JSON boundaries: ${jsonStart} to ${jsonEnd}`);
      } else {
        console.error('No JSON array boundaries found');
        console.log('Full text:', jsonText);
        return [];
      }
      
      console.log(`JSON to parse (first 500 chars):`, jsonText.substring(0, 500));
      
      // More robust single quote to double quote conversion
      jsonText = jsonText
        // First, protect content inside parentheses (Fish Audio tags)
        .replace(/\(([^)]*)\)/g, '___PROTECTED_PAREN_$1___')
        // Replace single quotes around keys: 'key': -> "key":
        .replace(/'([^']*?)'(\s*:\s*)/g, '"$1"$2')
        // Replace single quotes around string values more carefully
        .replace(/:\s*'([^']*?)'/g, (match, content) => {
          // Don't replace if it contains unescaped quotes
          if (content.includes('"') && !content.includes('\\"')) {
            return match; // Keep original if it has unescaped quotes
          }
          return `: "${content}"`;
        })
        // Restore protected parentheses content
        .replace(/___PROTECTED_PAREN_([^_]*)___/g, '($1)');
      
      console.log(`After quote conversion (first 500 chars):`, jsonText.substring(0, 500));
      
      // Parse the JSON
      const parsed = JSON.parse(jsonText);
      console.log(`Successfully parsed JSON with ${parsed.length} items`);
      
      // Ensure it's an array
      if (Array.isArray(parsed)) {
        return parsed;
      } else {
        console.warn('Parsed JSON is not an array:', parsed);
        return [];
      }
    } catch (error) {
      console.error(`JSON parsing error for chunk ${chunkIndex + 1}:`, error);
      console.log('Raw value (full):', valueString);
      console.log('Processed JSON (full):', jsonText);
      
      // Try multiple fallback strategies
      console.log('=== ATTEMPTING FALLBACK PARSING ===');
      
      // Strategy 1: Fix common JSON issues
      try {
        let fixedJson = jsonText
          // Fix trailing commas
          .replace(/,(\s*[}\]])/g, '$1')
          // Fix missing commas between objects
          .replace(/}(\s*){/g, '},$1{')
          // Fix unescaped quotes in text content
          .replace(/"text":\s*"([^"]*)"([^"]*)"([^"]*?)"/g, (match, p1, p2, p3) => {
            return `"text": "${p1}\\"${p2}\\"${p3}"`;
          })
          // Fix single quotes that weren't converted
          .replace(/'/g, '"');
        
        console.log('Strategy 1 - Fixed JSON (first 500 chars):', fixedJson.substring(0, 500));
        
        const parsed = JSON.parse(fixedJson);
        if (Array.isArray(parsed)) {
          console.log(`Strategy 1 SUCCESS: Parsed ${parsed.length} items`);
          return parsed;
        }
      } catch (fixError) {
        console.error('Strategy 1 failed:', fixError);
      }
      
      // Strategy 2: Try to extract individual objects using regex
      try {
        console.log('Strategy 2 - Extracting individual objects');
        const objectMatches = jsonText.match(/{[^{}]*"speaker"[^{}]*"text"[^{}]*}/g);
        console.log(`Found ${objectMatches?.length || 0} potential objects`);
        
        if (objectMatches) {
          const objects = [];
          for (let i = 0; i < objectMatches.length; i++) {
            const match = objectMatches[i];
            try {
              // Try to fix individual object
              let fixedObject = match
                .replace(/'/g, '"')
                .replace(/,(\s*})/g, '$1');
              
              console.log(`Trying to parse object ${i + 1}:`, fixedObject);
              
              const obj = JSON.parse(fixedObject);
              if (obj.speaker && obj.text) {
                objects.push({
                  speaker: obj.speaker,
                  type: obj.type || 'character dialogue',
                  text: obj.text
                });
                console.log(`Object ${i + 1} parsed successfully`);
              }
            } catch (objError) {
              console.warn(`Failed to parse object ${i + 1}:`, objError);
            }
          }
          
          if (objects.length > 0) {
            console.log(`Strategy 2 SUCCESS: Recovered ${objects.length} objects`);
            return objects;
          }
        }
      } catch (recoveryError) {
        console.error('Strategy 2 failed:', recoveryError);
      }
      
      // Strategy 3: Try to parse as Python-style dict
      try {
        console.log('Strategy 3 - Python-style parsing');
        let pythonStyle = valueString.trim();
        
        // Remove markdown
        pythonStyle = pythonStyle.replace(/```json\s*/g, '').replace(/```\s*/g, '').replace(/```/g, '');
        
        // Find array boundaries
        const start = pythonStyle.indexOf('[');
        const end = pythonStyle.lastIndexOf(']') + 1;
        if (start !== -1 && end > start) {
          pythonStyle = pythonStyle.substring(start, end);
        }
        
        // Replace Python literals
        pythonStyle = pythonStyle.replace(/True/g, 'true').replace(/False/g, 'false').replace(/None/g, 'null');
        
        // Convert all single quotes to double quotes
        pythonStyle = pythonStyle.replace(/'/g, '"');
        
        console.log('Strategy 3 - Python converted (first 500 chars):', pythonStyle.substring(0, 500));
        
        const parsed = JSON.parse(pythonStyle);
        if (Array.isArray(parsed)) {
          console.log(`Strategy 3 SUCCESS: Parsed ${parsed.length} items`);
          return parsed;
        }
      } catch (pythonError) {
        console.error('Strategy 3 failed:', pythonError);
      }
      
      console.error(`All parsing strategies failed for chunk ${chunkIndex + 1}`);
      return [];
    }
  };

  const processStory = async () => {
    if (!inputText.trim()) {
      alert('Please provide story text');
      return;
    }

    setIsProcessing(true);
    setCurrentStep(2);
    setResults([]);
    setProgress('Preparing text chunks...');
    cancelRef.current = false;
    const newCreatedObjects = [];

    // Initialize processing stats
    const stats = {
      totalWords: inputText.split(/\s+/).length,
      totalChunks: 0,
      processedChunks: 0,
      failedChunks: 0,
      totalEntries: 0,
      chunkDetails: []
    };

    try {
      // Use smaller chunks to ensure complete processing
      const chunks = chunkTextByWords(inputText, 5000);
      stats.totalChunks = chunks.length;
      setProgress(`Processing ${chunks.length} chunks...`);

      let allResults = [];
      let processedWords = 0;
      
      for (let i = 0; i < chunks.length; i++) {
        if (cancelRef.current) {
          setProgress('Processing cancelled');
          break;
        }

        const chunkWords = chunks[i].split(/\s+/).length;
        processedWords += chunkWords;
        const percentComplete = Math.round((processedWords / stats.totalWords) * 100);

        setProgress(`Processing chunk ${i + 1} of ${chunks.length}... (${allResults.length} entries, ${percentComplete}% complete)`);
        
        const chunkDetail = {
          index: i + 1,
          words: chunkWords,
          preview: chunks[i].substring(0, 100) + '...',
          success: false,
          entries: 0,
          error: null,
          rawResponse: null
        };

        try {
          // Use unique object names for each chunk to avoid conflicts
          const chunkObjectName = `story_chunk_${i}_${Date.now()}`;
          
          console.log(`=== PROCESSING CHUNK ${i + 1} ===`);
          console.log(`Chunk ${i + 1} word count: ${chunkWords}`);
          console.log(`Chunk ${i + 1} preview: ${chunks[i].substring(0, 200)}...`);
          
          // Ingest chunk
          const ingestPayload = {
            created_object_name: chunkObjectName,
            data_type: 'strings',
            input_data: [chunks[i]]
          };

          const ingestResponse = await fetch(`${API_BASE}/input_data`, {
            method: 'POST',
            headers,
            body: JSON.stringify(ingestPayload)
          });

          if (!ingestResponse.ok) {
            throw new Error(`Ingest HTTP error! status: ${ingestResponse.status}`);
          }

          const ingestResult = await ingestResponse.json();
          logApiCall('POST', '/input_data', ingestPayload, ingestResult);
          newCreatedObjects.push(chunkObjectName);

          const contextInfo = i > 0 ? `\n\nIMPORTANT: This is chunk ${i + 1} of ${chunks.length}. Previous chunks have established these characters: ${[...new Set(allResults.map(r => r.speaker))].filter(s => s !== 'Narrator').join(', ')}. Maintain consistency with these character names.` : '';
          
          // Enhanced prompt with proper Fish Audio tag placement
          const prompt = `Extract ALL content from this text as dialogue entries. Return ONLY a valid JSON array.

CRITICAL REQUIREMENTS:
1. Return ONLY valid JSON with double quotes. No explanations, no markdown, no extra text.
2. Process every sentence and paragraph - include ALL content.
3. Add Fish Audio emotion tags to 70% of dialogue and emotional narration.

FISH AUDIO TAG RULES - FOLLOW EXACTLY:
- Emotion tags MUST be placed at the VERY BEGINNING of the text
- Format: (emotion)Rest of the sentence here
- NEVER place emotion tags in the middle or end of sentences

CORRECT emotion tag examples:
- "(excited)We finally made it!"
- "(angry)How dare you say that!"
- "(whispering)Don't let them hear us."
- "(sad)I miss her so much."
- "(nervous)I'm not sure about this."

WRONG emotion tag placement (DO NOT DO THIS):
- "We finally (excited)made it!" â
- "How dare you (angry)say that!" â
- "I miss her (sad)so much." â

Available emotion tags (use at sentence start):
(excited), (angry), (sad), (surprised), (nervous), (confident), (worried), (happy), (frustrated), (scared), (curious), (serious), (amused), (disappointed), (relieved), (anxious), (proud), (embarrassed), (confused), (grateful)

Available tone tags (use at sentence start):
(whispering), (shouting), (screaming), (soft tone), (in a hurry tone)

Available sound tags (can be used anywhere):
(laughing), (sighing), (sobbing), (crying), (panting), (groaning), (break), (breath), (cough)

Process content into entries with:
- "speaker": character name or "Narrator" 
- "type": "narration", "character dialogue", or "character thought"
- "text": the actual text content with emotion tags at the beginning

Text to analyze: {${chunkObjectName}}${contextInfo}

Return format: [{"speaker": "Name", "type": "type", "text": "(emotion)content here"}, {"speaker": "Name", "type": "type", "text": "content without tags"}]

REMEMBER: Emotion tags go at the BEGINNING of sentences, not in the middle or end!`;

          // Apply prompt
          const dialogueObjectName = `dialogue_chunk_${i}_${Date.now()}`;
          const promptPayload = {
            created_object_names: [dialogueObjectName],
            prompt_string: prompt,
            inputs: [{
              input_object_name: chunkObjectName,
              mode: 'combine_events'
            }]
          };

          const promptResponse = await fetch(`${API_BASE}/apply_prompt`, {
            method: 'POST',
            headers,
            body: JSON.stringify(promptPayload)
          });

          if (!promptResponse.ok) {
            throw new Error(`Prompt HTTP error! status: ${promptResponse.status}`);
          }

          const promptResult = await promptResponse.json();
          logApiCall('POST', '/apply_prompt', promptPayload, promptResult);
          newCreatedObjects.push(dialogueObjectName);

          // Get results
          const returnPayload = {
            object_name: dialogueObjectName,
            return_type: 'raw_text'
          };

          const response = await fetch(`${API_BASE}/return_data`, {
            method: 'POST',
            headers,
            body: JSON.stringify(returnPayload)
          });

          if (!response.ok) {
            throw new Error(`Return HTTP error! status: ${response.status}`);
          }

          const data = await response.json();
          logApiCall('POST', '/return_data', returnPayload, data);
          
          console.log(`Chunk ${i + 1} raw response length:`, data.value?.length || 0);
          console.log(`Chunk ${i + 1} raw response type:`, typeof data.value);
          
          // Store raw response for debugging
          chunkDetail.rawResponse = data.value;
          
          // Parse the JSON from the value field
          const chunkResults = parseJsonFromValue(data.value, i);
          
          if (chunkResults.length > 0) {
            allResults = allResults.concat(chunkResults);
            chunkDetail.success = true;
            chunkDetail.entries = chunkResults.length;
            stats.processedChunks++;
            console.log(`â Chunk ${i + 1} SUCCESS: ${chunkResults.length} entries (Total so far: ${allResults.length})`);
          } else {
            chunkDetail.error = 'No valid results parsed';
            stats.failedChunks++;
            console.error(`â Chunk ${i + 1} FAILED: No valid results`);
            console.log(`Chunk ${i + 1} content preview:`, chunks[i].substring(0, 500));
            console.log(`Chunk ${i + 1} raw API response:`, data.value);
          }
        } catch (chunkError) {
          chunkDetail.error = chunkError.message;
          stats.failedChunks++;
          console.error(`â Chunk ${i + 1} ERROR:`, chunkError);
          setProgress(`Error processing chunk ${i + 1}, continuing... (${allResults.length} entries so far)`);
        }

        stats.chunkDetails.push(chunkDetail);
      }

      stats.totalEntries = allResults.length;
      setProcessingStats(stats);

      console.log('=== FINAL PROCESSING STATS ===');
      console.log(`Total words: ${stats.totalWords}`);
      console.log(`Total chunks: ${stats.totalChunks}`);
      console.log(`Processed chunks: ${stats.processedChunks}`);
      console.log(`Failed chunks: ${stats.failedChunks}`);
      console.log(`Total entries: ${stats.totalEntries}`);

      setResults(allResults);
      setRawApiData(allResults);
      setCreatedObjects(newCreatedObjects);
      setProgress(`Processing complete! Found ${allResults.length} dialogue entries from ${stats.totalWords} words (${stats.processedChunks}/${stats.totalChunks} chunks successful).`);
      setCurrentStep(3);
      
    } catch (error) {
      console.error('Error processing story:', error);
      setProgress(`Error occurred during processing: ${error.message}`);
    } finally {
      setIsProcessing(false);
    }
  };

  const cancelProcessing = () => {
    cancelRef.current = true;
    setIsProcessing(false);
    setCurrentStep(1);
  };

  const deleteObjects = async () => {
    for (const objectName of createdObjects) {
      try {
        const response = await fetch(`${API_BASE}/objects/${objectName}`, {
          method: 'DELETE',
          headers
        });
        logApiCall('DELETE', `/objects/${objectName}`, null, await response.text());
      } catch (error) {
        console.error(`Error deleting ${objectName}:`, error);
      }
    }
    setCreatedObjects([]);
    alert('All created objects have been deleted');
  };

  const resetApp = () => {
    setCurrentStep(1);
    setInputText('');
    setFileName('');
    setResults([]);
    setProgress('');
    setRawApiData(null);
    setProcessingStats(null);
  };

  const proceedToVoiceSelection = () => {
    setCurrentStep(4);
  };

  return (
    <div className={darkMode ? 'dark' : ''}>
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors duration-200">
        {/* Header */}
        <div className="bg-white dark:bg-gray-800 shadow-sm border-b border-gray-200 dark:border-gray-700">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center py-4">
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                Audiobook Dialogue Extractor
              </h1>
              <div className="flex items-center space-x-4">
                <button
                  onClick={() => setShowDebug(!showDebug)}
                  className="px-3 py-2 text-sm bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                  aria-label="Toggle debug panel"
                >
                  Debug
                </button>
                <button
                  onClick={() => setDarkMode(!darkMode)}
                  className="p-2 rounded-lg bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
                  aria-label="Toggle dark mode"
                >
                  {darkMode ? 'âï¸' : 'ð'}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Progress Steps */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-center mb-8">
            <div className="flex items-center space-x-4">
              {[1, 2, 3, 4].map((step) => (
                <div key={step} className="flex items-center">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                    currentStep >= step 
                      ? 'bg-primary-600 text-white' 
                      : 'bg-gray-300 dark:bg-gray-600 text-gray-600 dark:text-gray-400'
                  }`}>
                    {step}
                  </div>
                  {step < 4 && (
                    <div className={`w-16 h-1 mx-2 ${
                      currentStep > step 
                        ? 'bg-primary-600' 
                        : 'bg-gray-300 dark:bg-gray-600'
                    }`} />
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Processing Stats */}
          {processingStats && currentStep === 3 && (
            <div className="mb-6 p-4 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg">
              <h3 className="text-sm font-medium text-yellow-800 dark:text-yellow-200 mb-2">
                Processing Statistics
              </h3>
              <div className="text-sm text-yellow-700 dark:text-yellow-300 space-y-1">
                <div>Total Words: {processingStats.totalWords}</div>
                <div>Total Chunks: {processingStats.totalChunks}</div>
                <div>Successful Chunks: {processingStats.processedChunks}</div>
                <div>Failed Chunks: {processingStats.failedChunks}</div>
                <div>Total Entries: {processingStats.totalEntries}</div>
                {processingStats.failedChunks > 0 && (
                  <div className="mt-2 text-red-600 dark:text-red-400">
                    â ï¸ Some chunks failed to process. Check the debug panel for raw API responses.
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Step Content */}
          {currentStep === 1 && (
            <FileUpload
              inputText={inputText}
              setInputText={setInputText}
              fileName={fileName}
              setFileName={setFileName}
              onProcess={processStory}
              darkMode={darkMode}
            />
          )}

          {currentStep === 2 && (
            <ProcessingScreen
              progress={progress}
              onCancel={cancelProcessing}
              darkMode={darkMode}
            />
          )}

          {currentStep === 3 && (
            <ResultsTable
              results={results}
              onReset={resetApp}
              onProceedToVoiceSelection={proceedToVoiceSelection}
              darkMode={darkMode}
            />
          )}

          {currentStep === 4 && (
            <VoiceSelection
              results={results}
              originalText={inputText}
              onBack={() => setCurrentStep(3)}
              onReset={resetApp}
              darkMode={darkMode}
            />
          )}

          {/* Control Buttons */}
          {(currentStep === 3 || createdObjects.length > 0) && currentStep !== 4 && (
            <div className="mt-6 flex justify-center space-x-4">
              {rawApiData && (
                <button
                  onClick={() => setShowDebug(true)}
                  className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                >
                  Show Raw API Data
                </button>
              )}
              {createdObjects.length > 0 && (
                <button
                  onClick={deleteObjects}
                  className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
                >
                  Delete API Objects
                </button>
              )}
            </div>
          )}
        </div>

        {/* Debug Panel */}
        {showDebug && (
          <DebugPanel
            apiCalls={apiCalls}
            rawApiData={rawApiData}
            processingStats={processingStats}
            onClose={() => setShowDebug(false)}
            darkMode={darkMode}
          />
        )}
      </div>
    </div>
  );
};

export default App;
