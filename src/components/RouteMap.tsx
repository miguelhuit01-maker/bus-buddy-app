import React, { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Polyline, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import { MapPin, Ruler, Loader2, Clock } from 'lucide-react';
import { Button } from './ui/button';

// Fix for Leaflet default icon issue with React
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

// Map content component to avoid context issues
const MapContent = ({ polyline, originCoords, destinationCoords, origin, destination }: {
  polyline: [number, number][];
  originCoords: [number, number];
  destinationCoords: [number, number];
  origin: string;
  destination: string;
}) => {
  return (
    <>
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      
      {/* Route line */}
      {polyline.length > 0 && (
        <Polyline
          positions={polyline}
          pathOptions={{
            color: '#10b981',
            weight: 4,
            opacity: 0.8
          }}
        />
      )}
      
      {/* Origin marker */}
      <Marker position={originCoords}>
        <Popup>
          <div className="font-semibold">Origin: {origin}</div>
        </Popup>
      </Marker>
      
      {/* Destination marker */}
      <Marker position={destinationCoords}>
        <Popup>
          <div className="font-semibold">Destination: {destination}</div>
        </Popup>
      </Marker>
    </>
  );
};

interface RouteMapProps {
  origin: string;
  destination: string;
  onDistanceCalculated?: (distance: number) => void;
}

// Coordinates for popular locations in Catanduanes (approximate)
const LOCATION_COORDINATES: Record<string, [number, number]> = {
  'Virac': [13.5892, 124.2333],
  'Gigmoto': [13.7797, 124.3917],
  'Viga': [13.8772, 124.3167],
  'Panganiban': [13.9061, 124.2956],
  'San Miguel': [13.6436, 124.2033],
  'Bato': [13.6180, 124.2850],
  'Caramoran': [13.9783, 124.1633],
  'Bagamanoc': [13.9417, 124.2861],
  'Pandan': [14.0408, 124.1694],
  'San Andres': [13.5969, 124.0958],
  'Baras': [13.6861, 124.3722],
};

// Helper to format duration from seconds to a readable string (e.g., 1h 25m)
const formatDuration = (seconds: number): string => {
  if (seconds < 60) return "< 1 min";
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.round((seconds % 3600) / 60);

  const parts = [];
  if (hours > 0) parts.push(`${hours}h`);
  if (minutes > 0) parts.push(`${minutes}m`);

  return parts.join(' ');
};

export function RouteMap({ origin, destination, onDistanceCalculated }: RouteMapProps) {
  const [distance, setDistance] = useState<number | null>(null);
  const [center, setCenter] = useState<[number, number]>([13.8, 124.2]);
  const [polyline, setPolyline] = useState<[number, number][]>([]);
  const [originCoords, setOriginCoords] = useState<[number, number] | null>(null);
  const [destCoords, setDestCoords] = useState<[number, number] | null>(null);
  const [loading, setLoading] = useState(false);
  const [duration, setDuration] = useState<number | null>(null);
  const [isFullScreen, setIsFullScreen] = useState(false);

  useEffect(() => {
    let isMounted = true;

    const fetchRouteData = async () => {
      setLoading(true);
      try {
        // Helper to get coordinates (local cache or Nominatim API)
        const getCoordinates = async (place: string): Promise<[number, number] | null> => {
          if (LOCATION_COORDINATES[place]) return LOCATION_COORDINATES[place];
          
          try {
            // Add context to search to ensure we find locations in Catanduanes
            const searchQuery = place.toLowerCase().includes('catanduanes') ? place : `${place}, Catanduanes`;
            const response = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(searchQuery)}&limit=1`);
            const data = await response.json();
            if (data && data.length > 0) {
              return [parseFloat(data[0].lat), parseFloat(data[0].lon)];
            }
          } catch (error) {
            console.error("Geocoding error:", error);
          }
          return null;
        };

        const start = await getCoordinates(origin);
        const end = await getCoordinates(destination);

        if (!isMounted) return;

        if (start && end) {
          setOriginCoords(start);
          setDestCoords(end);

          // Fetch route from OSRM
          try {
            const response = await fetch(`https://router.project-osrm.org/route/v1/driving/${start[1]},${start[0]};${end[1]},${end[0]}?overview=full&geometries=geojson`);
            const data = await response.json();

            if (isMounted && data.code === 'Ok' && data.routes && data.routes.length > 0) {
              const route = data.routes[0];
              const distKm = route.distance / 1000;
              // Estimate bus time: OSRM driving time * 1.5 (for stops and slower speed)
              const durationSec = route.duration * 1.5;
              
              // OSRM returns [lon, lat], Leaflet needs [lat, lon]
              const geometry = route.geometry.coordinates.map((coord: number[]) => [coord[1], coord[0]] as [number, number]);
              
              setDistance(distKm);
              setPolyline(geometry);
              setDuration(durationSec);
              
              // Center map
              const midLat = (start[0] + end[0]) / 2;
              const midLon = (start[1] + end[1]) / 2;
              setCenter([midLat, midLon]);
              
              if (onDistanceCalculated) onDistanceCalculated(distKm);
            } else {
               // Fallback to straight line if routing fails
               setPolyline([start, end]);
               setDistance(null);
               setDuration(null);
            }
          } catch (error) {
            console.error("Routing error:", error);
            setPolyline([start, end]);
            setDuration(null);
          }
        } else {
          setOriginCoords(null);
          setDestCoords(null);
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchRouteData();
    
    return () => { isMounted = false; };
  }, [origin, destination, onDistanceCalculated]);

  if (loading) {
    return (
      <div className="bg-card rounded-lg p-6 border border-border h-[400px] flex items-center justify-center">
        <div className="flex flex-col items-center gap-2">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <p className="text-muted-foreground">Calculating route...</p>
        </div>
      </div>
    );
  }

  if (!originCoords || !destCoords) {
    return (
      <div className="bg-card rounded-lg p-6 border border-border">
        <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
          <MapPin className="w-5 h-5" />
          Route Map
        </h3>
        <p className="text-muted-foreground">
          Map coordinates not available for {origin} → {destination}
        </p>
      </div>
    );
  }

  const handleGetDirections = () => {
    if (originCoords && destCoords) {
      const url = `https://www.google.com/maps/dir/?api=1&origin=${originCoords[0]},${originCoords[1]}&destination=${destCoords[0]},${destCoords[1]}`;
      window.open(url, '_blank', 'noopener,noreferrer');
    }
  };

  return (
    <>
      <div className="bg-card rounded-lg p-6 border border-border">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold flex items-center gap-2">
            <MapPin className="w-5 h-5" />
            Route Map
          </h3>
          <div className="flex items-center gap-4">
            {distance !== null && (
              <div className="flex items-center gap-2 text-primary font-medium">
                <Ruler className="w-4 h-4" />
                {distance.toFixed(2)} km
              </div>
            )}
            {duration !== null && (
              <div className="flex items-center gap-2 text-primary font-medium">
                <Clock className="w-4 h-4" />
                {formatDuration(duration)}
              </div>
            )}
          </div>
        </div>
        
        <div className="relative rounded-lg overflow-hidden" style={{ height: '300px' }}>
          <MapContainer
            key={`inline-map-${origin}-${destination}`}
            center={center}
            zoom={10}
            style={{ height: '100%', width: '100%', zIndex: 0 }}
            scrollWheelZoom={false}
          >
            <MapContent
              polyline={polyline}
              originCoords={originCoords}
              destinationCoords={destCoords}
              origin={origin}
              destination={destination}
            />
          </MapContainer>
          
          {/* Info overlay */}
          {distance !== null && (
            <div className="absolute top-4 left-4 bg-white/90 backdrop-blur-sm rounded-lg p-3 shadow-lg flex items-start gap-4">
              <div>
                <div className="text-sm text-muted-foreground">Total Distance</div>
                <div className="text-2xl font-bold text-primary">{distance.toFixed(2)} km</div>
              </div>
              {duration !== null && (
                <div className="border-l border-border pl-4">
                  <div className="text-sm text-muted-foreground">Est. Time</div>
                  <div className="text-2xl font-bold text-primary">{formatDuration(duration)} (Bus)</div>
                </div>
              )}
            </div>
          )}
        </div>
        
        <div className="mt-4 flex gap-2">
          <Button variant="outline" size="sm" onClick={() => setIsFullScreen(true)}>
            View Full Map
          </Button>
          <Button variant="outline" size="sm" onClick={handleGetDirections}>
            Get Directions
          </Button>
        </div>
      </div>

      {/* Full Screen Modal */}
      {isFullScreen && originCoords && destCoords && (
        <div className="fixed inset-0 bg-background z-[40] flex flex-col">
          <div className="p-4 bg-card border-b border-border flex items-center justify-between">
            <h3 className="text-lg font-semibold">
              Full Map View: {origin} to {destination}
            </h3>
            <Button variant="ghost" size="sm" onClick={() => setIsFullScreen(false)}>
              Close
            </Button>
          </div>
          <div className="flex-grow">
            <MapContainer
              key={`fullscreen-map-${origin}-${destination}`}
              center={center}
              zoom={10}
              style={{ height: '100%', width: '100%' }}
              scrollWheelZoom={true}
            >
              <MapContent
                polyline={polyline}
                originCoords={originCoords}
                destinationCoords={destCoords}
                origin={origin}
                destination={destination}
              />
            </MapContainer>
          </div>
        </div>
      )}
    </>
  );
}
