import React, { useState, useEffect } from 'react';
import { Row, Col, Card, Button, Alert, Badge } from 'react-bootstrap';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import api from '../services/api';
import { toast } from 'react-toastify';

// Fix for default marker icons in Leaflet
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
    iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
    iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// Custom icon for user location
const userIcon = new L.Icon({
    iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-blue.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowSize: [41, 41]
});

// Custom icon for shops
const shopIcon = new L.Icon({
    iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-red.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowSize: [41, 41]
});

// Component to center map on user location
function MapCenter({ center, zoom }) {
    const map = useMap();
    useEffect(() => {
        if (center) {
            map.setView(center, zoom);
        }
    }, [center, zoom, map]);
    return null;
}

const ShopLocatorPage = () => {
    const [shops, setShops] = useState([]);
    const [userLocation, setUserLocation] = useState(null);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const [mapCenter, setMapCenter] = useState([27.7172, 85.3240]); // Default: Kathmandu Valley
    const [mapZoom, setMapZoom] = useState(11);

    useEffect(() => {
        const fetchShops = async () => {
            try {
                // Fetch default nearest using default mapCenter coordinates
                const { data } = await api.get(`/shops/nearest?lat=27.7172&lng=85.3240`);
                if (data && data.length > 0) {
                    setShops(data);
                }
            } catch {
                console.error('Failed to load shops');
                // Shops will be shown when user clicks "Find Nearest Shops"
            }
        };
        fetchShops();
    }, []);

    const getLocation = () => {
        if (navigator.geolocation) {
            setLoading(true);
            setError('');
            navigator.geolocation.getCurrentPosition(
                async (position) => {
                    const lat = position.coords.latitude;
                    const lng = position.coords.longitude;
                    setUserLocation({ latitude: lat, longitude: lng });
                    setMapCenter([lat, lng]);
                    setMapZoom(13);
                    
                    // Try to fetch nearest shops from API, but keep existing shops if it fails
                    try {
                        const { data } = await api.get(`/shops/nearest?lat=${lat}&lng=${lng}`);
                        if (data && data.length > 0) {
                            setShops(data);
                            toast.success('Found nearest shops!', {
                                position: "top-right",
                                autoClose: 2000,
                            });
                        } else {
                            // If no data returned, keep existing shops and just update distances
                            updateShopDistances(lat, lng);
                            toast.info('Using available shops', {
                                position: "top-right",
                                autoClose: 2000,
                            });
                        }
                    } catch (err) {
                        console.error('Error fetching nearest shops:', err);
                        // If API fails, keep existing shops and calculate distances locally
                        if (shops.length > 0) {
                            updateShopDistances(lat, lng);
                            toast.info('Showing available shops with distances', {
                                position: "top-right",
                                autoClose: 2000,
                            });
                        } else {
                            // Only show error if we have no shops at all
                            toast.warning('Could not fetch shops, but your location is set', {
                                position: "top-right",
                                autoClose: 3000,
                            });
                        }
                    }
                    setLoading(false);
                },
                () => {
                    setError('Unable to retrieve your location. Please enable location services.');
                    toast.error('Location access denied. Please enable location services.');
                    setLoading(false);
                }
            );
        } else {
            setError('Geolocation is not supported by your browser');
            toast.error('Geolocation not supported');
        }
    };

    // Helper function to update shop distances locally
    const updateShopDistances = (userLat, userLng) => {
        const shopsWithDistance = shops.map(shop => ({
            ...shop,
            distance: parseFloat(getDistanceFromLatLonInKm(userLat, userLng, shop.latitude, shop.longitude))
        }));
        // Sort by distance
        shopsWithDistance.sort((a, b) => a.distance - b.distance);
        setShops(shopsWithDistance);
    };

    // Calculate distance
    const getDistanceFromLatLonInKm = (lat1, lon1, lat2, lon2) => {
        const R = 6371; // Radius of the earth in km
        const dLat = deg2rad(lat2 - lat1);
        const dLon = deg2rad(lon2 - lon1);
        const a =
            Math.sin(dLat / 2) * Math.sin(dLat / 2) +
            Math.cos(deg2rad(lat1)) *
            Math.cos(deg2rad(lat2)) *
            Math.sin(dLon / 2) *
            Math.sin(dLon / 2);
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        return (R * c).toFixed(1);
    };

    const deg2rad = (deg) => {
        return deg * (Math.PI / 180);
    };

    return (
        <>
            <div className="text-center mb-4">
                <h1>Find Our Furniture Stores</h1>
                <p className="text-muted">Locate the nearest CourtX Furniture store near you</p>
            </div>

            <div className="mb-3">
                <Button 
                    onClick={getLocation} 
                    variant="primary" 
                    size="lg"
                    disabled={loading}
                    className="w-100"
                >
                    {loading ? '📍 Finding Your Location...' : '📍 Find Nearest Shops'}
                </Button>
            </div>

            {error && <Alert variant="danger" className="mb-3">{error}</Alert>}

            <Row>
                <Col lg={8} className="mb-4">
                    <Card className="shadow-sm">
                        <Card.Body className="p-0">
                            <div style={{ height: '500px', width: '100%', borderRadius: '8px', overflow: 'hidden' }}>
                                <MapContainer
                                    center={mapCenter}
                                    zoom={mapZoom}
                                    style={{ height: '100%', width: '100%' }}
                                    scrollWheelZoom={true}
                                >
                                    <TileLayer
                                        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                                        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                                    />
                                    
                                    {/* User Location Marker */}
                                    {userLocation && (
                                        <Marker
                                            position={[userLocation.latitude, userLocation.longitude]}
                                            icon={userIcon}
                                        >
                                            <Popup>
                                                <strong>📍 Your Location</strong>
                                            </Popup>
                                        </Marker>
                                    )}

                                    {/* Shop Markers */}
                                    {shops.map((shop) => (
                                        <Marker
                                            key={shop._id}
                                            position={[shop.latitude, shop.longitude]}
                                            icon={shopIcon}
                                        >
                                            <Popup>
                                                <div>
                                                    <strong>{shop.name}</strong>
                                                    <br />
                                                    <small>{shop.address}</small>
                                                    {shop.distance !== undefined && (
                                                        <>
                                                            <br />
                                                            <Badge bg="primary" className="mt-2">
                                                                {shop.distance} km away
                                                            </Badge>
                                                        </>
                                                    )}
                                                </div>
                                            </Popup>
                                        </Marker>
                                    ))}

                                    <MapCenter center={mapCenter} zoom={mapZoom} />
                                </MapContainer>
                            </div>
                        </Card.Body>
                    </Card>
                </Col>

                <Col lg={4}>
                    <h3 className="mb-3">Store List</h3>
                    {shops.length === 0 ? (
                        <Alert variant="info">No stores found. Click "Find Nearest Shops" to locate stores near you.</Alert>
                    ) : (
                        <div style={{ maxHeight: '500px', overflowY: 'auto' }}>
                            {shops
                                .sort((a, b) => {
                                    if (a.distance !== undefined && b.distance !== undefined) {
                                        return a.distance - b.distance;
                                    }
                                    return 0;
                                })
                                .map((shop) => {
                                    const distance = shop.distance !== undefined
                                        ? shop.distance
                                        : userLocation
                                        ? getDistanceFromLatLonInKm(userLocation.latitude, userLocation.longitude, shop.latitude, shop.longitude)
                                        : null;

                                    return (
                                        <Card key={shop._id} className="mb-3 shadow-sm">
                                            <Card.Body>
                                                <Card.Title as="h5" className="mb-2">
                                                    {shop.name}
                                                </Card.Title>
                                                <Card.Text className="text-muted small mb-2">
                                                    {shop.address}
                                                </Card.Text>
                                                {distance && (
                                                    <Badge bg="primary" className="mt-1">
                                                        📍 {distance} km away
                                                    </Badge>
                                                )}
                                            </Card.Body>
                                        </Card>
                                    );
                                })}
                        </div>
                    )}
                </Col>
            </Row>
        </>
    );
};

export default ShopLocatorPage;
