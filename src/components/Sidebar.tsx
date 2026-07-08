import { useState } from 'react';
import { motion } from 'framer-motion';
import sencicoLogo from '../assets/images/sencico_logo_1783442743933.jpg';
import {
  MapPin,
  Search,
  Sliders,
  Ruler,
  Printer,
  Layers,
  X,
  Map,
  Lightbulb,
  Flower,
  Droplets,
  TreePine,
  Compass,
  CircleDot,
  Box,
  Construction,
  ShoppingBasket,
  School,
  Dumbbell,
  Flame,
  Landmark,
  Image as ImageIcon,
  FileText
} from 'lucide-react';
import { GeoportalPlace, MapStyle, MeasurementResult } from '../types';
import { PLACES, CATEGORY_LABELS } from '../data';

interface SidebarProps {
  activeCategories: Record<string, boolean>;
  onToggleCategory: (category: string) => void;
  selectedPlaceId: string | null;
  onSelectPlace: (placeId: string | null) => void;
  mapStyle: MapStyle;
  onChangeMapStyle: (style: MapStyle) => void;
  activeTool: 'medir_distancia' | 'medir_area' | 'coordenadas' | null;
  onChangeActiveTool: (tool: 'medir_distancia' | 'medir_area' | 'coordenadas' | null) => void;
  onResetMeasurement: () => void;
  measurementResult: MeasurementResult;
  onLocateMe: () => void;
  onOpenPrint: () => void;
  onOpenPhotoUpload: () => void;
  onOpenPdfUpload: () => void;
}

export default function Sidebar({
  activeCategories,
  onToggleCategory,
  selectedPlaceId,
  onSelectPlace,
  mapStyle,
  onChangeMapStyle,
  activeTool,
  onChangeActiveTool,
  onResetMeasurement,
  measurementResult,
  onLocateMe,
  onOpenPrint,
  onOpenPhotoUpload,
  onOpenPdfUpload
}: SidebarProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [showMapStyleMenu, setShowMapStyleMenu] = useState(false);

  // Filter places based on search
  const filteredPlaces = searchQuery.trim() === ''
    ? []
    : PLACES.filter(place =>
        place.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        place.address.toLowerCase().includes(searchQuery.toLowerCase()) ||
        place.category.toLowerCase().includes(searchQuery.toLowerCase())
      );

  // Helper to get React Lucide Icon for categories
  const renderCategoryIcon = (category: string) => {
    switch (category) {
      case 'poste': return <Lightbulb className="w-4 h-4" style={{ color: '#eab308' }} />;
      case 'jardinera': return <Flower className="w-4 h-4" style={{ color: '#10b981' }} />;
      case 'grifo': return <Droplets className="w-4 h-4" style={{ color: '#3b82f6' }} />;
      case 'arbol': return <TreePine className="w-4 h-4" style={{ color: '#22c55e' }} />;
      case 'senal': return <Compass className="w-4 h-4" style={{ color: '#f97316' }} />;
      case 'buzon': return <CircleDot className="w-4 h-4" style={{ color: '#8b5cf6' }} />;
      case 'caja': return <Box className="w-4 h-4" style={{ color: '#64748b' }} />;
      case 'lugares-interes': return <MapPin className="w-4 h-4" style={{ color: '#ec4899' }} />;
      case 'nuevos-levantamientos': return <Construction className="w-4 h-4" style={{ color: '#f59e0b' }} />;
      case 'colegio': return <School className="w-4 h-4" style={{ color: '#3b82f6' }} />;
      case 'mercados': return <ShoppingBasket className="w-4 h-4" style={{ color: '#10b981' }} />;
      case 'deporte': return <Dumbbell className="w-4 h-4" style={{ color: '#84cc16' }} />;
      case 'plaza': return <MapPin className="w-4 h-4" style={{ color: '#8b5cf6' }} />;
      case 'bombero': return <Flame className="w-4 h-4" style={{ color: '#dc2626' }} />;
      case 'banco': return <Landmark className="w-4 h-4" style={{ color: '#6366f1' }} />;
      default: return <MapPin className="w-4 h-4" />;
    }
  };

  return (
    <motion.div
      initial={{ x: -384, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
      className="w-full md:w-96 bg-white text-slate-800 flex flex-col h-full border-r border-slate-200 shadow-xl z-20"
    >
      
      {/* 1. Sidebar Header */}
      <div className="p-5 border-b border-slate-100 bg-slate-50 flex items-center gap-4">
        <div className="p-1">
          <img src={sencicoLogo} alt="SENCICO" className="w-20 h-20 object-contain" />
        </div>
        <div>
          <h1 className="text-sm font-bold tracking-wider text-slate-900 uppercase">WEBGIS CIUDAD NUEVA</h1>
          <h2 className="text-xs text-slate-500 font-medium">Ciudad Nueva - Tacna</h2>
        </div>
      </div>

      {/* 2. Interactive Search Area */}
      <div className="p-4 border-b border-slate-100 bg-white relative">
        <div className="relative">
          <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Buscar lugar, colegio, parque..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-slate-50 border border-slate-200 rounded-lg pl-9 pr-8 py-2 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-emerald-600 focus:border-emerald-600 transition-all"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Search Results Dropdown */}
        {filteredPlaces.length > 0 && (
          <div className="absolute left-4 right-4 mt-2 bg-white rounded-lg border border-slate-200 shadow-xl max-h-60 overflow-y-auto z-50">
            {filteredPlaces.map((place) => (
              <button
                key={place.id}
                onClick={() => {
                  onSelectPlace(place.id);
                  setSearchQuery('');
                }}
                className="w-full text-left px-3.5 py-2.5 hover:bg-slate-50 border-b border-slate-100 last:border-0 flex items-start gap-2.5 transition-colors"
              >
                <div className="mt-0.5 shrink-0">
                  {renderCategoryIcon(place.category)}
                </div>
                <div>
                  <h4 className="text-xs font-semibold text-slate-900">{place.name}</h4>
                  <p className="text-[10px] text-slate-500 truncate">{place.address}</p>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* 3. Main Scrollable Content */}
      <div className="flex-1 overflow-y-auto p-4 space-y-5 custom-scrollbar">

        {/* Seccion: Capas del Territorio */}
        <div>
          <div className="text-[10px] uppercase font-bold tracking-wider text-emerald-700/90 mb-3 flex items-center gap-1.5">
            <Layers className="w-3.5 h-3.5" /> Capas de Información
          </div>

          <div className="space-y-4">
            {/* Grupo: Proyecto Topo */}
            <div className="bg-slate-50 rounded-lg border border-slate-100 p-3 space-y-2">
              <h3 className="text-xs font-bold text-slate-800 flex items-center gap-1.5 mb-2.5 border-b border-slate-100 pb-1.5">
                <Lightbulb className="w-3.5 h-3.5 text-emerald-600" /> Proyecto Topo
              </h3>
              
              <div className="grid grid-cols-1 gap-1.5">
                {['poste', 'jardinera', 'grifo', 'arbol', 'senal', 'buzon', 'caja'].map((cat) => (
                  <label
                    key={cat}
                    className="flex items-center justify-between text-xs py-1 px-1.5 rounded-md hover:bg-slate-100 cursor-pointer transition-colors"
                  >
                    <div className="flex items-center gap-2 text-slate-700">
                      {renderCategoryIcon(cat)}
                      <span>{CATEGORY_LABELS[cat].label}</span>
                    </div>
                    <input
                      type="checkbox"
                      checked={activeCategories[cat] || false}
                      onChange={() => onToggleCategory(cat)}
                      className="rounded border-slate-300 text-emerald-600 bg-white focus:ring-0 focus:ring-offset-0 h-4 w-4 accent-emerald-600 cursor-pointer"
                    />
                  </label>
                ))}
              </div>
            </div>

            {/* Grupo: Servicios y Lugares */}
            <div className="bg-slate-50 rounded-lg border border-slate-100 p-3 space-y-2">
              <h3 className="text-xs font-bold text-slate-800 flex items-center gap-1.5 mb-2.5 border-b border-slate-100 pb-1.5">
                <MapPin className="w-3.5 h-3.5 text-emerald-600" /> Servicios y Lugares
              </h3>
              
              <div className="grid grid-cols-1 gap-1.5">
                {['lugares-interes', 'colegio', 'mercados', 'deporte', 'plaza', 'bombero', 'banco'].map((cat) => (
                  <label
                    key={cat}
                    className="flex items-center justify-between text-xs py-1 px-1.5 rounded-md hover:bg-slate-100 cursor-pointer transition-colors"
                  >
                    <div className="flex items-center gap-2 text-slate-700">
                      {renderCategoryIcon(cat)}
                      <span>{CATEGORY_LABELS[cat].label}</span>
                    </div>
                    <input
                      type="checkbox"
                      checked={activeCategories[cat] || false}
                      onChange={() => onToggleCategory(cat)}
                      className="rounded border-slate-300 text-emerald-600 bg-white focus:ring-0 focus:ring-offset-0 h-4 w-4 accent-emerald-600 cursor-pointer"
                    />
                  </label>
                ))}
              </div>
            </div>
          </div>
        </div>




        {/* Seccion: Herramientas SIG */}
        <div>
          <div className="text-[10px] uppercase font-bold tracking-wider text-orange-400/90 mb-3 flex items-center gap-1.5">
            <Sliders className="w-3.5 h-3.5" /> Herramientas SIG
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => onChangeActiveTool(activeTool === 'medir_distancia' ? null : 'medir_distancia')}
              className={`flex flex-col items-center justify-center p-3 rounded-lg border text-center transition-all cursor-pointer ${
                activeTool === 'medir_distancia'
                  ? 'bg-orange-600/25 border-orange-500 text-orange-400 font-bold scale-[0.98]'
                  : 'bg-slate-800/40 border-slate-700/60 text-slate-300 hover:bg-slate-800 hover:border-slate-600'
              }`}
            >
              <Ruler className="w-5 h-5 mb-1.5" />
              <span className="text-[11px]">Medir Distancia</span>
            </button>

            <button
              onClick={() => onChangeActiveTool(activeTool === 'medir_area' ? null : 'medir_area')}
              className={`flex flex-col items-center justify-center p-3 rounded-lg border text-center transition-all cursor-pointer ${
                activeTool === 'medir_area'
                  ? 'bg-orange-600/25 border-orange-500 text-orange-400 font-bold scale-[0.98]'
                  : 'bg-slate-800/40 border-slate-700/60 text-slate-300 hover:bg-slate-800 hover:border-slate-600'
              }`}
            >
              <svg className="w-5 h-5 mb-1.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 5a1 1 0 011-1h14a1 1 0 011 1v14a1 1 0 01-1 1H5a1 1 0 01-1-1V5z" />
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 9h6v6H9V9z" />
              </svg>
              <span className="text-[11px]">Medir Área</span>
            </button>

            <button
              onClick={() => onChangeActiveTool(activeTool === 'coordenadas' ? null : 'coordenadas')}
              className={`flex flex-col items-center justify-center p-3 rounded-lg border text-center transition-all cursor-pointer ${
                activeTool === 'coordenadas'
                  ? 'bg-sky-600/25 border-sky-500 text-sky-400 font-bold scale-[0.98]'
                  : 'bg-slate-800/40 border-slate-700/60 text-slate-300 hover:bg-slate-800 hover:border-slate-600'
              }`}
            >
              <Compass className="w-5 h-5 mb-1.5" />
              <span className="text-[11px]">Coordenadas</span>
            </button>
          </div>

          <div className="mt-2 grid grid-cols-2 gap-2">
            <button
              onClick={onLocateMe}
              className="flex items-center justify-center gap-2 p-2 rounded-lg bg-sky-600 hover:bg-sky-500 transition-colors text-white text-[11px] font-semibold cursor-pointer shadow"
            >
              <svg className="w-3.5 h-3.5 animate-pulse" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
              </svg>
              <span>Mi Ubicación</span>
            </button>

            <button
              onClick={onOpenPrint}
              className="flex items-center justify-center gap-2 p-2.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-[11px] font-semibold transition-all hover:scale-[1.02] cursor-pointer shadow-sm border border-zinc-700/50"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Imprimir / Exportar</span>
            </button>
            <button
              onClick={onOpenPhotoUpload}
              className="flex items-center justify-center gap-2 p-2.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-[11px] font-semibold transition-all hover:scale-[1.02] cursor-pointer shadow-sm border border-zinc-700/50"
            >
              <ImageIcon className="w-3.5 h-3.5" />
              <span>Fotos</span>
            </button>
            <button
              onClick={onOpenPdfUpload}
              className="flex items-center justify-center gap-2 p-2.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-[11px] font-semibold transition-all hover:scale-[1.02] cursor-pointer shadow-sm border border-zinc-700/50"
            >
              <FileText className="w-3.5 h-3.5" />
              <span>Planos</span>
            </button>
          </div>
        </div>

      </div>

      {/* 4. Map Style Selector Overlay/Footer */}
      <div className="p-4 border-t border-slate-800 bg-slate-950/30 relative">
        <button
          onClick={() => setShowMapStyleMenu(!showMapStyleMenu)}
          className="w-full flex items-center justify-between px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg text-xs transition-colors cursor-pointer border border-slate-700/60"
        >
          <div className="flex items-center gap-2">
            <Map className="w-4 h-4 text-sky-400" />
            <span>Mapa Base: {mapStyle === 'osm' ? 'OpenStreetMap' : mapStyle === 'satellite' ? 'Satélite Esri' : mapStyle === 'dark' ? 'Modo Oscuro' : 'Físico / Topográfico'}</span>
          </div>
          <svg className={`w-3.5 h-3.5 transition-transform duration-200 ${showMapStyleMenu ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
            <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
          </svg>
        </button>

        {showMapStyleMenu && (
          <div className="absolute bottom-16 left-4 right-4 bg-slate-800 border border-slate-700 rounded-lg shadow-2xl overflow-hidden z-30">
            {[
              { id: 'osm', label: 'OpenStreetMap (Estándar)', desc: 'Callejero detallado para movilidad urbana' },
              { id: 'satellite', label: 'Imagen de Satélite', desc: 'Fotografía aérea de alta resolución de Esri' },
              { id: 'orthomosaic', label: 'Ortomosaico', desc: 'Fotografía aérea ortorrectificada' },
              { id: 'dark', label: 'Modo Oscuro (CartoDB)', desc: 'Mapa oscuro perfecto para resaltar datos SIG' },
              { id: 'terrain', label: 'Físico / Topográfico', desc: 'Detalles de elevación y relieve del terreno' },
              { id: 'topography', label: 'Topografía Especializada', desc: 'Curvas de nivel y relieve detallado' }
            ].map((style) => (
              <button
                key={style.id}
                onClick={() => {
                  onChangeMapStyle(style.id as MapStyle);
                  setShowMapStyleMenu(false);
                }}
                className={`w-full text-left px-3.5 py-2.5 border-b border-slate-700/40 last:border-0 hover:bg-slate-700/60 transition-colors flex flex-col ${
                  mapStyle === style.id ? 'bg-sky-600/15 border-l-4 border-l-sky-500' : ''
                }`}
              >
                <span className="text-xs font-semibold text-white">{style.label}</span>
                <span className="text-[10px] text-slate-400 mt-0.5">{style.desc}</span>
              </button>
            ))}
          </div>
        )}
      </div>
    </motion.div>
  );
}
