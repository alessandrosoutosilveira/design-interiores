
import React, { useState, useCallback, ChangeEvent } from 'react';

interface ImageUploaderProps {
  id: string;
  title: string;
  onFileChange: (file: File | null) => void;
}

const UploadIcon: React.FC = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 text-gray-500 mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
    </svg>
);


export const ImageUploader: React.FC<ImageUploaderProps> = ({ id, title, onFileChange }) => {
  const [preview, setPreview] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);

  const handleFileChange = useCallback((event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0] || null;
    if (file) {
      if (!file.type.startsWith('image/')) {
        alert('Por favor, selecione um arquivo de imagem.');
        return;
      }
      setPreview(URL.createObjectURL(file));
      setFileName(file.name);
      onFileChange(file);
    }
  }, [onFileChange]);
  
  const handleRemove = useCallback(() => {
    if (preview) {
      URL.revokeObjectURL(preview);
    }
    setPreview(null);
    setFileName(null);
    onFileChange(null);
    const input = document.getElementById(id) as HTMLInputElement;
    if(input) input.value = '';
  }, [preview, onFileChange, id]);

  return (
    <div className="bg-gray-800 p-6 rounded-2xl shadow-lg h-full flex flex-col justify-center items-center">
      <h2 className="text-xl font-semibold mb-4 text-indigo-400">{title}</h2>
      <div className="w-full h-64 border-2 border-dashed border-gray-600 rounded-lg flex flex-col justify-center items-center text-center relative p-4 transition-colors hover:border-indigo-500">
        {preview ? (
          <>
            <img src={preview} alt="Pré-visualização" className="max-h-full max-w-full object-contain rounded-md" />
            <button
                onClick={handleRemove}
                className="absolute top-2 right-2 bg-red-600 text-white rounded-full p-1.5 hover:bg-red-700 transition-transform transform hover:scale-110 focus:outline-none focus:ring-2 focus:ring-red-500"
                aria-label="Remover imagem"
            >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                </svg>
            </button>
            <p className="absolute bottom-2 left-2 right-2 text-xs bg-black bg-opacity-50 text-white px-2 py-1 rounded truncate">
                {fileName}
            </p>
          </>
        ) : (
          <>
            <UploadIcon />
            <label htmlFor={id} className="cursor-pointer text-indigo-400 font-semibold hover:text-indigo-300">
              Escolher arquivo
            </label>
            <p className="text-xs text-gray-500 mt-1">ou arraste e solte</p>
            <input
              id={id}
              type="file"
              accept="image/*"
              className="opacity-0 absolute inset-0 w-full h-full cursor-pointer"
              onChange={handleFileChange}
            />
          </>
        )}
      </div>
    </div>
  );
};