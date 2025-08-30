
import React, { useState, useCallback } from 'react';
import { Header } from './components/Header';
import { ImageUploader } from './components/ImageUploader';
import { LanguageSelector } from './components/LanguageSelector';
import { AnalysisResultDisplay } from './components/AnalysisResult';
import { Loader } from './components/Loader';
import { analyzePlantImage } from './services/geminiService';
import type { AnalysisResult, Language } from './types';
import { AlertCircleIcon, SparklesIcon } from './components/icons';

const App: React.FC = () => {
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [language, setLanguage] = useState<Language>('English');
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const handleImageChange = (file: File) => {
    setImageFile(file);
    setAnalysisResult(null);
    setError(null);
    const reader = new FileReader();
    reader.onloadend = () => {
      setImagePreview(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleAnalyzeClick = useCallback(async () => {
    if (!imageFile || !imagePreview) {
      setError('Please upload an image first.');
      return;
    }
    setIsLoading(true);
    setError(null);
    setAnalysisResult(null);

    try {
      const base64Data = imagePreview.split(',')[1];
      const result = await analyzePlantImage(base64Data, imageFile.type, language);
      setAnalysisResult(result);
    } catch (err) {
      console.error(err);
      setError('An error occurred during analysis. Please try again.');
    } finally {
      setIsLoading(false);
    }
  }, [imageFile, imagePreview, language]);

  return (
    <div className="min-h-screen bg-gray-50 text-gray-800 font-sans">
      <Header />
      <main className="container mx-auto p-4 md:p-8">
        <div className="max-w-4xl mx-auto bg-white rounded-2xl shadow-lg overflow-hidden">
          <div className="p-6 md:p-10">
            <div className="text-center mb-8">
              <h1 className="text-3xl md:text-4xl font-bold text-green-700">Plant Health Analysis</h1>
              <p className="text-gray-500 mt-2">Upload a plant image to get an AI-powered diagnosis and care plan.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
              <div className="flex flex-col space-y-6">
                <ImageUploader onImageSelect={handleImageChange} imagePreview={imagePreview} />
                <LanguageSelector selectedLanguage={language} onLanguageChange={setLanguage} />
                <button
                  onClick={handleAnalyzeClick}
                  disabled={!imageFile || isLoading}
                  className="w-full flex items-center justify-center bg-green-600 text-white font-bold py-3 px-4 rounded-lg hover:bg-green-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-transform transform hover:scale-105 shadow-md disabled:shadow-none"
                >
                  {isLoading ? (
                    <>
                      <Loader />
                      Analyzing...
                    </>
                  ) : (
                    <>
                      <SparklesIcon className="w-5 h-5 mr-2" />
                      Analyze Plant
                    </>
                  )}
                </button>
              </div>

              <div className="mt-8 md:mt-0">
                {isLoading && (
                   <div className="flex flex-col items-center justify-center p-8 bg-green-50 rounded-lg h-full">
                     <Loader />
                     <p className="mt-4 text-green-700 font-semibold">Our AI is inspecting your plant...</p>
                     <p className="text-sm text-gray-500 text-center mt-2">This may take a moment. We're checking for diseases, nutrient deficiencies, and more.</p>
                   </div>
                )}
                {error && (
                  <div className="flex items-center p-4 bg-red-100 text-red-700 rounded-lg">
                    <AlertCircleIcon className="w-6 h-6 mr-3" />
                    <span>{error}</span>
                  </div>
                )}
                {analysisResult && !isLoading && <AnalysisResultDisplay result={analysisResult} />}
                 {!analysisResult && !isLoading && !error && (
                    <div className="flex flex-col items-center justify-center text-center p-8 bg-gray-50 rounded-lg border-2 border-dashed h-full">
                        <svg xmlns="http://www.w3.org/2000/svg" className="w-16 h-16 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                        </svg>
                        <h3 className="mt-4 text-lg font-semibold text-gray-600">Your Analysis Report</h3>
                        <p className="mt-1 text-sm text-gray-500">Results will appear here once you analyze an image.</p>
                    </div>
                )}
              </div>
            </div>
          </div>
        </div>
        <footer className="text-center mt-8 text-gray-500 text-sm">
            <p>Powered by Gemini API. AgriCare AI is for informational purposes only.</p>
        </footer>
      </main>
    </div>
  );
};

export default App;
