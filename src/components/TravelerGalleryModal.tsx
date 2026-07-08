import { useState, useRef } from 'react';
import { X, Upload, MapPin, Heart, Calendar, User, Compass } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

import topo1 from '../assets/images/topo_1.jpeg';
import topo2 from '../assets/images/topo_2.jpeg';
import topo3 from '../assets/images/topo_3.jpeg';
import topo4 from '../assets/images/topo_4.jpeg';
import topo5 from '../assets/images/topo_5.jpeg';
import topo6 from '../assets/images/topo_6.jpeg';
import topo7 from '../assets/images/topo_7.jpeg';
import topo8 from '../assets/images/topo_8.jpeg';
import topo9 from '../assets/images/topo_9.jpeg';

interface Photo {
  id: string;
  location: string;
  title: string;
  description: string;
  author: string;
  date: string;
  likes: number;
  imageUrl: string;
}

const MOCK_PHOTOS: Photo[] = [
  { id: '1', location: 'TACNA', title: 'Equipo de Topografía 1', description: 'Registro de equipo en campo.', author: 'Admin', date: '2026-04-06', likes: 120, imageUrl: topo1 },
  { id: '2', location: 'TACNA', title: 'Equipo de Topografía 2', description: 'Registro de equipo en campo.', author: 'Admin', date: '2026-04-13', likes: 130, imageUrl: topo2 },
  { id: '3', location: 'TACNA', title: 'Equipo de Topografía 3', description: 'Registro de equipo en campo.', author: 'Admin', date: '2026-04-13', likes: 110, imageUrl: topo3 },
  { id: '4', location: 'TACNA', title: 'Equipo de Topografía 4', description: 'Registro de equipo en campo.', author: 'Admin', date: '2026-04-14', likes: 100, imageUrl: topo4 },
  { id: '5', location: 'TACNA', title: 'Equipo de Topografía 5', description: 'Registro de equipo en campo.', author: 'Admin', date: '2026-04-14', likes: 90, imageUrl: topo5 },
  { id: '6', location: 'TACNA', title: 'Equipo de Topografía 6', description: 'Registro de equipo en campo.', author: 'Admin', date: '2026-04-14', likes: 80, imageUrl: topo6 },
  { id: '7', location: 'TACNA', title: 'Equipo de Topografía 7', description: 'Registro de equipo en campo.', author: 'Admin', date: '2026-05-02', likes: 70, imageUrl: topo7 },
  { id: '8', location: 'TACNA', title: 'Equipo de Topografía 8', description: 'Registro de equipo en campo.', author: 'Admin', date: '2026-05-02', likes: 60, imageUrl: topo8 },
  { id: '9', location: 'TACNA', title: 'Equipo de Topografía 9', description: 'Registro de equipo en campo.', author: 'Admin', date: '2026-05-07', likes: 50, imageUrl: topo9 },
];

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

export default function TravelerGalleryModal({ isOpen, onClose }: Props) {
  const [selectedPhoto, setSelectedPhoto] = useState<Photo | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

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
            className="bg-[#f4f1ea] rounded-xl shadow-2xl w-full max-w-5xl h-[80vh] flex flex-col overflow-hidden border-2 border-[#a69670]"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="p-6 border-b border-[#a69670] flex items-center justify-between bg-[#dcd0b3]">
              <div>
                <h2 className="text-2xl font-bold text-[#3d3326] flex items-center gap-2">
                  <Compass className="w-6 h-6 text-[#736345]" /> Galería Fotográfica de los Visitantes
                </h2>
                <p className="text-[#59503d] text-sm mt-1 font-mono">Imágenes técnicas y de campo capturadas en terreno.</p>
              </div>
              <div className="flex items-center gap-3">
                <input type="file" ref={fileInputRef} className="hidden" accept="image/*" />
                <button 
                  onClick={() => fileInputRef.current?.click()}
                  className="bg-[#59503d] text-[#f4f1ea] px-4 py-2 rounded-sm text-sm font-bold flex items-center gap-2 hover:bg-[#3d3326] transition-colors uppercase tracking-wider"
                >
                  <Upload className="w-4 h-4" /> Compartir mi Foto
                </button>
                <button onClick={onClose} className="p-2 hover:bg-[#c9b996] rounded-sm text-[#59503d]">
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Filters */}
            <div className="px-6 py-4 border-b border-[#c9b996] bg-[#eaddc4]">
              <button
                className="px-4 py-1 rounded-sm text-xs font-bold whitespace-nowrap uppercase bg-[#736345] text-[#f4f1ea]"
              >
                Todas las Fotos
              </button>
            </div>

            {/* Grid */}
            <div className="flex-1 overflow-y-auto p-6 grid grid-cols-1 md:grid-cols-3 gap-6">
              {MOCK_PHOTOS.map((photo) => (
                <div 
                  key={photo.id} 
                  className="border border-[#a69670] rounded-sm overflow-hidden bg-white shadow-md cursor-pointer hover:border-[#736345] transition-colors"
                  onClick={() => setSelectedPhoto(photo)}
                >
                  <div className="relative h-64 border-b border-[#a69670]">
                    <img src={photo.imageUrl} alt={photo.title} className="w-full h-full object-cover" />
                    <div className="absolute top-2 left-2 bg-[#3d3326]/90 text-[#f4f1ea] text-[10px] px-2 py-1 flex items-center gap-1 font-mono">
                      <MapPin className="w-3 h-3" /> {photo.location}
                    </div>
                    <div className="absolute bottom-2 right-2 bg-[#f4f1ea]/90 text-[#3d3326] text-xs px-2 py-1 flex items-center gap-1 font-bold shadow-sm">
                      <Heart className="w-3 h-3 text-[#736345] fill-[#736345]" /> {photo.likes}
                    </div>
                  </div>
                  <div className="p-4 bg-[#f9f7f2]">
                    <h3 className="font-bold text-[#3d3326] text-sm uppercase">{photo.title}</h3>
                    <p className="text-[#59503d] text-xs mt-1 line-clamp-2 font-mono">{photo.description}</p>
                    <div className="mt-4 flex items-center justify-between text-[#736345] text-[10px] font-bold">
                      <div className="flex items-center gap-1">
                        <User className="w-3 h-3" /> {photo.author}
                      </div>
                      <div className="flex items-center gap-1">
                        <Calendar className="w-3 h-3" /> {photo.date}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        </motion.div>
      )}

      {/* Photo Preview Modal */}
      <AnimatePresence>
        {selectedPhoto && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/90 z-[60] flex items-center justify-center p-4"
            onClick={() => setSelectedPhoto(null)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="relative max-w-4xl w-full"
              onClick={(e) => e.stopPropagation()}
            >
              <button 
                onClick={() => setSelectedPhoto(null)} 
                className="absolute -top-12 right-0 text-white hover:text-gray-300"
              >
                <X className="w-8 h-8" />
              </button>
              <img 
                src={selectedPhoto.imageUrl} 
                alt={selectedPhoto.title} 
                className="w-full h-auto max-h-[80vh] object-contain rounded-lg shadow-2xl" 
              />
              <div className="mt-4 text-white">
                <h3 className="text-xl font-bold">{selectedPhoto.title}</h3>
                <p className="text-gray-300 mt-2">{selectedPhoto.description}</p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </AnimatePresence>
  );
}