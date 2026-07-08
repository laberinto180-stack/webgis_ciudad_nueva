export interface GeoportalPlace {
  id: string;
  name: string;
  category: 'mercado' | 'salud' | 'colegio' | 'parque' | 'banco' | 'plaza' | 'comisaria' | 'bombero' | 'grifo' | 'poste' | 'jardinera' | 'arbol' | 'senal' | 'buzon' | 'caja' | 'lugares-interes' | 'nuevos-levantamientos' | 'mercados' | 'deporte';
  coordinates: [number, number];
  address: string;
  details: string;
  phone?: string;
  hours?: string;
}

export type MapStyle = 'osm' | 'satellite' | 'dark' | 'terrain' | 'topography' | 'orthomosaic';

export interface MeasurementResult {
  type: 'distance' | 'area' | null;
  points: [number, number][];
  value: number; // in meters or square meters
}
