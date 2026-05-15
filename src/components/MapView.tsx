import { APIProvider, Map, AdvancedMarker, Pin } from '@vis.gl/react-google-maps';
import { SandalwoodTree } from '../types';

const API_KEY = process.env.GOOGLE_MAPS_PLATFORM_KEY || '';

interface MapViewProps {
  trees: SandalwoodTree[];
  onSelectTree?: (tree: SandalwoodTree) => void;
}

export function MapView({ trees, onSelectTree }: MapViewProps) {
  if (!API_KEY) {
    return (
      <div className="w-full h-[400px] rounded-2xl bg-forest/5 flex items-center justify-center text-center p-6 flex-col gap-4">
        <p className="text-forest/60 font-medium">Google Maps API Key not Configured.</p>
        <p className="text-xs text-forest/40 max-w-[300px]">
          Please add GOOGLE_MAPS_PLATFORM_KEY to your environment variables to enable geo-tagging and tree monitoring.
        </p>
      </div>
    );
  }

  return (
    <div className="w-full h-full min-h-[400px] rounded-2xl overflow-hidden relative border border-forest/10 shadow-sm">
      <APIProvider apiKey={API_KEY}>
        <Map
          defaultCenter={{ lat: 12.9716, lng: 77.5946 }} // Defaulting to Bangalore surroundings (Sandalwood heartland)
          defaultZoom={10}
          mapId="Sandalwood_Monitoring_Map"
          style={{ width: '100%', height: '100%' }}
        >
          {trees.map(tree => (
            <AdvancedMarker 
              key={tree.id} 
              position={tree.location}
              onClick={() => onSelectTree?.(tree)}
            >
              <Pin background="#1b4332" borderColor="#fff" glyphColor="#fff" />
            </AdvancedMarker>
          ))}
        </Map>
      </APIProvider>
    </div>
  );
}
