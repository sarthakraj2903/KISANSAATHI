
import React, { useState, useCallback } from 'react';
import { ImageUploader } from './components/ImageUploader';
import { DiagnosisResult } from './components/DiagnosisResult';
import { Loader } from './components/Loader';
import { LeafIcon } from './components/icons';
import { diagnosePlant } from './services/geminiService';
import type { Diagnosis } from './types';

const App: React.FC = () => {
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);
  const [imageMimeType, setImageMimeType] = useState<string | null>(null);
  const [userPrompt, setUserPrompt] = useState<string>('');
  const [diagnosis, setDiagnosis] = useState<Diagnosis | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const handleImageUpload = (file: File) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      setUploadedImage(reader.result as string);
      setImageMimeType(file.type);
      setDiagnosis(null);
      setError(null);
    };
    reader.onerror = () => {
      setError('Failed to read the image file. Please try again.');
    }
    reader.readAsDataURL(file);
  };

  const handleSubmit = useCallback(async () => {
    if (!uploadedImage || !imageMimeType) {
      setError('Please upload an image first.');
      return;
    }

    setIsLoading(true);
    setError(null);
    setDiagnosis(null);

    try {
      const base64Data = uploadedImage.split(',')[1];
      const result = await diagnosePlant(base64Data, imageMimeType, userPrompt);
      setDiagnosis(result);
    } catch (err) {
      console.error(err);
      setError('Failed to get diagnosis. The AI model may be overloaded or an error occurred. Please try again later.');
    } finally {
      setIsLoading(false);
    }
  }, [uploadedImage, imageMimeType, userPrompt]);

  const handleReset = () => {
    setUploadedImage(null);
    setImageMimeType(null);
    setUserPrompt('');
    setDiagnosis(null);
    setError(null);
    setIsLoading(false);
  };

  return (
    <div className="min-h-screen bg-brand-cream text-brand-text font-sans">
      <header className="bg-white shadow-md">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <LeafIcon className="h-10 w-10 text-brand-green" />
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-brand-green-dark">Kisan Saathi</h1>
              <p className="text-sm text-gray-600">Your AI Farming Companion</p>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <div className="max-w-3xl mx-auto bg-white p-6 sm:p-8 rounded-2xl shadow-lg">
          <div className="text-center mb-6">
            <h2 className="text-2xl sm:text-3xl font-bold text-brand-brown mb-2">Crop Disease Diagnosis</h2>
            <p className="text-gray-600">Upload an image of an affected plant leaf to get an AI-powered diagnosis and treatment plan.</p>
          </div>

          {!diagnosis && (
            <ImageUploader
              onImageUpload={handleImageUpload}
              uploadedImage={uploadedImage}
              prompt={userPrompt}
              setPrompt={setUserPrompt}
              onSubmit={handleSubmit}
              isLoading={isLoading}
              onReset={handleReset}
            />
          )}

          {isLoading && <Loader />}

          {error && (
            <div className="mt-6 text-center text-red-600 bg-red-100 p-4 rounded-lg">
              <p className="font-semibold">An Error Occurred</p>
              <p>{error}</p>
            </div>
          )}

          {diagnosis && (
            <div className="mt-6">
              <DiagnosisResult diagnosis={diagnosis} />
              <div className="text-center mt-8">
                <button
                  onClick={handleReset}
                  className="bg-brand-green hover:bg-brand-green-dark text-white font-bold py-2 px-6 rounded-full transition-colors duration-300 shadow-md"
                >
                  Diagnose Another Plant
                </button>
              </div>
            </div>
          )}
        </div>

        <footer className="text-center mt-12 text-gray-500 text-sm">
          <p>&copy; {new Date().getFullYear()} Kisan Saathi. AI analysis may not be 100% accurate. Always consult a local expert.</p>
        </footer>
      </main>
    </div>
  );
};

export default App;
