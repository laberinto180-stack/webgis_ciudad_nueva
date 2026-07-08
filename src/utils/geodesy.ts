// src/utils/geodesy.ts

/**
 * Conversión básica de Latitud/Longitud a UTM Zona 19S (Tacna, Perú)
 * Aproximación simple para visualización
 */
export const latLonToUTM19S = (lat: number, lon: number) => {
  // Nota: Esto es una simplificación para propósitos de visualización en la UI.
  // La implementación completa requiere elipsoide WGS84 y cálculos complejos.
  
  // Como aproximación para Ciudad Nueva, Tacna:
  // Zona 19S tiene un falso este de 500,000m
  // Ciudad Nueva está aprox en lat -17.9, lon -70.2
  
  const easting = 500000 + (lon + 70.2) * 111000 * Math.cos(lat * Math.PI / 180);
  const northing = 10000000 + (lat + 17.9) * 111000;
  
  return {
    easting: Math.round(easting),
    northing: Math.round(northing),
    zone: '19S'
  };
};
