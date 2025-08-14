import React, { useState, useRef } from 'react';

const FileUpload = ({ inputText, setInputText, fileName, setFileName, onProcess, darkMode }) => {
  const [dragOver, setDragOver] = useState(false);
  const fileInputRef = useRef(null);

  const handleFileUpload = (file) => {
    if (file) {
      setFileName(file.name);
      const reader = new FileReader();
      reader.onload = (e) => {
        setInputText(e.target.result);
      };
      reader.readAsText(file);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    const files = e.dataTransfer.files;
    if (files.length > 0) {
      handleFileUpload(files[0]);
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setDragOver(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setDragOver(false);
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-8">
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-6">
          Step 1: Upload Your Story
        </h2>
        
        {/* File Upload Area */}
        <div
          className={`border-2 border-dashed rounded-xl p-8 text-center transition-all duration-200 ${
            dragOver 
              ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20' 
              : 'border-gray-300 dark:border-gray-600 hover:border-primary-400 dark:hover:border-primary-500'
          }`}
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          role="button"
          tabIndex={0}
          aria-label="File upload area"
        >
          <div className="space-y-4">
            <div className="text-4xl">ð</div>
            <div>
              <p className="text-lg font-medium text-gray-900 dark:text-white">
                Drop your story file here
              </p>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                Supports PDF and TXT files up to 250,000 words
              </p>
            </div>
            <button
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center px-6 py-3 bg-primary-600 text-white font-medium rounded-lg hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 dark:focus:ring-offset-gray-800 transition-colors"
              aria-label="Choose file to upload"
            >
              Choose File
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept=".txt,.pdf"
              onChange={(e) => handleFileUpload(e.target.files[0])}
              className="hidden"
              aria-hidden="true"
            />
          </div>
        </div>

        {fileName && (
          <div className="mt-4 p-3 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg">
            <p className="text-sm text-green-800 dark:text-green-200">
              â File loaded: {fileName}
            </p>
          </div>
        )}

        {/* Text Input Area */}
        <div className="mt-8">
          <label 
            htmlFor="story-text"
            className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2"
          >
            Or paste your story text directly:
          </label>
          <textarea
            id="story-text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="Paste your story text here..."
            className="w-full h-48 px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500 dark:bg-gray-700 dark:text-white resize-none transition-colors"
            aria-describedby="story-text-help"
          />
          <p id="story-text-help" className="mt-2 text-sm text-gray-500 dark:text-gray-400">
            {inputText.length > 0 && `${inputText.split(/\s+/).length} words`}
          </p>
        </div>

        {/* Process Button */}
        <div className="mt-8 flex justify-center">
          <button
            onClick={onProcess}
            disabled={!inputText.trim()}
            className="px-8 py-3 bg-primary-600 text-white font-medium rounded-lg hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 dark:focus:ring-offset-gray-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            aria-label="Start processing story"
          >
            Extract Dialogue
          </button>
        </div>
      </div>
    </div>
  );
};

export default FileUpload;
