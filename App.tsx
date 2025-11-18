
import React, { useState, useCallback } from 'react';
import { ImageUploader } from './components/ImageUploader.tsx';
import { Loader } from './components/Loader.tsx';
import { generateInteriorDesign } from './services/geminiService.ts';
import { fileToBase64 } from './utils/fileUtils.ts';

const App: React.FC = () => {
  const [roomFile, setRoomFile] = useState<File | null>(null);
  const [furnitureFile, setFurnitureFile] = useState<File | null>(null);
  const [prompt, setPrompt] = useState<string>('');
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = useCallback(async () => {
    if (!roomFile || !furnitureFile || !prompt.trim()) {
      setError('Por favor, envie uma imagem do ambiente, uma imagem do móvel e uma descrição.');
      return;
    }

    setIsLoading(true);
    setError(null);
    setGeneratedImage(null);

    try {
      const roomBase64 = await fileToBase64(roomFile);
      const furnitureBase64 = await fileToBase64(furnitureFile);
      
      const result = await generateInteriorDesign(
        { data: roomBase64, mimeType: roomFile.type },
        { data: furnitureBase64, mimeType: furnitureFile.type },
        prompt
      );
      
      if (result) {
        setGeneratedImage(`data:image/jpeg;base64,${result}`);
      } else {
        setError('A IA não conseguiu gerar uma imagem. Por favor, tente novamente com uma descrição ou imagens diferentes.');
      }
    } catch (e) {
      console.error(e);
      setError('Ocorreu um erro ao gerar a imagem. Verifique o console para mais detalhes.');
    } finally {
      setIsLoading(false);
    }
  }, [roomFile, furnitureFile, prompt]);

  const handleReset = () => {
    setRoomFile(null);
    setFurnitureFile(null);
    setPrompt('');
    setGeneratedImage(null);
    setError(null);
    setIsLoading(false);
  };

  const isButtonDisabled = !roomFile || !furnitureFile || !prompt.trim() || isLoading;

  return (
    <div className="min-h-screen bg-gray-900 text-white font-sans flex flex-col items-center p-4 sm:p-6 lg:p-8">
      <div className="w-full max-w-6xl">
        <header className="text-center mb-8">
          <h1 className="text-4xl sm:text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-indigo-600">
            Designer de Interiores com IA
          </h1>
          <p className="mt-2 text-lg text-gray-400">
            Visualize o espaço dos seus sonhos. Envie imagens, descreva sua visão e deixe a IA trazê-la à vida.
          </p>
        </header>

        <main className="w-full">
          {generatedImage && !isLoading ? (
            <div className="flex flex-col items-center text-center bg-gray-800 p-6 rounded-2xl shadow-2xl">
              <h2 className="text-3xl font-bold mb-4 text-indigo-400">Sua Visão, Realizada</h2>
              <img src={generatedImage} alt="Design de interiores gerado" className="max-w-full max-h-[70vh] rounded-lg shadow-lg mb-6"/>
              <button
                onClick={handleReset}
                className="px-8 py-3 bg-indigo-600 text-white font-semibold rounded-lg hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-opacity-50 transition-transform transform hover:scale-105"
              >
                Criar Outro Design
              </button>
            </div>
          ) : (
            <div className="space-y-8">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <ImageUploader id="room-uploader" title="1. Envie seu Ambiente" onFileChange={setRoomFile} />
                <ImageUploader id="furniture-uploader" title="2. Envie o Móvel" onFileChange={setFurnitureFile} />
              </div>

              <div className="bg-gray-800 p-6 rounded-2xl shadow-lg">
                <h2 className="text-xl font-semibold mb-3 text-indigo-400">3. Descreva sua Visão</h2>
                <textarea
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  placeholder="ex: 'Coloque este sofá de couro contra a parede, embaixo da janela. Deixe a iluminação quente e aconchegante.'"
                  className="w-full h-32 p-4 bg-gray-700 border border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition resize-none"
                />
              </div>

              <div className="text-center">
                {error && <p className="text-red-400 mb-4">{error}</p>}
                {isLoading ? (
                  <div className="flex justify-center items-center flex-col">
                     <Loader />
                     <p className="mt-4 text-gray-400">Projetando seu espaço... isso pode levar um momento.</p>
                  </div>
                ) : (
                  <button
                    onClick={handleGenerate}
                    disabled={isButtonDisabled}
                    className={`px-10 py-4 text-lg font-bold rounded-lg transition-all transform hover:scale-105 ${
                      isButtonDisabled
                        ? 'bg-gray-600 cursor-not-allowed text-gray-400'
                        : 'bg-gradient-to-r from-purple-500 to-indigo-600 hover:from-purple-600 hover:to-indigo-700 text-white shadow-lg'
                    }`}
                  >
                    Gerar Design
                  </button>
                )}
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default App;