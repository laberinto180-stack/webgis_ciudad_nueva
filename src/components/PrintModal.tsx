import { Printer, X, Map, Compass } from 'lucide-react';
import { GeoportalPlace, MapStyle } from '../types';
import { PLACES, CATEGORY_LABELS } from '../data';
import { getCategoryColor } from '../utils/iconHelper';

interface PrintModalProps {
  isOpen: boolean;
  onClose: () => void;
  activeCategories: Record<string, boolean>;
  mapStyle: MapStyle;
}

export default function PrintModal({ isOpen, onClose, activeCategories, mapStyle }: PrintModalProps) {
  if (!isOpen) return null;

  // Count active places to list in summary
  const activePlaces = PLACES.filter(p => activeCategories[p.category]);

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 bg-slate-900/95 backdrop-blur-sm flex items-center justify-center p-4 md:p-8 z-50 overflow-y-auto font-sans print:p-0 print:bg-white print:relative print:inset-auto">
      
      {/* Container */}
      <div className="bg-white text-slate-900 w-full max-w-4xl rounded-xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col h-[90vh] print:h-auto print:shadow-none print:border-0 print:rounded-none">
        
        {/* Header - Hidden in Print */}
        <div className="bg-slate-900 text-slate-100 px-6 py-4 flex items-center justify-between shrink-0 print:hidden">
          <div className="flex items-center gap-2.5">
            <Printer className="w-5 h-5 text-sky-400" />
            <div>
              <h2 className="text-sm font-bold">Generador de Plano de Catastro y Servicios</h2>
              <p className="text-xs text-slate-400">Configuración de impresión del mapa para el distrito de Ciudad Nueva</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold px-4 py-1.5 rounded-md flex items-center gap-1.5 cursor-pointer shadow transition-all hover:scale-[1.02]"
            >
              <Printer className="w-4 h-4" />
              <span>Imprimir / PDF</span>
            </button>
            <button
              onClick={onClose}
              className="text-slate-400 hover:text-white p-1 rounded transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Print Layout Area */}
        <div className="flex-1 overflow-y-auto p-8 flex flex-col justify-between bg-slate-50 border-b border-slate-200 print:bg-white print:p-0 print:overflow-visible">
          
          {/* Cartographic Frame */}
          <div className="border-[3px] border-slate-950 p-6 bg-white flex flex-col gap-6 relative min-h-[650px] print:border-[2px] print:p-4">
            
            {/* 1. Official Municipal Header */}
            <div className="flex items-center justify-between border-b-2 border-slate-900 pb-4">
              <div className="flex items-center gap-3">
                {/* Simulated Crest */}
                <div className="w-12 h-12 rounded-full border-2 border-slate-950 flex items-center justify-center bg-slate-50 font-bold text-xs text-slate-900">
                  MDCN
                </div>
                <div>
                  <h1 className="text-sm font-black tracking-wide text-slate-950">MUNICIPALIDAD DISTRITAL DE CIUDAD NUEVA</h1>
                  <p className="text-[10px] font-bold text-slate-600 uppercase tracking-wider">Subgerencia de Desarrollo Urbano, Catastro y SIG</p>
                </div>
              </div>
              <div className="text-right">
                <span className="text-[9px] font-extrabold bg-slate-900 text-white px-2 py-1 rounded">PLANO TEMÁTICO OFICIAL</span>
                <p className="text-[9px] text-slate-500 mt-1">SISTEMA CATASTRAL NACIONAL</p>
              </div>
            </div>

            {/* 2. Map Layout Graphic Area */}
            <div className="flex-1 border-2 border-slate-950 bg-slate-100 min-h-[300px] relative rounded overflow-hidden flex flex-col items-center justify-center">
              {/* Grid Background Pattern */}
              <div className="absolute inset-0 opacity-5 pointer-events-none" style={{ backgroundImage: 'radial-gradient(#000 1.5px, transparent 1.5px)', backgroundSize: '16px 16px' }}></div>
              
              {/* Compass Indicator */}
              <div className="absolute top-4 right-4 bg-white/90 border border-slate-950 p-2 rounded shadow flex flex-col items-center justify-center">
                <Compass className="w-8 h-8 text-slate-800 animate-spin-slow" />
                <span className="text-[9px] font-bold text-slate-900 mt-1">NORTE</span>
              </div>

              {/* Scale Indicator */}
              <div className="absolute bottom-4 left-4 bg-white/90 border border-slate-950 px-2 py-1.5 rounded text-[10px] font-bold text-slate-900 flex flex-col gap-1 shadow">
                <div>Escala Gráfica</div>
                <div className="flex items-center">
                  <div className="w-8 h-1.5 bg-slate-950"></div>
                  <div className="w-8 h-1.5 bg-white border border-slate-950"></div>
                  <span className="ml-1.5 font-bold">250 m</span>
                </div>
              </div>

              {/* Map Layout Mock Image */}
              <div className="text-center p-6 max-w-md">
                <Map className="w-12 h-12 text-slate-400 mx-auto mb-3" />
                <h3 className="text-sm font-bold text-slate-800">Vista del Mapa Catastral - Ciudad Nueva</h3>
                <p className="text-[11px] text-slate-500 mt-1.5 leading-relaxed">
                  Este espacio representa el recorte de las capas seleccionadas: <br />
                  <span className="font-semibold text-slate-700">
                    {Object.keys(CATEGORY_LABELS)
                      .filter(cat => activeCategories[cat])
                      .map(cat => CATEGORY_LABELS[cat].label)
                      .join(', ') || 'Ninguna capa seleccionada'}
                  </span>
                </p>
                <div className="mt-4 inline-flex items-center gap-1.5 text-[10px] bg-slate-200/60 px-2.5 py-1 rounded text-slate-600 font-semibold border border-slate-300">
                  <span>Modo de visualización:</span>
                  <span className="uppercase font-bold">{mapStyle}</span>
                </div>
              </div>
            </div>

            {/* 3. Bottom Information & Legend Grid */}
            <div className="grid grid-cols-3 gap-4 border-t-2 border-slate-900 pt-4 items-stretch">
              
              {/* Col 1: Legend (Leyenda) */}
              <div className="col-span-2 border-r border-slate-200 pr-4">
                <h4 className="text-[11px] font-bold text-slate-900 uppercase tracking-wider mb-2">Leyenda / Simbología</h4>
                <div className="grid grid-cols-2 gap-2 max-h-36 overflow-hidden">
                  {Object.keys(CATEGORY_LABELS).map((cat) => {
                    const isActive = activeCategories[cat];
                    const meta = CATEGORY_LABELS[cat];
                    return (
                      <div key={cat} className={`flex items-center gap-2 text-[10px] ${isActive ? 'opacity-100 font-medium' : 'opacity-40'}`}>
                        <span className="w-3.5 h-3.5 rounded-full flex items-center justify-center shrink-0 border border-slate-300" style={{ backgroundColor: getCategoryColor(cat) }}>
                          <span className="w-1.5 h-1.5 rounded-full bg-white"></span>
                        </span>
                        <span className="truncate">{meta.label}</span>
                        {isActive && <span className="text-[8px] bg-emerald-100 text-emerald-800 px-1 rounded font-bold">Activo</span>}
                      </div>
                    );
                  })}

                </div>
              </div>

              {/* Col 2: Metadata Box (Membrete de Plano) */}
              <div className="bg-slate-50 p-3 rounded border border-slate-300 flex flex-col justify-between text-[9px] leading-tight text-slate-800">
                <div className="space-y-1.5">
                  <div className="border-b border-slate-300 pb-1">
                    <span className="font-extrabold uppercase text-slate-500 block text-[8px]">Plano de Catastro</span>
                    <strong className="text-slate-950 text-[10px]">EQUIPAMIENTO URBANO</strong>
                  </div>
                  <div>
                    <span className="font-bold text-slate-500">Distrito:</span> Ciudad Nueva
                  </div>
                  <div>
                    <span className="font-bold text-slate-500">Provincia / Región:</span> Tacna / Tacna
                  </div>
                  <div>
                    <span className="font-bold text-slate-500">Proyección / Datum:</span> UTM WGS 84 Z19S
                  </div>
                  <div>
                    <span className="font-bold text-slate-500">Escala de Impresión:</span> 1:7,500
                  </div>
                </div>
                <div className="border-t border-slate-300 pt-1.5 mt-1.5 text-center font-extrabold text-slate-950 bg-slate-200 rounded">
                  PLANO N° G-01
                </div>
              </div>

            </div>

          </div>

          {/* Footer disclaimer inside layout */}
          <div className="text-center mt-3 text-[10px] text-slate-400 font-medium">
            © 2026 Oficina de SIG y Catastro, Municipalidad Distrital de Ciudad Nueva - Información de libre acceso para fines informativos de la ciudadanía.
          </div>

        </div>

      </div>
    </div>
  );
}
