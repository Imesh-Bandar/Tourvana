import React, { useState, useEffect } from 'react';
import { toast } from 'react-hot-toast';

const EventMap = ({ events, onEventSelect }) => {
    const [mapLoaded, setMapLoaded] = useState(false);
    const [selectedEvent, setSelectedEvent] = useState(null);
    const [searchQuery, setSearchQuery] = useState('');
    const [filteredEvents, setFilteredEvents] = useState(events);

    useEffect(() => {
        setFilteredEvents(events);
    }, [events]);

    useEffect(() => {
        // Filter events based on search query
        if (searchQuery.trim()) {
            const filtered = events.filter(event =>
                event.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                event.location.toLowerCase().includes(searchQuery.toLowerCase()) ||
                (event.venue_name && event.venue_name.toLowerCase().includes(searchQuery.toLowerCase()))
            );
            setFilteredEvents(filtered);
        } else {
            setFilteredEvents(events);
        }
    }, [searchQuery, events]);

    const handleEventClick = (event) => {
        setSelectedEvent(event);
        if (onEventSelect) {
            onEventSelect(event);
        }
    };

    const getEventStatusColor = (status) => {
        switch (status) {
            case 'published':
                return 'bg-green-500';
            case 'draft':
                return 'bg-gray-400';
            case 'cancelled':
                return 'bg-red-500';
            default:
                return 'bg-blue-500';
        }
    };

    const getEventStatusText = (status) => {
        switch (status) {
            case 'published':
                return 'Published';
            case 'draft':
                return 'Draft';
            case 'cancelled':
                return 'Cancelled';
            default:
                return 'Unknown';
        }
    };

    return (
        <div className="space-y-6">
            {/* Search and Controls */}
            <div className="bg-white rounded-xl shadow-sm p-4">
                <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
                    <div className="flex-1 max-w-md">
                        <div className="relative">
                            <input
                                type="text"
                                placeholder="Search events by name, location, or venue..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                            />
                            <svg className="absolute left-3 top-2.5 w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                            </svg>
                        </div>
                    </div>

                    <div className="flex items-center gap-4">
                        <div className="text-sm text-gray-600">
                            <span className="inline-block w-3 h-3 bg-green-500 rounded-full mr-2"></span>
                            Published ({events.filter(e => e.status === 'published').length})
                        </div>
                        <div className="text-sm text-gray-600">
                            <span className="inline-block w-3 h-3 bg-gray-400 rounded-full mr-2"></span>
                            Draft ({events.filter(e => e.status === 'draft').length})
                        </div>
                        <div className="text-sm text-gray-600">
                            <span className="inline-block w-3 h-3 bg-red-500 rounded-full mr-2"></span>
                            Cancelled ({events.filter(e => e.status === 'cancelled').length})
                        </div>
                    </div>
                </div>
            </div>

            {/* Event Locations Map */}
            <div className="bg-white rounded-xl shadow-sm overflow-hidden">
                <div className="h-96 bg-gradient-to-br from-green-50 via-blue-50 to-purple-50 relative overflow-hidden">
                    {/* Map Background Pattern */}
                    <div className="absolute inset-0 opacity-10">
                        <div className="absolute top-4 left-4 w-2 h-2 bg-blue-400 rounded-full"></div>
                        <div className="absolute top-8 right-8 w-1 h-1 bg-green-400 rounded-full"></div>
                        <div className="absolute top-16 left-12 w-1.5 h-1.5 bg-purple-400 rounded-full"></div>
                        <div className="absolute top-24 right-16 w-1 h-1 bg-orange-400 rounded-full"></div>
                        <div className="absolute top-32 left-20 w-2 h-2 bg-red-400 rounded-full"></div>
                        <div className="absolute top-40 right-24 w-1.5 h-1.5 bg-indigo-400 rounded-full"></div>

                        {/* Grid lines */}
                        <div className="absolute inset-0" style={{
                            backgroundImage: `
                                 linear-gradient(rgba(0,0,0,0.1) 1px, transparent 1px),
                                 linear-gradient(90deg, rgba(0,0,0,0.1) 1px, transparent 1px)
                             `,
                            backgroundSize: '20px 20px'
                        }}></div>
                    </div>

                    {/* Event Location Markers */}
                    {filteredEvents.length > 0 ? (
                        <div className="absolute inset-0 p-4">
                            <div className="relative w-full h-full">
                                {filteredEvents.map((event, index) => {
                                    // Calculate position based on location hash for consistent positioning
                                    const locationHash = event.location.split('').reduce((a, b) => {
                                        a = ((a << 5) - a) + b.charCodeAt(0);
                                        return a & a;
                                    }, 0);

                                    // Add some randomness based on venue name if available
                                    const venueHash = event.venue_name ? event.venue_name.split('').reduce((a, b) => {
                                        a = ((a << 3) - a) + b.charCodeAt(0);
                                        return a & a;
                                    }, 0) : 0;

                                    const x = Math.abs(locationHash + venueHash) % 75 + 12.5; // 12.5-87.5% of width
                                    const y = Math.abs((locationHash >> 4) + (venueHash >> 2)) % 65 + 17.5; // 17.5-82.5% of height

                                    return (
                                        <div
                                            key={event._id}
                                            className="absolute transform -translate-x-1/2 -translate-y-1/2 cursor-pointer group"
                                            style={{ left: `${x}%`, top: `${y}%` }}
                                            onClick={() => handleEventClick(event)}
                                        >
                                            {/* Marker */}
                                            <div className={`w-6 h-6 rounded-full border-2 border-white shadow-lg flex items-center justify-center transition-all duration-200 group-hover:scale-125 ${getEventStatusColor(event.status)}`}>
                                                <div className="w-2 h-2 bg-white rounded-full"></div>
                                            </div>

                                            {/* Event Info Card */}
                                            <div className="absolute top-8 left-1/2 transform -translate-x-1/2 bg-white rounded-lg shadow-lg p-3 min-w-48 opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none z-10">
                                                <div className="flex items-start justify-between">
                                                    <div className="flex-1">
                                                        <h4 className="font-medium text-gray-900 text-sm truncate">{event.title}</h4>
                                                        <p className="text-xs text-gray-600 mt-1 flex items-center">
                                                            <svg className="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                                                            </svg>
                                                            {event.location}
                                                            {event.venue_name && (
                                                                <span className="ml-1 text-gray-500">• {event.venue_name}</span>
                                                            )}
                                                        </p>
                                                        <p className="text-xs text-gray-500 mt-1">
                                                            {new Date(event.event_date).toLocaleDateString()} at {event.start_time}
                                                        </p>
                                                        <div className="flex items-center mt-2">
                                                            <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${event.status === 'published'
                                                                ? 'bg-green-100 text-green-800'
                                                                : event.status === 'draft'
                                                                    ? 'bg-gray-100 text-gray-800'
                                                                    : 'bg-red-100 text-red-800'
                                                                }`}>
                                                                {getEventStatusText(event.status)}
                                                            </span>
                                                            {event.ticket_price && (
                                                                <span className="ml-2 text-xs font-medium text-gray-900">
                                                                    ${event.ticket_price}
                                                                </span>
                                                            )}
                                                        </div>
                                                    </div>
                                                </div>

                                                {/* Arrow pointing to marker */}
                                                <div className="absolute -top-2 left-1/2 transform -translate-x-1/2 w-0 h-0 border-l-4 border-r-4 border-b-4 border-transparent border-b-white"></div>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    ) : (
                        <div className="absolute inset-0 flex items-center justify-center">
                            <div className="text-center">
                                <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                                    <svg className="w-10 h-10 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
                                    </svg>
                                </div>
                                <h3 className="text-xl font-semibold text-gray-900 mb-2">No Events Found</h3>
                                <p className="text-gray-600">
                                    {searchQuery ? 'Try adjusting your search terms' : 'Create your first event to see it on the map!'}
                                </p>
                            </div>
                        </div>
                    )}

                    {/* Map Controls */}
                    <div className="absolute top-4 right-4 flex flex-col gap-2">
                        <button
                            onClick={() => {
                                // Reset view or refresh
                                window.location.reload();
                            }}
                            className="bg-white/90 backdrop-blur-sm rounded-lg p-2 shadow-lg hover:bg-white transition-colors"
                            title="Refresh Map"
                        >
                            <svg className="w-4 h-4 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                            </svg>
                        </button>
                        <button
                            onClick={() => {
                                // Show all events in external map
                                const locations = filteredEvents.map(e => `${e.location} ${e.venue_name || ''}`).join('|');
                                const encodedLocations = encodeURIComponent(locations);
                                window.open(`https://www.google.com/maps/search/?api=1&query=${encodedLocations}`, '_blank');
                            }}
                            className="bg-white/90 backdrop-blur-sm rounded-lg p-2 shadow-lg hover:bg-white transition-colors"
                            title="Open in Google Maps"
                        >
                            <svg className="w-4 h-4 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                            </svg>
                        </button>
                    </div>

                    {/* Map Legend */}
                    <div className="absolute bottom-4 left-4 bg-white/90 backdrop-blur-sm rounded-lg p-3 shadow-lg">
                        <h4 className="text-sm font-medium text-gray-900 mb-2">Event Status</h4>
                        <div className="space-y-1">
                            <div className="flex items-center text-xs">
                                <div className="w-3 h-3 bg-green-500 rounded-full mr-2"></div>
                                <span className="text-gray-600">Published ({events.filter(e => e.status === 'published').length})</span>
                            </div>
                            <div className="flex items-center text-xs">
                                <div className="w-3 h-3 bg-gray-400 rounded-full mr-2"></div>
                                <span className="text-gray-600">Draft ({events.filter(e => e.status === 'draft').length})</span>
                            </div>
                            <div className="flex items-center text-xs">
                                <div className="w-3 h-3 bg-red-500 rounded-full mr-2"></div>
                                <span className="text-gray-600">Cancelled ({events.filter(e => e.status === 'cancelled').length})</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Location Summary */}
                <div className="p-6 border-b border-gray-200">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Event Locations Summary</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {(() => {
                            const locationCounts = filteredEvents.reduce((acc, event) => {
                                const location = event.location;
                                if (!acc[location]) {
                                    acc[location] = {
                                        location,
                                        count: 0,
                                        events: [],
                                        published: 0,
                                        draft: 0,
                                        cancelled: 0
                                    };
                                }
                                acc[location].count++;
                                acc[location].events.push(event);
                                acc[location][event.status]++;
                                return acc;
                            }, {});

                            return Object.values(locationCounts).map((locationData, index) => (
                                <div key={index} className="bg-gray-50 rounded-lg p-4 hover:bg-gray-100 transition-colors cursor-pointer"
                                    onClick={() => setSearchQuery(locationData.location)}>
                                    <div className="flex items-center justify-between mb-2">
                                        <h4 className="font-medium text-gray-900 text-sm truncate">{locationData.location}</h4>
                                        <span className="text-lg font-bold text-orange-600">{locationData.count}</span>
                                    </div>
                                    <div className="flex items-center gap-2 text-xs text-gray-600">
                                        {locationData.published > 0 && (
                                            <span className="flex items-center">
                                                <div className="w-2 h-2 bg-green-500 rounded-full mr-1"></div>
                                                {locationData.published} Published
                                            </span>
                                        )}
                                        {locationData.draft > 0 && (
                                            <span className="flex items-center">
                                                <div className="w-2 h-2 bg-gray-400 rounded-full mr-1"></div>
                                                {locationData.draft} Draft
                                            </span>
                                        )}
                                        {locationData.cancelled > 0 && (
                                            <span className="flex items-center">
                                                <div className="w-2 h-2 bg-red-500 rounded-full mr-1"></div>
                                                {locationData.cancelled} Cancelled
                                            </span>
                                        )}
                                    </div>
                                    {locationData.events[0]?.venue_name && (
                                        <p className="text-xs text-gray-500 mt-1 truncate">
                                            Venue: {locationData.events[0].venue_name}
                                        </p>
                                    )}
                                </div>
                            ));
                        })()}
                    </div>
                </div>

                {/* Event List Below Map */}
                <div className="p-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">
                        All Events ({filteredEvents.length})
                    </h3>

                    {filteredEvents.length > 0 ? (
                        <div className="space-y-3 max-h-96 overflow-y-auto">
                            {filteredEvents.map((event) => (
                                <div
                                    key={event._id}
                                    className={`p-4 rounded-lg border cursor-pointer transition-all hover:shadow-md ${selectedEvent?._id === event._id
                                        ? 'border-orange-500 bg-orange-50'
                                        : 'border-gray-200 bg-white hover:border-gray-300'
                                        }`}
                                    onClick={() => handleEventClick(event)}
                                >
                                    <div className="flex items-start justify-between">
                                        <div className="flex-1">
                                            <div className="flex items-center gap-3 mb-2">
                                                <h4 className="font-medium text-gray-900">{event.title}</h4>
                                                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${event.status === 'published'
                                                    ? 'bg-green-100 text-green-800'
                                                    : event.status === 'draft'
                                                        ? 'bg-gray-100 text-gray-800'
                                                        : 'bg-red-100 text-red-800'
                                                    }`}>
                                                    {getEventStatusText(event.status)}
                                                </span>
                                            </div>

                                            <div className="space-y-1 text-sm text-gray-600">
                                                <div className="flex items-center">
                                                    <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                                                    </svg>
                                                    <span>{event.location}</span>
                                                    {event.venue_name && (
                                                        <>
                                                            <span className="mx-2">•</span>
                                                            <span>{event.venue_name}</span>
                                                        </>
                                                    )}
                                                </div>

                                                <div className="flex items-center">
                                                    <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                                    </svg>
                                                    <span>{new Date(event.event_date).toLocaleDateString()} at {event.start_time}</span>
                                                </div>

                                                <div className="flex items-center">
                                                    <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                                                    </svg>
                                                    <span>Capacity: {event.capacity} • Sold: {event.sold_tickets || 0}</span>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="ml-4 flex flex-col items-end gap-2">
                                            <div className={`w-4 h-4 rounded-full ${getEventStatusColor(event.status)}`}></div>
                                            {event.ticket_price && (
                                                <span className="text-sm font-medium text-gray-900">
                                                    ${event.ticket_price}
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="text-center py-12">
                            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                                <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
                                </svg>
                            </div>
                            <h3 className="text-lg font-medium text-gray-900 mb-2">No events found</h3>
                            <p className="text-gray-600">
                                {searchQuery ? 'Try adjusting your search terms' : 'Create your first event to see it on the map!'}
                            </p>
                        </div>
                    )}
                </div>
            </div>

            {/* Selected Event Details Modal */}
            {selectedEvent && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
                    <div className="bg-white rounded-xl max-w-md w-full p-6">
                        <div className="flex justify-between items-start mb-4">
                            <h3 className="text-lg font-semibold text-gray-900">Event Details</h3>
                            <button
                                onClick={() => setSelectedEvent(null)}
                                className="text-gray-400 hover:text-gray-600 text-2xl"
                            >
                                ×
                            </button>
                        </div>

                        <div className="space-y-4">
                            <div>
                                <h4 className="font-medium text-gray-900">{selectedEvent.title}</h4>
                                <p className="text-sm text-gray-600 mt-1">{selectedEvent.description}</p>
                            </div>

                            <div className="space-y-2 text-sm">
                                <div className="flex items-center text-gray-600">
                                    <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                                    </svg>
                                    <span>{selectedEvent.location}</span>
                                </div>

                                <div className="flex items-center text-gray-600">
                                    <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                    </svg>
                                    <span>{new Date(selectedEvent.event_date).toLocaleDateString()} at {selectedEvent.start_time}</span>
                                </div>

                                <div className="flex items-center text-gray-600">
                                    <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                                    </svg>
                                    <span>Capacity: {selectedEvent.capacity} • Sold: {selectedEvent.sold_tickets || 0}</span>
                                </div>
                            </div>

                            <div className="pt-4 border-t">
                                <button
                                    onClick={() => {
                                        // Open in Google Maps or navigation app
                                        const address = encodeURIComponent(`${selectedEvent.location} ${selectedEvent.venue_name || ''}`);
                                        window.open(`https://www.google.com/maps/search/?api=1&query=${address}`, '_blank');
                                    }}
                                    className="w-full px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 flex items-center justify-center gap-2"
                                >
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                                    </svg>
                                    Open in Maps
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default EventMap;
