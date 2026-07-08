import { X, Upload, FileText, Compass } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

import plano1 from '../assets/pdfs/plano_perimetrico_a1.pdf';
import plano2 from '../assets/pdfs/plano_topografico_2_a1.pdf';
import plano3 from '../assets/pdfs/poligonal_a2.pdf';
import plano4 from '../assets/pdfs/perfil_longitudinal_a1.pdf';

const PLANS = [
  { id: 1, name: 'Plano Perimétrico A1', url: plano1 },
  { id: 2, name: 'Plano Topográfico 2 A1', url: plano2 },
  { id: 3, name: 'Poligonal A2', url: plano3 },
  { id: 4, name: 'Perfil Longitudinal A1', url: plano4 },
];

interface PdfUploadModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function PdfUploadModal({ isOpen, onClose }: PdfUploadModalProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-slate-900/80 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.95, opacity: 0 }}
            className="bg-[#f4f1ea] rounded-xl shadow-2xl w-full max-w-4xl h-[80vh] flex flex-col overflow-hidden border-2 border-[#a69670]"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="p-6 border-b border-[#a69670] flex items-center justify-between bg-[#dcd0b3]">
              <div>
                <h2 className="text-2xl font-bold text-[#3d3326] flex items-center gap-2">
                  <Compass className="w-6 h-6 text-[#736345]" /> Gestión de Planos
                </h2>
                <p className="text-[#59503d] text-sm mt-1 font-mono">Sube y gestiona tus archivos PDF de topografía.</p>
              </div>
              <button onClick={onClose} className="p-2 hover:bg-[#c9b996] rounded-sm text-[#59503d]">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Content Area */}
            <div className="flex-1 overflow-y-auto p-8 grid grid-cols-1 md:grid-cols-2 gap-8">
              {/* Upload Area */}
              <div>
                <h3 className="text-lg font-bold text-[#3d3326] mb-4">Subir Nuevo Plano</h3>
                <div className="border-2 border-dashed border-[#a69670] rounded-xl p-12 text-center hover:border-[#736345] transition-colors cursor-pointer bg-white">
                  <FileText className="w-16 h-16 text-[#736345] mx-auto mb-4" />
                  <p className="text-[#3d3326] font-bold">Arrastra tus planos PDF aquí</p>
                  <p className="text-[#59503d] text-sm mt-2">o haz clic para seleccionar</p>
                  <p className="text-[#736345] text-[10px] mt-4 font-mono font-bold uppercase">Formato soportado: PDF</p>
                </div>
              </div>

              {/* Plans Gallery */}
              <div>
                <h3 className="text-lg font-bold text-[#3d3326] mb-4">Planos Disponibles</h3>
                <div className="grid grid-cols-1 gap-4">
                  {PLANS.map(plan => (
                    <a 
                      key={plan.id} 
                      href={plan.url} 
                      target="_blank" 
                      rel="noopener noreferrer" 
                      className="p-4 bg-white border border-[#a69670] rounded-lg flex items-center gap-3 hover:border-[#736345] transition-colors shadow-sm"
                    >
                      <FileText className="w-8 h-8 text-[#736345]" />
                      <span className="text-[#3d3326] font-medium text-sm">{plan.name}</span>
                    </a>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
