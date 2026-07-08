import { X, Upload, Image as ImageIcon } from 'lucide-react';

interface PhotoUploadModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function PhotoUploadModal({ isOpen, onClose }: PhotoUploadModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm" id="photo-upload-modal-container">
      <div className="bg-slate-900 border border-slate-700 w-full max-w-lg rounded-2xl shadow-2xl p-6" id="photo-upload-modal-content">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-semibold text-white">Subir Fotos</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-white transition-colors" id="close-photo-upload-btn">
            <X className="w-6 h-6" />
          </button>
        </div>
        
        <div className="border-2 border-dashed border-slate-700 rounded-xl p-8 text-center hover:border-sky-500 transition-colors cursor-pointer" id="drop-zone-photo">
          <Upload className="w-12 h-12 text-slate-500 mx-auto mb-4" />
          <p className="text-slate-300">Arrastra tus fotos aquí o haz clic para seleccionar</p>
          <p className="text-slate-500 text-sm mt-2">Formatos soportados: JPG, PNG</p>
        </div>
      </div>
    </div>
  );
}
