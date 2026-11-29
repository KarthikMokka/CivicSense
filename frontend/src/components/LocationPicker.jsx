import { MapContainer, TileLayer, Marker, useMapEvents } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

// Fix Leaflet's default marker asset paths when used with Vite.
import markerIcon2x from "leaflet/dist/images/marker-icon-2x.png";
import markerIcon from "leaflet/dist/images/marker-icon.png";
import markerShadow from "leaflet/dist/images/marker-shadow.png";

L.Icon.Default.mergeOptions({
  iconRetinaUrl: markerIcon2x,
  iconUrl: markerIcon,
  shadowUrl: markerShadow
});

const DEFAULT_CENTER = [17.385, 78.4867]; // Hyderabad; this is only the initial map view.

function MapClickHandler({ onPositionChange }) {
  useMapEvents({
    click(event) {
      onPositionChange({
        latitude: event.latlng.lat,
        longitude: event.latlng.lng
      });
    }
  });

  return null;
}

export default function LocationPicker({ position, onPositionChange }) {
  const markerPosition = position
    ? [position.latitude, position.longitude]
    : null;

  return (
    <div>
      <MapContainer
        center={DEFAULT_CENTER}
        zoom={13}
        scrollWheelZoom
        style={{ height: "320px", width: "100%" }}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        <MapClickHandler onPositionChange={onPositionChange} />

        {markerPosition && (
          <Marker
            position={markerPosition}
            draggable
            eventHandlers={{
              dragend(event) {
                const marker = event.target;
                const coordinates = marker.getLatLng();
                onPositionChange({
                  latitude: coordinates.lat,
                  longitude: coordinates.lng
                });
              }
            }}
          />
        )}
      </MapContainer>
      <p>
        {position
          ? `Selected coordinates: ${position.latitude.toFixed(6)}, ${position.longitude.toFixed(6)}`
          : "Click the map to place a pin, then drag it to adjust the exact location."}
      </p>
    </div>
  );
}
