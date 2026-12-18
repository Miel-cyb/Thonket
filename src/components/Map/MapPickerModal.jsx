'use client';

import React, {
    useState,
    useEffect,
    useCallback,
    useMemo,
    useRef
} from 'react';

import {
    GoogleMap,
    useJsApiLoader,
    Autocomplete
} from '@react-google-maps/api';

import {
    X,
    MapPin,
    Search,
    Navigation,
    CheckCircle2,
    Loader2,
    LocateFixed,
    AlertTriangle
} from 'lucide-react';

const LIBRARIES = ['places'];

const MAP_STYLES = [
    {
        featureType: 'poi',
        elementType: 'labels',
        stylers: [{ visibility: 'off' }]
    },
    {
        featureType: 'transit',
        elementType: 'labels.icon',
        stylers: [{ visibility: 'off' }]
    }
];

const DEFAULT_COORDS = {
    lat: 5.6037,
    lng: -0.1870
};

const MAP_CONTAINER_STYLE = {
    width: '100%',
    height: '100%'
};

/*
 * Read the Google Maps API key without directly
 * referencing `process`.
 *
 * Next.js exposes NEXT_PUBLIC_ variables to the
 * browser during the build.
 */
const GOOGLE_MAPS_API_KEY =
    typeof globalThis !== 'undefined' &&
        globalThis.__NEXT_DATA__?.props?.pageProps
            ?.googleMapsApiKey
        ? globalThis.__NEXT_DATA__.props.pageProps.googleMapsApiKey
        : 'AIzaSyC81bA86reeov7GwS4cpNqFaSHXCdlqTeI';

export default function MapPickerModal({
    isOpen,
    onClose,
    onConfirm,
    initialLocation
}) {
    /*
     * If your application exposes the API key through
     * another client-side configuration mechanism,
     * replace GOOGLE_MAPS_API_KEY above with that value.
     */
    const apiKey = GOOGLE_MAPS_API_KEY;

    const {
        isLoaded,
        loadError
    } = useJsApiLoader({
        id: 'google-map-script',
        googleMapsApiKey: apiKey,
        libraries: LIBRARIES
    });

    const [map, setMap] = useState(null);
    const [autocomplete, setAutocomplete] = useState(null);

    const [tempCoords, setTempCoords] =
        useState(DEFAULT_COORDS);

    const [resolvedAddress, setResolvedAddress] =
        useState('Locating...');

    const [searchValue, setSearchValue] =
        useState('');

    const debounceTimer = useRef(null);
    const geocodeRequestId = useRef(0);

    const skipNextIdle = useRef(false);

    const isProgrammaticMove = useRef(false);

    /*
     * Parse supported location formats:
     *
     * 1. { lat, lng }
     * 2. [lng, lat]
     * 3. { type: "Point", coordinates: [lng, lat] }
     */
    const parseLocation = useCallback(
        (location) => {
            if (!location) {
                return DEFAULT_COORDS;
            }

            /*
             * GeoJSON Point
             */
            if (
                typeof location === 'object' &&
                location.type === 'Point' &&
                Array.isArray(location.coordinates) &&
                location.coordinates.length >= 2
            ) {
                const lng =
                    Number(location.coordinates[0]);

                const lat =
                    Number(location.coordinates[1]);

                if (
                    Number.isFinite(lat) &&
                    Number.isFinite(lng)
                ) {
                    return {
                        lat,
                        lng
                    };
                }

                return DEFAULT_COORDS;
            }

            /*
             * [lng, lat]
             */
            if (
                Array.isArray(location) &&
                location.length >= 2
            ) {
                const lng =
                    Number(location[0]);

                const lat =
                    Number(location[1]);

                if (
                    Number.isFinite(lat) &&
                    Number.isFinite(lng)
                ) {
                    return {
                        lat,
                        lng
                    };
                }

                return DEFAULT_COORDS;
            }

            /*
             * { lat, lng }
             */
            if (
                typeof location === 'object' &&
                location.lat !== undefined &&
                location.lng !== undefined
            ) {
                const lat =
                    Number(location.lat);

                const lng =
                    Number(location.lng);

                if (
                    Number.isFinite(lat) &&
                    Number.isFinite(lng)
                ) {
                    return {
                        lat,
                        lng
                    };
                }
            }

            return DEFAULT_COORDS;
        },
        []
    );

    /*
     * Reverse geocode coordinates.
     */
    const fetchAddress = useCallback(
        (lat, lng) => {
            if (
                typeof window === 'undefined' ||
                !window.google ||
                !window.google.maps
            ) {
                return;
            }

            const requestId =
                ++geocodeRequestId.current;

            const geocoder =
                new window.google.maps.Geocoder();

            geocoder.geocode(
                {
                    location: {
                        lat,
                        lng
                    }
                },
                (results, status) => {
                    /*
                     * Ignore stale responses.
                     */
                    if (
                        requestId !==
                        geocodeRequestId.current
                    ) {
                        return;
                    }

                    if (
                        status === 'OK' &&
                        Array.isArray(results) &&
                        results.length > 0 &&
                        results[0]?.formatted_address
                    ) {
                        const address =
                            results[0].formatted_address;

                        setResolvedAddress(address);
                        setSearchValue(address);

                        return;
                    }

                    if (
                        status ===
                        'OVER_QUERY_LIMIT'
                    ) {
                        const fallback =
                            `Location near ${lat.toFixed(
                                4
                            )}, ${lng.toFixed(4)}`;

                        setResolvedAddress(
                            fallback
                        );

                        return;
                    }

                    const fallback =
                        `Location near ${lat.toFixed(
                            4
                        )}, ${lng.toFixed(4)}`;

                    setResolvedAddress(
                        fallback
                    );
                }
            );
        },
        []
    );

    /*
     * Initialize location whenever the modal opens.
     */
    useEffect(() => {
        if (!isOpen || !isLoaded) {
            return;
        }

        const coords =
            parseLocation(initialLocation);

        setTempCoords(coords);

        setResolvedAddress(
            'Locating...'
        );

        setSearchValue('');

        fetchAddress(
            coords.lat,
            coords.lng
        );
    }, [
        isOpen,
        isLoaded,
        initialLocation,
        parseLocation,
        fetchAddress
    ]);

    /*
     * Clean up debounce timer.
     */
    useEffect(() => {
        return () => {
            if (debounceTimer.current) {
                clearTimeout(
                    debounceTimer.current
                );
            }
        };
    }, []);

    /*
     * Map load.
     */
    const handleMapLoad =
        useCallback((mapInstance) => {
            setMap(mapInstance);
        }, []);

    /*
     * Map unload.
     */
    const handleMapUnmount =
        useCallback(() => {
            setMap(null);
        }, []);

    /*
     * Autocomplete load.
     */
    const handleAutocompleteLoad =
        useCallback(
            (autocompleteInstance) => {
                setAutocomplete(
                    autocompleteInstance
                );
            },
            []
        );

    /*
     * Autocomplete unload.
     */
    const handleAutocompleteUnmount =
        useCallback(() => {
            setAutocomplete(null);
        }, []);

    /*
     * Called whenever Google Maps becomes idle.
     */
    const handleIdle = useCallback(() => {
        if (!map) {
            return;
        }

        /*
         * Ignore idle event caused by our
         * own programmatic movement.
         */
        if (skipNextIdle.current) {
            skipNextIdle.current = false;
            isProgrammaticMove.current = false;
            return;
        }

        const center =
            map.getCenter();

        if (!center) {
            return;
        }

        const newCenter =
            center.toJSON();

        setTempCoords(newCenter);

        /*
         * Debounce reverse geocoding.
         */
        if (debounceTimer.current) {
            clearTimeout(
                debounceTimer.current
            );
        }

        debounceTimer.current =
            setTimeout(() => {
                fetchAddress(
                    newCenter.lat,
                    newCenter.lng
                );
            }, 400);

        isProgrammaticMove.current =
            false;
    }, [
        map,
        fetchAddress
    ]);

    /*
     * Search place selected from
     * Google Autocomplete.
     */
    const handlePlaceChanged =
        useCallback(() => {
            if (
                !autocomplete ||
                !map
            ) {
                return;
            }

            const place =
                autocomplete.getPlace();

            if (
                !place?.geometry?.location
            ) {
                return;
            }

            const location =
                place.geometry.location.toJSON();

            const addressText =
                place.formatted_address ||
                place.name ||
                'Selected Location';

            skipNextIdle.current = true;
            isProgrammaticMove.current = true;

            setTempCoords(location);

            setResolvedAddress(
                addressText
            );

            setSearchValue(
                addressText
            );

            map.panTo(location);
            map.setZoom(17);
        }, [
            autocomplete,
            map
        ]);

    /*
     * Get browser current location.
     */
    const handleCurrentLocation =
        useCallback(() => {
            if (
                typeof window === 'undefined' ||
                !navigator.geolocation ||
                !map
            ) {
                return;
            }

            navigator.geolocation.getCurrentPosition(
                (position) => {
                    const positionCoords = {
                        lat:
                            position.coords.latitude,
                        lng:
                            position.coords.longitude
                    };

                    skipNextIdle.current =
                        true;

                    isProgrammaticMove.current =
                        true;

                    setTempCoords(
                        positionCoords
                    );

                    map.panTo(
                        positionCoords
                    );

                    map.setZoom(17);

                    fetchAddress(
                        positionCoords.lat,
                        positionCoords.lng
                    );
                },
                (error) => {
                    console.error(
                        'Error retrieving current location:',
                        error
                    );

                    setResolvedAddress(
                        'Unable to determine current location.'
                    );
                },
                {
                    enableHighAccuracy:
                        true,
                    timeout: 10000,
                    maximumAge: 30000
                }
            );
        }, [
            map,
            fetchAddress
        ]);

    /*
     * Confirm selected location.
     */
    const handleConfirm =
        useCallback(() => {
            if (!onConfirm) {
                onClose?.();
                return;
            }

            onConfirm({
                coordinates: {
                    lat:
                        tempCoords.lat,
                    lng:
                        tempCoords.lng
                },
                address:
                    resolvedAddress
            });

            onClose?.();
        }, [
            onConfirm,
            onClose,
            tempCoords,
            resolvedAddress
        ]);

    const mapOptions = useMemo(
        () => ({
            disableDefaultUI: true,
            clickableIcons: false,
            styles: MAP_STYLES,
            gestureHandling: 'cooperative'
        }),
        []
    );

    /*
     * Modal closed.
     */
    if (!isOpen) {
        return null;
    }

    /*
     * Google Maps configuration/loading error.
     */
    if (
        loadError ||
        !apiKey
    ) {
        return (
            <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">

                <div className="bg-white p-6 rounded-2xl shadow-xl max-w-md w-full text-center space-y-4">

                    <div className="w-12 h-12 bg-red-100 text-red-600 rounded-full flex items-center justify-center mx-auto">
                        <AlertTriangle
                            size={24}
                        />
                    </div>

                    <h3 className="text-lg font-bold text-slate-900">
                        Map Service Unavailable
                    </h3>

                    <p className="text-xs text-slate-500">
                        {!apiKey
                            ? 'Google Maps API Key is missing.'
                            : 'Failed to load Google Maps. Please check your API configuration and try again.'}
                    </p>

                    <button
                        type="button"
                        onClick={onClose}
                        className="w-full py-2.5 bg-slate-100 rounded-xl font-bold text-xs text-slate-700 hover:bg-slate-200 transition-colors"
                    >
                        Close
                    </button>

                </div>

            </div>
        );
    }

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 md:p-8">

            {/* BACKDROP */}
            <div
                className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
                onClick={onClose}
            />

            {/* MODAL */}
            <div className="relative bg-white w-full max-w-5xl h-[85vh] rounded-[2.5rem] shadow-2xl border border-slate-200 overflow-hidden flex flex-col">

                {/* SEARCH BAR */}
                <div className="absolute top-6 left-6 right-6 z-[110] flex gap-3">

                    <div className="flex-1">

                        {isLoaded && (
                            <Autocomplete
                                onLoad={
                                    handleAutocompleteLoad
                                }
                                onUnmount={
                                    handleAutocompleteUnmount
                                }
                                onPlaceChanged={
                                    handlePlaceChanged
                                }
                            >
                                <div className="relative">

                                    <div className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none">
                                        <Search
                                            size={18}
                                        />
                                    </div>

                                    <input
                                        type="text"
                                        placeholder="Search for a place..."
                                        value={
                                            searchValue
                                        }
                                        onChange={(e) =>
                                            setSearchValue(
                                                e.target.value
                                            )
                                        }
                                        className="w-full bg-white/95 backdrop-blur-md border border-slate-200 py-5 pl-14 pr-6 rounded-2xl shadow-2xl focus:outline-none focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 font-bold text-sm text-slate-900"
                                        onKeyDown={(e) => {
                                            if (
                                                e.key ===
                                                'Enter'
                                            ) {
                                                e.preventDefault();
                                            }
                                        }}
                                    />

                                </div>

                            </Autocomplete>
                        )}

                    </div>

                    <button
                        onClick={onClose}
                        type="button"
                        aria-label="Close map"
                        className="h-14 w-14 bg-white rounded-2xl flex items-center justify-center shadow-xl text-slate-400 hover:text-red-500 transition-colors shrink-0"
                    >
                        <X size={24} />
                    </button>

                </div>

                {/* MAP */}
                <div className="flex-1 bg-slate-100 relative overflow-hidden">

                    {isLoaded ? (
                        <GoogleMap
                            mapContainerStyle={
                                MAP_CONTAINER_STYLE
                            }
                            center={
                                tempCoords
                            }
                            zoom={15}
                            onLoad={
                                handleMapLoad
                            }
                            onUnmount={
                                handleMapUnmount
                            }
                            onIdle={
                                handleIdle
                            }
                            options={
                                mapOptions
                            }
                        />
                    ) : (
                        <div className="w-full h-full flex items-center justify-center">

                            <Loader2
                                className="animate-spin text-indigo-600"
                                size={32}
                            />

                        </div>
                    )}

                    {/* CENTER PIN */}
                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-20">

                        <div className="flex flex-col items-center -translate-y-full">

                            <div className="bg-slate-900 text-white text-[9px] font-black px-3 py-1.5 rounded-lg mb-2 shadow-2xl uppercase tracking-widest">
                                Pointing Here
                            </div>

                            <MapPin
                                size={48}
                                className="text-indigo-600 fill-indigo-600/20 drop-shadow-2xl"
                            />

                        </div>

                    </div>

                    {/* CURRENT LOCATION */}
                    <button
                        onClick={
                            handleCurrentLocation
                        }
                        type="button"
                        aria-label="Use current location"
                        className="absolute bottom-8 right-8 h-14 w-14 bg-indigo-600 text-white rounded-2xl shadow-2xl flex items-center justify-center hover:bg-indigo-700 active:scale-95 transition-all z-30"
                    >
                        <LocateFixed
                            size={24}
                        />
                    </button>

                </div>

                {/* CONFIRMATION PANEL */}
                <div className="bg-white border-t border-slate-100 p-8 shrink-0 z-40">

                    <div className="max-w-4xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-8">

                        {/* SELECTED LOCATION */}
                        <div className="flex items-center gap-5 min-w-0">

                            <div className="h-14 w-14 bg-indigo-50 rounded-2xl flex items-center justify-center text-indigo-600 border border-indigo-100 shrink-0">
                                <Navigation
                                    size={28}
                                />
                            </div>

                            <div className="space-y-1 min-w-0">

                                <h3 className="text-[10px] font-black text-indigo-500 uppercase tracking-widest">
                                    Address
                                </h3>

                                <p className="text-xl font-black text-slate-900 uppercase leading-tight line-clamp-1">
                                    {resolvedAddress}
                                </p>

                                <span className="text-[10px] font-mono font-bold bg-slate-100 px-2 py-0.5 rounded text-slate-500 inline-block">
                                    {tempCoords.lat.toFixed(
                                        6
                                    )}
                                    {', '}
                                    {tempCoords.lng.toFixed(
                                        6
                                    )}
                                </span>

                            </div>

                        </div>

                        {/* ACTIONS */}
                        <div className="flex items-center gap-4 shrink-0">

                            <button
                                type="button"
                                onClick={
                                    onClose
                                }
                                className="px-8 py-5 rounded-2xl font-black text-[11px] uppercase text-slate-400 hover:text-slate-700 transition-colors"
                            >
                                Cancel
                            </button>

                            <button
                                type="button"
                                onClick={
                                    handleConfirm
                                }
                                className="px-12 py-5 bg-indigo-600 text-white rounded-2xl font-black text-[11px] uppercase tracking-widest shadow-2xl hover:bg-indigo-700 active:scale-[0.98] transition-all flex items-center gap-3"
                            >
                                <CheckCircle2
                                    size={20}
                                />

                                Confirm Selection
                            </button>

                        </div>

                    </div>

                </div>

            </div>

        </div>
    );
}