import { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import { GeoportalPlace, MapStyle, MeasurementResult } from '../types';
import { PLACES, CATEGORY_LABELS } from '../data';
import { getSvgIconMarkup, getCategoryColor } from '../utils/iconHelper';
import { latLonToUTM19S } from '../utils/geodesy';

interface MapContainerProps {
  activeCategories: Record<string, boolean>;
  selectedPlaceId: string | null;
  onSelectPlace: (placeId: string | null) => void;
  mapStyle: MapStyle;
  activeTool: 'medir_distancia' | 'medir_area' | 'coordenadas' | null;
  onMeasurementUpdate: (result: MeasurementResult) => void;
  measurementResult: MeasurementResult;
  onResetMeasurement: () => void;
  myLocation: [number, number] | null;
  onMyLocationFound: (coords: [number, number]) => void;
}

// Bounding box / coordinates of Ciudad Nueva, Tacna
const CENTER_LAT_LNG: [number, number] = [-17.989, -70.223];
const DEFAULT_ZOOM = 15;

export default function MapContainer({
  activeCategories,
  selectedPlaceId,
  onSelectPlace,
  mapStyle,
  activeTool,
  onMeasurementUpdate,
  measurementResult,
  onResetMeasurement,
  myLocation,
  onMyLocationFound
}: MapContainerProps) {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);

  // Layer groups for markers, measurements
  const markersLayerRef = useRef<L.LayerGroup | null>(null);
  const measurementLayerRef = useRef<L.FeatureGroup | null>(null);
  const myLocationLayerRef = useRef<L.LayerGroup | null>(null);

  // Map tile layers refs
  const tileLayerRef = useRef<L.TileLayer | null>(null);

  // Maintain active markers map to trigger popups programmatically
  const placeMarkersMapRef = useRef<Record<string, L.Marker>>({});

  // 1. Initialize Map
  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return;

    // Create Leaflet Map
    const map = L.map(mapContainerRef.current, {
      center: CENTER_LAT_LNG,
      zoom: DEFAULT_ZOOM,
      zoomControl: false, // Custom placed zoom control below
      minZoom: 13,
      maxZoom: 20
    });

    mapRef.current = map;

    // Add scale control
    L.control.scale({ position: 'bottomright', imperial: false }).addTo(map);

    // Add custom zoom control in top-right
    L.control.zoom({ position: 'topright' }).addTo(map);

    // Initialize layer groups
    markersLayerRef.current = L.layerGroup().addTo(map);
    measurementLayerRef.current = L.featureGroup().addTo(map);
    myLocationLayerRef.current = L.layerGroup().addTo(map);

    // Cleanup on unmount
    return () => {
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, []);

  // 2. Map Style Switcher (TileLayer)
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    if (tileLayerRef.current) {
      tileLayerRef.current.remove();
    }

    let tileUrl = 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png';
    let attribution = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>';
    let maxZoom = 19;

    switch (mapStyle) {
      case 'satellite':
        tileUrl = 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}';
        attribution = 'Tiles &copy; Esri &mdash; Source: Esri, i-cubed, USDA, USGS, AEX, GeoEye, Getmapping, Aerogrid, IGN, IGP, UPR-EGP, and the GIS User Community';
        maxZoom = 20;
        break;
      case 'orthomosaic':
        tileUrl = 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}';
        attribution = 'Tiles &copy; Esri &mdash; Source: Esri, i-cubed, USDA, USGS, AEX, GeoEye, Getmapping, Aerogrid, IGN, IGP, UPR-EGP, and the GIS User Community';
        maxZoom = 20;
        break;
      case 'dark':
        tileUrl = 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png';
        attribution = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>';
        maxZoom = 20;
        break;
      case 'terrain':
      case 'topography':
        tileUrl = 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}';
        attribution = 'Tiles &copy; Esri &mdash; Esri, DeLorme, NAVTEQ, TomTom, Intermap, iPC, USGS, FAO, NPS, NRCAN, GeoBase, Kadaster NL, Ordnance Survey, Esri Japan, METI, Esri China (Hong Kong), and the GIS User Community';
        maxZoom = 20;
        break;
      default: // osm
        tileUrl = 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png';
        attribution = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>';
        break;
    }

    tileLayerRef.current = L.tileLayer(tileUrl, {
      attribution,
      maxZoom
    }).addTo(map);
  }, [mapStyle]);

  // 4. Render Places (Mercados, Salud, Colegios, etc.)
  useEffect(() => {
    const map = mapRef.current;
    const markersLayer = markersLayerRef.current;
    if (!map || !markersLayer) return;

    markersLayer.clearLayers();
    placeMarkersMapRef.current = {};

    PLACES.forEach((place) => {
      // Check if place category is checked/active
      if (!activeCategories[place.category]) return;

      const color = getCategoryColor(place.category);
      const svgIcon = getSvgIconMarkup(place.category);

      const customIcon = L.divIcon({
        html: `
          <div class="relative group">
            <div class="flex items-center justify-center w-8 h-8 rounded-full shadow-lg text-white border-2 border-white transition-all duration-300 hover:scale-110" style="background-color: ${color}">
              ${svgIcon}
            </div>
            <!-- Pulse element for selected place -->
            ${selectedPlaceId === place.id ? `
              <div class="absolute -inset-1.5 rounded-full animate-ping opacity-35" style="border: 3px solid ${color}"></div>
            ` : ''}
          </div>
        `,
        className: 'custom-place-marker',
        iconSize: [32, 32],
        iconAnchor: [16, 16],
        popupAnchor: [0, -16]
      });

      const marker = L.marker(place.coordinates, { icon: customIcon });

      // Build modern, gorgeous HTML popup
      const popupContent = `
        <div class="font-sans w-64 text-slate-800 p-1">
          <div class="flex items-center gap-1.5 mb-2">
            <span class="w-2.5 h-2.5 rounded-full inline-block" style="background-color: ${color}"></span>
            <span class="text-xs font-semibold tracking-wide uppercase text-slate-500">${(CATEGORY_LABELS[place.category]?.label || place.category).toUpperCase()}</span>
          </div>
          <h3 class="text-sm font-bold text-slate-950 mb-1 leading-tight">${place.name}</h3>
          <p class="text-xs text-slate-600 mb-2 flex items-start gap-1">
            <svg class="w-3.5 h-3.5 shrink-0 mt-0.5 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"/><path stroke-linecap="round" stroke-linejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"/></svg>
            ${place.address}
          </p>
          <div class="bg-slate-50 rounded p-2 text-[11px] leading-normal text-slate-600 border border-slate-100 mb-2">
            ${place.details}
          </div>
          ${place.hours ? `
            <div class="text-[11px] mb-1 text-slate-600 flex items-center gap-1.5">
              <svg class="w-3 h-3 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
              <strong>Horas:</strong> ${place.hours}
            </div>
          ` : ''}
          ${place.phone ? `
            <div class="text-[11px] text-slate-600 flex items-center gap-1.5">
              <svg class="w-3 h-3 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.94.725l.548 2.2a1 1 0 01-.321.988l-1.305.98a10.582 10.582 0 004.872 4.872l.98-1.305a1 1 0 01.988-.321l2.2.548a1 1 0 01.725.94V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"/></svg>
              <strong>Telf:</strong> ${place.phone}
            </div>
          ` : ''}
        </div>
      `;

      marker.bindPopup(popupContent, {
        maxWidth: 280,
        className: 'custom-leaflet-popup'
      });

      marker.on('click', () => {
        onSelectPlace(place.id);
      });

      marker.on('popupclose', () => {
        onSelectPlace(null);
      });

      markersLayer.addLayer(marker);
      placeMarkersMapRef.current[place.id] = marker;
    });
  }, [activeCategories, selectedPlaceId, onSelectPlace]);

  // 5. Handle Programmatic Selection/Fly-to for Places
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !selectedPlaceId) return;

    const place = PLACES.find(p => p.id === selectedPlaceId);
    if (!place) return;

    // Fly to coordinates
    map.flyTo(place.coordinates, 17, {
      duration: 1.5
    });

    // Wait for flyTo to complete and open popup
    const timeout = setTimeout(() => {
      const marker = placeMarkersMapRef.current[selectedPlaceId];
      if (marker && map.hasLayer(marker)) {
        marker.openPopup();
      }
    }, 1500);

    return () => clearTimeout(timeout);
  }, [selectedPlaceId]);

  // 6. Handle My Location
  useEffect(() => {
    const map = mapRef.current;
    const myLocationLayer = myLocationLayerRef.current;
    if (!map || !myLocationLayer) return;

    myLocationLayer.clearLayers();

    if (myLocation) {
      const myLocationIcon = L.divIcon({
        html: `
          <div class="relative flex items-center justify-center">
            <div class="absolute w-6 h-6 rounded-full bg-blue-500 animate-ping opacity-45"></div>
            <div class="w-4 h-4 rounded-full bg-blue-500 border-2 border-white shadow-md"></div>
          </div>
        `,
        className: 'my-location-marker',
        iconSize: [24, 24],
        iconAnchor: [12, 12]
      });

      const marker = L.marker(myLocation, { icon: myLocationIcon })
        .bindPopup('<div class="font-sans text-xs font-semibold p-1">📍 Tu Ubicación Actual</div>')
        .addTo(myLocationLayer);

      map.setView(myLocation, 16);
      marker.openPopup();
    }
  }, [myLocation]);

  // 7. Interactive SIG Measurement Logic
  useEffect(() => {
    const map = mapRef.current;
    const measurementLayer = measurementLayerRef.current;
    if (!map || !measurementLayer) return;

    // Remove any previous custom click handlers

    if (!activeTool) {
      // Clear measurement layer on cancel
      measurementLayer.clearLayers();
      return;
    }

    // Function to calculate Haversine distance between two points
    function haversineDistance(coords1: [number, number], coords2: [number, number]): number {
      const R = 6371000; // Earth radius in meters
      const dLat = (coords2[0] - coords1[0]) * Math.PI / 180;
      const dLng = (coords2[1] - coords1[1]) * Math.PI / 180;
      const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(coords1[0] * Math.PI / 180) * Math.cos(coords2[0] * Math.PI / 180) *
        Math.sin(dLng / 2) * Math.sin(dLng / 2);
      const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
      return R * c; // meters
    }

    // Function to calculate polygon area using localized UTM-like projection
    function calculatePolygonArea(pts: [number, number][]): number {
      if (pts.length < 3) return 0;
      const centerLat = -17.989;
      const centerLng = -70.223;
      const rLat = 111139; // meters per degree lat
      const rLng = 111139 * Math.cos(centerLat * Math.PI / 180); // meters per degree lng

      // Convert to local 2D meter coordinates
      const xy = pts.map(p => [
        (p[1] - centerLng) * rLng,
        (p[0] - centerLat) * rLat
      ]);

      let area = 0;
      const n = xy.length;
      for (let i = 0; i < n; i++) {
        const j = (i + 1) % n;
        area += xy[i][0] * xy[j][1];
        area -= xy[j][0] * xy[i][1];
      }
      return Math.abs(area) / 2;
    }

    // Interactive map click handler
    function handleMapClick(e: L.LeafletMouseEvent) {
      if (activeTool === 'coordenadas') {
        const { lat, lng } = e.latlng;
        const utm = latLonToUTM19S(lat, lng);
        L.popup({ className: 'custom-leaflet-popup' })
          .setLatLng(e.latlng)
          .setContent(`
            <div class="p-2 text-xs font-sans w-40">
              <p class="font-bold border-b pb-1 mb-1 text-slate-950">WGS84</p>
              <p class="text-slate-600">Lat: ${lat.toFixed(6)}</p>
              <p class="text-slate-600">Lon: ${lng.toFixed(6)}</p>
              <p class="font-bold border-t pt-1 mt-1 text-slate-950">UTM 19S</p>
              <p class="text-slate-600">E: ${utm.easting}</p>
              <p class="text-slate-600">N: ${utm.northing}</p>
            </div>
          `)
          .openOn(map);
        return;
      }

      if (activeTool !== 'medir_distancia' && activeTool !== 'medir_area') return;

      const newPoint: [number, number] = [e.latlng.lat, e.latlng.lng];
      const updatedPoints = [...measurementResult.points, newPoint];

      // Calculate new values
      let totalValue = 0;
      if (activeTool === 'medir_distancia') {
        // Calculate accumulated path distance
        for (let i = 0; i < updatedPoints.length - 1; i++) {
          totalValue += haversineDistance(updatedPoints[i], updatedPoints[i + 1]);
        }
      } else {
        // Calculate polygon area
        totalValue = calculatePolygonArea(updatedPoints);
      }

      onMeasurementUpdate({
        type: activeTool === 'medir_distancia' ? 'distance' : 'area',
        points: updatedPoints,
        value: totalValue
      });
    }

    map.on('click', handleMapClick);

    // Render current measurement visual elements
    measurementLayer.clearLayers();

    // Draw lines
    if (measurementResult.points.length > 0) {
      // 1. Draw markers on vertices
      measurementResult.points.forEach((pt, idx) => {
        const vertexIcon = L.divIcon({
          html: `<div class="w-3 h-3 rounded-full bg-orange-600 border border-white shadow-md"></div>`,
          className: 'vertex-marker',
          iconSize: [12, 12],
          iconAnchor: [6, 6]
        });

        const m = L.marker(pt, { icon: vertexIcon });
        measurementLayer.addLayer(m);

        // Bind quick index badge or coordinate popup
        m.bindTooltip(`Punto ${idx + 1}`, {
          direction: 'top',
          className: 'px-1 py-0.5 rounded text-[10px] bg-slate-800 text-white font-sans'
        });
      });

      // 2. Draw Polyline / Polygon
      if (activeTool === 'medir_distancia' && measurementResult.points.length >= 2) {
        const polyline = L.polyline(measurementResult.points, {
          color: '#ea580c', // Orange-600
          weight: 4,
          dashArray: '5, 5'
        });
        measurementLayer.addLayer(polyline);

        // Add floating bubble at the end with current distance
        const lastPoint = measurementResult.points[measurementResult.points.length - 1];
        const distText = measurementResult.value > 1000
          ? `${(measurementResult.value / 1000).toFixed(2)} km`
          : `${Math.round(measurementResult.value)} m`;

        const tooltipMarker = L.marker(lastPoint, {
          icon: L.divIcon({
            html: `<div class="bg-orange-600 text-white font-bold text-xs px-2.5 py-1 rounded shadow-lg border border-white whitespace-nowrap">${distText}</div>`,
            className: 'measurement-tooltip',
            iconSize: [80, 24],
            iconAnchor: [40, 32]
          })
        });
        measurementLayer.addLayer(tooltipMarker);

      } else if (activeTool === 'medir_area' && measurementResult.points.length >= 2) {
        const polygon = L.polygon(measurementResult.points, {
          color: '#ea580c',
          weight: 3,
          fillColor: '#f97316',
          fillOpacity: 0.25,
          dashArray: '5, 5'
        });
        measurementLayer.addLayer(polygon);

        // Add area badge on the centroid (or last point for simplicity)
        if (measurementResult.points.length >= 3) {
          // Centroid approximation
          let sumLat = 0, sumLng = 0;
          measurementResult.points.forEach(p => { sumLat += p[0]; sumLng += p[1]; });
          const centroid: [number, number] = [sumLat / measurementResult.points.length, sumLng / measurementResult.points.length];

          const areaText = measurementResult.value > 1000000
            ? `${(measurementResult.value / 1000000).toFixed(2)} km²`
            : `${Math.round(measurementResult.value).toLocaleString()} m²`;

          const tooltipMarker = L.marker(centroid, {
            icon: L.divIcon({
              html: `<div class="bg-orange-600 text-white font-bold text-xs px-2.5 py-1 rounded shadow-lg border border-white whitespace-nowrap">${areaText}</div>`,
              className: 'measurement-tooltip',
              iconSize: [90, 24],
              iconAnchor: [45, 12]
            })
          });
          measurementLayer.addLayer(tooltipMarker);
        }
      }
    }

    return () => {
      map.off('click', handleMapClick);
    };
  }, [activeTool, measurementResult, onMeasurementUpdate]);

  return (
    <div className="relative w-full h-full">
      {/* Actual Map Container */}
      <div
        ref={mapContainerRef}
        id="map-container"
        className="w-full h-full z-10"
      />

      {/* Floating Measurement Info Bar (When drawing) */}
      {activeTool && (
        <div className="absolute top-4 left-1/2 -translate-x-1/2 bg-white/95 backdrop-blur-md px-4 py-2.5 rounded-full shadow-2xl border border-orange-100 flex items-center gap-3 z-20 font-sans max-w-sm sm:max-w-md animate-fade-in">
          <span className="flex h-2 w-2 relative">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-orange-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-orange-500"></span>
          </span>
          <span className="text-xs text-slate-700 font-medium">
            {activeTool === 'medir_distancia'
              ? 'Midiendo Distancia: Haz clic en el mapa para trazar'
              : 'Midiendo Área: Haz clic en 3 o más puntos'}
          </span>
          {measurementResult.points.length > 0 && (
            <div className="flex items-center gap-2 border-l border-slate-200 pl-3">
              <span className="text-xs font-bold text-orange-600 bg-orange-50 px-2.5 py-0.5 rounded-full">
                {activeTool === 'medir_distancia'
                  ? (measurementResult.value > 1000 ? `${(measurementResult.value / 1000).toFixed(2)} km` : `${Math.round(measurementResult.value)} m`)
                  : (measurementResult.value > 1000000 ? `${(measurementResult.value / 1000000).toFixed(2)} km²` : `${Math.round(measurementResult.value).toLocaleString()} m²`)
                }
              </span>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onResetMeasurement();
                }}
                className="text-slate-400 hover:text-slate-600 transition-colors p-1"
                title="Limpiar medición"
              >
                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
