
//This supports the cart and the price of the items being purchased, as well as the total cost of the order. It also provides utility functions for formatting money, extracting IDs, and getting coordinates from various sources.
export const money = (value, currency = 'GHS') =>
    `${currency} ${Number(value || 0).toLocaleString(undefined, {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    })}`;

export const idOf = item => String(item?._id || item?.id || '');

export const coordsFrom = source => {
    if (!source) return null;

    if (
        Number.isFinite(Number(source.lat)) &&
        Number.isFinite(Number(source.lng))
    ) {
        return {
            lat: Number(source.lat),
            lng: Number(source.lng)
        };
    }

    if (
        Number.isFinite(Number(source.latitude)) &&
        Number.isFinite(Number(source.longitude))
    ) {
        return {
            lat: Number(source.latitude),
            lng: Number(source.longitude)
        };
    }

    if (Array.isArray(source.coordinates) && source.coordinates.length >= 2) {
        const [lng, lat] = source.coordinates.map(Number);

        return Number.isFinite(lat) && Number.isFinite(lng)
            ? { lat, lng }
            : null;
    }

    return null;
};