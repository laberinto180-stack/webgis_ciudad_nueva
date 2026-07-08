import { useState, useCallback } from 'react';
import { GeoportalPlace, MapStyle, MeasurementResult } from './types';
import Sidebar from './components/Sidebar';
import MapContainer from './components/MapContainer';
import PrintModal from './components/PrintModal';
import PhotoUploadModal from './components/PhotoUploadModal';
import PdfUploadModal from './components/PdfUploadModal';
import TravelerGalleryModal from './components/TravelerGalleryModal';
import { X, Info, Check, ShieldAlert, MapPin } from 'lucide-react';

export default function App() {
  // 1. Core Geoportal States
  const [activeCategories, setActiveCategories] = useState<Record<string, boolean>>({
    poste: true,
    jardinera: true,
    grifo: true,
    arbol: true,
    senal: true,
    buzon: true,
    caja: true,
    'lugares-interes': true,
    'nuevos-levantamientos': true,
    'colegio': true,
    'mercados': true,
    'deporte': true,
  });

  const [selectedPlaceId, setSelectedPlaceId] = useState<string | null>(null);
  const [mapStyle, setMapStyle] = useState<MapStyle>('osm');
  
  // SIG Tools States
  const [activeTool, setActiveTool] = useState<'medir_distancia' | 'medir_area' | null>(null);
  const [measurementResult, setMeasurementResult] = useState<MeasurementResult>({
    type: null,
    points: [],
    value: 0
  });

  // Geolocation & Printer States
  const [myLocation, setMyLocation] = useState<[number, number] | null>(null);
  const [toastMessage, setToastMessage] = useState<{ text: string; type: 'success' | 'info' | 'error' } | null>({
    text: 'Bienvenido al Geoportal de Ciudad Nueva. Puedes consultar capas urbanas y usar herramientas SIG.',
    type: 'info'
  });
  const [isPrintOpen, setIsPrintOpen] = useState(false);
  const [isPhotoUploadOpen, setIsPhotoUploadOpen] = useState(false);
  const [isPdfUploadOpen, setIsPdfUploadOpen] = useState(false);
  const [isTravelerGalleryOpen, setIsTravelerGalleryOpen] = useState(false);

  // 2. Callbacks / Event Handlers
  const handleToggleCategory = useCallback((category: string) => {
    setActiveCategories(prev => ({
      ...prev,
      [category]: !prev[category]
    }));
  }, []);

  const handleSelectPlace = useCallback((placeId: string | null) => {
    setSelectedPlaceId(placeId);
  }, []);

  const handleChangeMapStyle = useCallback((style: MapStyle) => {
    setMapStyle(style);
  }, []);

  const handleChangeActiveTool = useCallback((tool: 'medir_distancia' | 'medir_area' | null) => {
    setActiveTool(tool);
    // Reset points on tool change
    setMeasurementResult({
      type: tool === 'medir_distancia' ? 'distance' : tool === 'medir_area' ? 'area' : null,
      points: [],
      value: 0
    });

    if (tool) {
      setToastMessage({
        text: `Herramienta de medición activada. Haz clic en el mapa para iniciar.`,
        type: 'info'
      });
    } else {
      setToastMessage(null);
    }
  }, []);

  const handleMeasurementUpdate = useCallback((result: MeasurementResult) => {
    setMeasurementResult(result);
  }, []);

  const handleResetMeasurement = useCallback(() => {
    setMeasurementResult(prev => ({
      ...prev,
      points: [],
      value: 0
    }));
  }, []);

  // Geolocation trigger
  const handleLocateMe = useCallback(() => {
    if (!navigator.geolocation) {
      setToastMessage({
        text: 'La geolocalización no es compatible con tu navegador.',
        type: 'error'
      });
      return;
    }

    setToastMessage({
      text: 'Buscando tu posición actual en Tacna...',
      type: 'info'
    });

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const coords: [number, number] = [position.coords.latitude, position.coords.longitude];
        setMyLocation(coords);
        setToastMessage({
          text: 'Ubicación encontrada e integrada con éxito en el mapa.',
          type: 'success'
        });
      },
      (error) => {
        console.error('Error obteniendo ubicación:', error);
        // Fallback or friendly error
        setToastMessage({
          text: 'Permiso de ubicación denegado o señal débil. Por favor activa GPS.',
          type: 'error'
        });
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  }, []);

  const handleMyLocationFound = useCallback((coords: [number, number]) => {
    setMyLocation(coords);
  }, []);

  return (
    <div className="flex flex-col h-screen w-screen overflow-hidden bg-white text-slate-900 font-sans relative">
      
      {/* Header / Navbar */}
      <header className="bg-[#1a3a30] text-white p-4 flex items-center justify-between z-40">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-emerald-600 flex items-center justify-center">
            <MapPin className="w-4 h-4 text-white" />
          </div>
          <div>
            <h1 className="font-bold text-lg leading-tight">SENCICO</h1>
            <p className="text-[10px] uppercase tracking-widest text-emerald-100">TOPOGRAFIA Y GEODESIA</p>
          </div>
        </div>
        <nav className="flex items-center gap-6 text-sm font-medium">
          <a href="#" className="hover:text-emerald-300">EXPLORAR DESTINOS</a>
          <button onClick={() => setIsPdfUploadOpen(true)} className="hover:text-emerald-300">PLANOS</button>
          <button onClick={() => setIsTravelerGalleryOpen(true)} className="hover:text-emerald-300">GALERÍA DE FOTOS</button>
        </nav>
        <div className="bg-[#2a4a40] px-4 py-2 rounded-full text-xs flex items-center gap-2 border border-emerald-800">
          <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
          MAPA LIBRE ACTIVADO
        </div>
      </header>
      
      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar: Layer management, tool switches, metrics, and search */}
        <Sidebar
          activeCategories={activeCategories}
          onToggleCategory={handleToggleCategory}
          selectedPlaceId={selectedPlaceId}
          onSelectPlace={handleSelectPlace}
          mapStyle={mapStyle}
          onChangeMapStyle={handleChangeMapStyle}
          activeTool={activeTool}
          onChangeActiveTool={handleChangeActiveTool}
          onResetMeasurement={handleResetMeasurement}
          measurementResult={measurementResult}
          onLocateMe={handleLocateMe}
          onOpenPrint={() => setIsPrintOpen(true)}
          onOpenPhotoUpload={() => setIsPhotoUploadOpen(true)}
          onOpenPdfUpload={() => setIsPdfUploadOpen(true)}
        />
        
        {/* Main Map View Area */}
        <div className="flex-1 h-full relative flex flex-col">
          
          {/* Toast Notification/Information Header */}
          {toastMessage && (
            <div className="absolute top-4 left-4 right-4 md:left-6 md:right-auto md:max-w-md bg-slate-900/90 backdrop-blur-md p-3.5 rounded-xl shadow-2xl border border-slate-800 flex items-start gap-3 z-30 animate-fade-in">
              <div className="shrink-0 mt-0.5">
                {toastMessage.type === 'success' ? (
                  <div className="bg-emerald-500/10 p-1.5 rounded-lg text-emerald-400">
                    <Check className="w-4 h-4" />
                  </div>
                ) : toastMessage.type === 'error' ? (
                  <div className="bg-rose-500/10 p-1.5 rounded-lg text-rose-400">
                    <ShieldAlert className="w-4 h-4" />
                  </div>
                ) : (
                  <div className="bg-sky-500/10 p-1.5 rounded-lg text-sky-400">
                    <Info className="w-4 h-4" />
                  </div>
                )}
              </div>
              <div className="flex-1">
                <p className="text-[11px] font-medium leading-relaxed text-slate-200">
                  {toastMessage.text}
                </p>
              </div>
              <button
                onClick={() => setToastMessage(null)}
                className="text-slate-400 hover:text-white transition-colors shrink-0 p-1 rounded hover:bg-slate-800"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {/* The Leaflet Map Instance */}
          <MapContainer
            activeCategories={activeCategories}
            selectedPlaceId={selectedPlaceId}
            onSelectPlace={handleSelectPlace}
            mapStyle={mapStyle}
            activeTool={activeTool}
            onMeasurementUpdate={handleMeasurementUpdate}
            measurementResult={measurementResult}
            onResetMeasurement={handleResetMeasurement}
            myLocation={myLocation}
            onMyLocationFound={handleMyLocationFound}
          />

          {/* Interactive Bottom Help Bar */}
          <div className="absolute bottom-4 left-4 bg-slate-950/80 backdrop-blur-sm border border-slate-800/80 px-3.5 py-2 rounded-lg z-20 text-[11px] text-slate-300 font-medium flex items-center gap-2 shadow">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            <span>SIG Servidores en línea | Ciudad Nueva, Tacna</span>
          </div>

        </div>
      </div>

      {/* Cartographic Print Template Modal */}
      <PrintModal
        isOpen={isPrintOpen}
        onClose={() => setIsPrintOpen(false)}
        activeCategories={activeCategories}
        mapStyle={mapStyle}
      />

      <PhotoUploadModal
        isOpen={isPhotoUploadOpen}
        onClose={() => setIsPhotoUploadOpen(false)}
      />

      <PdfUploadModal
        isOpen={isPdfUploadOpen}
        onClose={() => setIsPdfUploadOpen(false)}
      />

      <TravelerGalleryModal
        isOpen={isTravelerGalleryOpen}
        onClose={() => setIsTravelerGalleryOpen(false)}
      />
    </div>
  );
}
