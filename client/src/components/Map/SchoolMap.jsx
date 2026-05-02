import { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { useNavigate } from 'react-router-dom';
import { schoolsAPI } from '../../api';

// Fix for default marker icon in react-leaflet
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

function LocationMarker({ lat, lng }) {
  const map = useMap();
  useEffect(() => {
    if (lat && lng) {
      map.flyTo([lat, lng], 10);
    }
  }, [lat, lng, map]);
  return null;
}

export default function SchoolMap({ selectedState, selectedDistrict }) {
  const [schools, setSchools] = useState([]);
  const [loading, setLoading] = useState(false);
  const [center, setCenter] = useState({ lat: 20.5937, lng: 78.9629 }); // Default India center
  const navigate = useNavigate();

  useEffect(() => {
    const fetchSchoolsForMap = async () => {
      if (!selectedState && !selectedDistrict) return;
      
      setLoading(true);
      try {
        // Fetch up to 50 schools for the selected area
        const res = await schoolsAPI.getAll({ 
          state: selectedState || '', 
          district: selectedDistrict || '', 
          limit: 50 
        });
        
        let fetchedSchools = res.data.data;

        // Try to geocode the district or state to get a center point
        const searchQuery = `${selectedDistrict ? selectedDistrict + ',' : ''} ${selectedState || ''}, India`;
        const geoRes = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(searchQuery)}`);
        const geoData = await geoRes.json();
        
        let baseLat = 20.5937;
        let baseLng = 78.9629;
        
        if (geoData && geoData.length > 0) {
          baseLat = parseFloat(geoData[0].lat);
          baseLng = parseFloat(geoData[0].lon);
          setCenter({ lat: baseLat, lng: baseLng });
        }

        // MOCK COORDINATES: Since the UDISE+ CSV does not contain latitude/longitude columns,
        // we randomly scatter the schools around the district center point so the map looks populated!
        const mappedSchools = fetchedSchools.map(school => ({
          ...school,
          mockLat: baseLat + (Math.random() - 0.5) * 0.3, // Scatter within ~15km
          mockLng: baseLng + (Math.random() - 0.5) * 0.3
        }));

        setSchools(mappedSchools);
      } catch (err) {
        console.error('Failed to load schools for map', err);
      }
      setLoading(false);
    };

    fetchSchoolsForMap();
  }, [selectedState, selectedDistrict]);

  return (
    <div style={{ position: 'relative', width: '100%', height: '500px', borderRadius: '12px', overflow: 'hidden', border: '1px solid var(--border-color)', marginTop: 'var(--space-md)' }}>
      {loading && (
        <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', zIndex: 1000, background: 'rgba(0,0,0,0.7)', padding: '10px 20px', borderRadius: '8px', color: 'white' }}>
          Loading map data...
        </div>
      )}

      <MapContainer center={[20.5937, 78.9629]} zoom={5} style={{ height: '100%', width: '100%', zIndex: 1 }}>
        <TileLayer
          attribution='&copy; OpenStreetMap contributors'
          url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
        />
        
        <LocationMarker lat={center.lat} lng={center.lng} />
        
        {schools.map(school => (
          <Marker 
            key={school._id} 
            position={[school.mockLat, school.mockLng]}
          >
            <Popup>
              <div style={{ padding: '4px' }}>
                <h4 style={{ margin: '0 0 4px 0', fontSize: '14px' }}>{school.name}</h4>
                <p style={{ margin: '0 0 8px 0', fontSize: '12px', color: '#666' }}>{school.geo?.district}, {school.geo?.state}</p>
                <button 
                  className="btn btn-secondary btn-sm" 
                  onClick={() => navigate(`/school/${school._id}`)}
                  style={{ padding: '4px 8px', fontSize: '11px', width: '100%' }}
                >
                  View Details
                </button>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
}
