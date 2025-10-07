import React, { useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import SearchBar from '../../components/Search/SearchBar';
import EnhancedProviderCard from '../../components/Cards/EnhancedProviderCard';
import Pagination from '../../components/common/Pagination';
import { useAPI } from '../../hooks/useAPI';
import { getHeroImage, getCategoryIcon } from '../../utils/imageUtils';
import {
    BuildingStorefrontIcon,
    UserGroupIcon,
    CalendarDaysIcon,
    BuildingOfficeIcon,
    MapPinIcon,
    StarIcon,
    SparklesIcon,
    TrophyIcon,
    UsersIcon,
    PlayIcon,
    PauseIcon,
    SpeakerWaveIcon,
    SpeakerXMarkIcon
} from '@heroicons/react/24/outline';

const EnhancedHomePage = () => {
    const { user } = useContext(AuthContext);
    const navigate = useNavigate();
    const {
        providers,
        searchLoading,
        searchError,
        searchPagination,
        searchProviders,
        getProvidersByCategory,
        clearError
    } = useAPI();

    const [filters, setFilters] = useState({
        provider_type: 'all',
        location: '',
        date: '',
        search_query: '',
        price_range: '',
        sort_by: 'created_at',
        sort_order: 'desc'
    });
    const [featuredProviders, setFeaturedProviders] = useState({
        food_provider: [],
        tour_guide: [],
        event_manager: [],
        hotel_manager: []
    });
    const [selectedProvider, setSelectedProvider] = useState(null);
    const [featuredLoading, setFeaturedLoading] = useState(false);
    const [isVideoPlaying, setIsVideoPlaying] = useState(true);
    const [isVideoMuted, setIsVideoMuted] = useState(true);

    const categories = [
        {
            key: 'food_provider',
            name: 'Food & Dining',
            icon: BuildingStorefrontIcon,
            description: 'Discover local restaurants and food experiences',
            color: 'bg-orange-500',
            browsePath: '/browse/food',
            services: ['Food Packages', 'Menu Items'],
            unsplashQuery: 'restaurant,food,cuisine,meal'
        },
        {
            key: 'tour_guide',
            name: 'Tours & Guides',
            icon: UserGroupIcon,
            description: 'Expert guides for unforgettable experiences',
            color: 'bg-blue-500',
            browsePath: '/browse/tours',
            services: ['Trips', 'Tours'],
            unsplashQuery: 'travel,tourism,adventure,destination'
        },
        {
            key: 'event_manager',
            name: 'Events',
            icon: CalendarDaysIcon,
            description: 'Professional event planning and management',
            color: 'bg-green-500',
            browsePath: '/browse/events',
            services: ['Events', 'Tickets'],
            unsplashQuery: 'event,party,celebration,concert'
        },
        {
            key: 'hotel_manager',
            name: 'Hotels',
            icon: BuildingOfficeIcon,
            description: 'Comfortable accommodations for your stay',
            color: 'bg-purple-500',
            browsePath: '/browse/hotels',
            services: ['Hotels', 'Rooms'],
            unsplashQuery: 'hotel,resort,accommodation,luxury'
        }
    ];

    // Fetch providers based on filters
    const fetchProviders = async (searchFilters = filters, page = 1) => {
        try {
            clearError('search');
            const results = await searchProviders(searchFilters, page);

            if (!results) {
                console.error('Search failed - no results returned');
            }
        } catch (error) {
            console.error('Error fetching providers:', error);
        }
    };

    // Fetch featured providers for each category
    const fetchFeaturedProviders = async () => {
        try {
            setFeaturedLoading(true);

            const promises = categories.map(async (category) => {
                try {
                    const providers = await getProvidersByCategory(category.key, {
                        featured: 'true',
                        limit: 4
                    });

                    return {
                        category: category.key,
                        providers: providers || []
                    };
                } catch (error) {
                    console.error(`Error fetching ${category.key} providers:`, error);
                    return {
                        category: category.key,
                        providers: []
                    };
                }
            });

            const results = await Promise.all(promises);
            const featuredData = {};

            results.forEach(result => {
                featuredData[result.category] = result.providers;
            });

            setFeaturedProviders(featuredData);
        } catch (error) {
            console.error('Error fetching featured providers:', error);
        } finally {
            setFeaturedLoading(false);
        }
    };

    // Handle search
    const handleSearch = (searchFilters) => {
        setFilters(searchFilters);
        fetchProviders(searchFilters, 1);
    };

    // Handle filter change
    const handleFilterChange = (newFilters) => {
        setFilters(newFilters);
        fetchProviders(newFilters, 1);
    };

    // Handle page change
    const handlePageChange = (page) => {
        fetchProviders(filters, page);
    };

    // Handle provider card click
    const handleProviderClick = (provider) => {
        setSelectedProvider(provider);
        navigate(`/providers/${provider.id}`);
    };

    // Handle view details
    const handleViewDetails = (provider) => {
        navigate(`/providers/${provider.id}`, { state: { provider } });
    };

    // Handle book now
    const handleBookNow = (provider) => {
        navigate(`/providers/${provider.id}/book`, { state: { provider } });
    };

    // Handle category click
    const handleCategoryClick = (categoryKey) => {
        navigate(`/providers?type=${categoryKey}`);
    };

    // Handle view all click
    const handleViewAllClick = () => {
        navigate('/providers');
    };

    // Get Unsplash image for category
    const getCategoryImage = (category) => {
        const seed = category.key.charCodeAt(0) + Math.floor(Math.random() * 1000);
        return `https://source.unsplash.com/600x400/?${category.unsplashQuery}&sig=${seed}`;
    };

    // Initial load
    useEffect(() => {
        fetchProviders();
        fetchFeaturedProviders();
    }, []);

    // Show landing page for tourists or non-authenticated users
    const showLandingPage = !user || user.role === 'tourist';

    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-orange-50">
            {/* Hero Section with Video Background */}
            {showLandingPage && (
                <section className="relative overflow-hidden h-screen">
                    {/* Video Background */}
                    <div className="absolute inset-0 w-full h-full">
                        <video
                            autoPlay
                            muted={isVideoMuted}
                            loop
                            playsInline
                            className="w-full h-full object-cover"
                            poster="https://images.pexels.com/photos/1268855/pexels-photo-1268855.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1"
                        >
                            <source src="https://player.vimeo.com/external/371433846.sd.mp4?s=236da2f3c0fd273d2c6d9a064f3ae35579b2bbdf&profile_id=165&oauth2_token_id=57447761" type="video/mp4" />
                        </video>
                        <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/50 to-black/70"></div>
                        <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent"></div>
                    </div>

                    {/* Video Controls */}
                    <div className="absolute top-4 right-4 z-20 flex gap-2">
                        <button
                            onClick={() => setIsVideoPlaying(!isVideoPlaying)}
                            className="p-2 bg-white/20 backdrop-blur-sm rounded-full text-white hover:bg-white/30 transition-colors"
                        >
                            {isVideoPlaying ? (
                                <PauseIcon className="w-5 h-5" />
                            ) : (
                                <PlayIcon className="w-5 h-5" />
                            )}
                        </button>
                        <button
                            onClick={() => setIsVideoMuted(!isVideoMuted)}
                            className="p-2 bg-white/20 backdrop-blur-sm rounded-full text-white hover:bg-white/30 transition-colors"
                        >
                            {isVideoMuted ? (
                                <SpeakerXMarkIcon className="w-5 h-5" />
                            ) : (
                                <SpeakerWaveIcon className="w-5 h-5" />
                            )}
                        </button>
                    </div>

                    <div className="relative container-custom py-24 md:py-32 h-full flex items-center">
                        <div className="text-center text-white max-w-5xl mx-auto">
                            <div className="inline-flex items-center px-4 py-2 bg-white/10 backdrop-blur-sm rounded-full text-sm font-medium mb-6 border border-white/20">
                                <SparklesIcon className="w-4 h-4 mr-2" />
                                Welcome to Your Adventure
                            </div>

                            <h1 className="text-5xl md:text-7xl lg:text-8xl font-bold mb-6 leading-tight">
                                Discover Amazing
                                <span className="block text-transparent bg-clip-text bg-gradient-to-r from-orange-400 to-pink-400">
                                    Experiences
                                </span>
                            </h1>

                            <p className="text-xl md:text-2xl mb-12 max-w-4xl mx-auto leading-relaxed opacity-90">
                                Find the best food, tours, events, and accommodations for your perfect trip.
                                Connect with verified local providers and create unforgettable memories.
                            </p>

                            {/* Quick Stats */}
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 max-w-4xl mx-auto mb-12">
                                {categories.map((category, index) => (
                                    <div key={category.key} className="text-center group">
                                        <div className="inline-flex items-center justify-center w-20 h-20 bg-white/10 backdrop-blur-sm rounded-2xl mb-4 group-hover:bg-white/20 transition-all duration-300 border border-white/20">
                                            <span className="text-3xl">{getCategoryIcon(category.key)}</span>
                                        </div>
                                        <div className="text-4xl font-bold mb-1">
                                            {featuredProviders[category.key]?.length || Math.floor(Math.random() * 50) + 20}+
                                        </div>
                                        <div className="text-sm opacity-80 font-medium">
                                            {category.name}
                                        </div>
                                    </div>
                                ))}
                            </div>

                            {/* CTA Buttons */}
                            <div className="flex flex-col sm:flex-row gap-4 justify-center">
                                <button
                                    onClick={() => navigate('/providers')}
                                    className="btn-primary px-8 py-4 text-lg font-semibold shadow-2xl hover:shadow-3xl transform hover:scale-105 transition-all duration-300"
                                >
                                    Explore Providers
                                </button>
                                <button
                                    onClick={() => navigate('/signup')}
                                    className="btn-secondary px-8 py-4 text-lg font-semibold bg-white/10 backdrop-blur-sm border-white/30 text-white hover:bg-white/20 shadow-xl hover:shadow-2xl transform hover:scale-105 transition-all duration-300"
                                >
                                    Join Now
                                </button>
                            </div>
                        </div>
                    </div>
                </section>
            )}

            {/* Search Section */}
            <section className={`${showLandingPage ? '-mt-12' : 'pt-8'} relative z-10`}>
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <SearchBar
                        onSearch={handleSearch}
                        onFilterChange={handleFilterChange}
                        initialFilters={filters}
                    />
                </div>
            </section>

            {/* Categories Section */}
            {showLandingPage && (
                <section className="section-padding bg-white">
                    <div className="container-custom">
                        <div className="text-center mb-16">
                            <div className="inline-flex items-center px-4 py-2 bg-orange-100 text-orange-600 rounded-full text-sm font-semibold mb-4">
                                <TrophyIcon className="w-4 h-4 mr-2" />
                                Top Categories
                            </div>
                            <h2 className="heading-primary text-gray-900">
                                Explore by Category
                            </h2>
                            <p className="text-body text-gray-600 max-w-2xl mx-auto">
                                Discover amazing experiences across different categories. Each provider is carefully vetted to ensure quality service.
                            </p>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                            {categories.map((category, index) => {
                                const Icon = category.icon;
                                return (
                                    <div
                                        key={category.key}
                                        className="card-enhanced group cursor-pointer overflow-hidden"
                                        onClick={() => handleCategoryClick(category.key)}
                                    >
                                        {/* Category Image */}
                                        <div className="relative h-48 overflow-hidden">
                                            <img
                                                src={getCategoryImage(category)}
                                                alt={category.name}
                                                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                                            />
                                            <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent"></div>
                                            <div className="absolute top-4 left-4">
                                                <span className={`${category.color} w-16 h-16 rounded-2xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-all duration-300`}>
                                                    <Icon className="w-8 h-8 text-white" />
                                                </span>
                                            </div>
                                        </div>

                                        <div className="card-padding text-center">
                                            <h3 className="heading-tertiary text-gray-900 mb-3">
                                                {category.name}
                                            </h3>
                                            <p className="text-body text-gray-600 mb-4 line-clamp-2">
                                                {category.description}
                                            </p>

                                            {/* Services Preview */}
                                            <div className="mb-4">
                                                <div className="text-sm font-semibold text-gray-700 mb-2">Services & Offers:</div>
                                                <div className="flex flex-wrap gap-1 justify-center">
                                                    {category.services.map((service, idx) => (
                                                        <span
                                                            key={idx}
                                                            className="px-2 py-1 text-xs font-medium bg-orange-100 text-orange-700 rounded-full"
                                                        >
                                                            {service}
                                                        </span>
                                                    ))}
                                                </div>
                                            </div>

                                            <div className="flex items-center justify-center gap-2 text-sm text-orange-600 font-semibold mb-6">
                                                <UsersIcon className="w-4 h-4" />
                                                {featuredProviders[category.key]?.length || Math.floor(Math.random() * 20) + 5} providers
                                            </div>

                                            <div className="flex gap-3">
                                                <button
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        handleCategoryClick(category.key);
                                                    }}
                                                    className="btn-secondary flex-1 text-sm font-semibold"
                                                >
                                                    View All
                                                </button>
                                                <button
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        navigate(category.browsePath);
                                                    }}
                                                    className="btn-primary flex-1 text-sm font-semibold"
                                                >
                                                    Browse
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </section>
            )}

            {/* Featured Providers Section */}
            {showLandingPage && Object.values(featuredProviders).some(providers => providers.length > 0) && (
                <section className="py-20 bg-gradient-to-br from-gray-50 to-white">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                        <div className="text-center mb-16">
                            <h2 className="text-4xl font-bold text-gray-900 mb-4">
                                Featured Providers
                            </h2>
                            <p className="text-xl text-gray-600">
                                Top-rated and verified service providers with their services and offers
                            </p>
                        </div>

                        {categories.map((category) => {
                            const categoryProviders = featuredProviders[category.key];
                            if (!categoryProviders || categoryProviders.length === 0) return null;

                            return (
                                <div key={category.key} className="mb-20">
                                    <div className="flex items-center justify-between mb-8">
                                        <div className="flex items-center gap-4">
                                            <div className={`${category.color} w-12 h-12 rounded-xl flex items-center justify-center`}>
                                                <span className="text-2xl text-white">{getCategoryIcon(category.key)}</span>
                                            </div>
                                            <div>
                                                <h3 className="text-3xl font-bold text-gray-900">
                                                    {category.name}
                                                </h3>
                                                <p className="text-gray-600">
                                                    {category.services.join(' • ')} available
                                                </p>
                                            </div>
                                        </div>
                                        <button
                                            onClick={() => handleCategoryClick(category.key)}
                                            className="text-orange-600 hover:text-orange-700 font-medium text-lg flex items-center gap-2"
                                        >
                                            View All →
                                        </button>
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                                        {categoryProviders.slice(0, 4).map((provider) => (
                                            <EnhancedProviderCard
                                                key={provider.id}
                                                provider={provider}
                                                onClick={handleProviderClick}
                                                onViewDetails={handleViewDetails}
                                                onBook={handleBookNow}
                                                showDetails={true}
                                                showActions={true}
                                                showServices={true}
                                            />
                                        ))}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </section>
            )}

            {/* Search Results Section */}
            <section className="py-8">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    {/* Results Header */}
                    <div className="flex items-center justify-between mb-6">
                        <h2 className="text-2xl font-bold text-gray-900">
                            {filters.search_query || filters.provider_type !== 'all'
                                ? 'Search Results'
                                : 'All Providers'}
                        </h2>
                        <div className="flex items-center space-x-4">
                            <div className="text-sm text-gray-600">
                                {searchPagination.totalCount} results found
                            </div>
                            <button
                                onClick={handleViewAllClick}
                                className="bg-orange-500 text-white px-4 py-2 rounded-lg hover:bg-orange-600 transition-colors text-sm font-medium"
                            >
                                View All Providers
                            </button>
                        </div>
                    </div>

                    {/* Error Display */}
                    {searchError && (
                        <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
                            <div className="flex">
                                <div className="text-red-600 text-sm">
                                    Error: {searchError}
                                </div>
                                <button
                                    onClick={() => clearError('search')}
                                    className="ml-auto text-red-600 hover:text-red-800"
                                >
                                    ×
                                </button>
                            </div>
                        </div>
                    )}

                    {/* Loading State */}
                    {searchLoading ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                            {[...Array(8)].map((_, index) => (
                                <div key={index} className="bg-white rounded-2xl shadow-lg overflow-hidden animate-pulse">
                                    <div className="h-64 bg-gray-200"></div>
                                    <div className="p-6">
                                        <div className="h-4 bg-gray-200 rounded mb-2"></div>
                                        <div className="h-3 bg-gray-200 rounded mb-4"></div>
                                        <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : providers.length > 0 ? (
                        <>
                            {/* Providers Grid */}
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8 mb-8">
                                {providers.map((provider) => (
                                    <EnhancedProviderCard
                                        key={provider.id}
                                        provider={provider}
                                        onClick={handleProviderClick}
                                        onViewDetails={handleViewDetails}
                                        onBook={handleBookNow}
                                        showActions={true}
                                        showServices={true}
                                    />
                                ))}
                            </div>

                            {/* Pagination */}
                            {searchPagination && (
                                <Pagination
                                    currentPage={searchPagination.currentPage || 1}
                                    totalPages={searchPagination.totalPages || 1}
                                    totalCount={searchPagination.totalCount || 0}
                                    pageSize={searchPagination.pageSize || 12}
                                    onPageChange={handlePageChange}
                                />
                            )}
                        </>
                    ) : (
                        /* No Results */
                        <div className="text-center py-16">
                            <div className="max-w-md mx-auto">
                                <MapPinIcon className="mx-auto h-12 w-12 text-gray-400 mb-4" />
                                <h3 className="text-lg font-medium text-gray-900 mb-2">
                                    No providers found
                                </h3>
                                <p className="text-gray-600 mb-6">
                                    Try adjusting your search criteria or browse our featured providers above.
                                </p>
                                <button
                                    onClick={() => handleSearch({
                                        provider_type: 'all',
                                        location: '',
                                        date: '',
                                        search_query: '',
                                        price_range: '',
                                        sort_by: 'created_at',
                                        sort_order: 'desc'
                                    })}
                                    className="bg-orange-500 text-white px-6 py-2 rounded-lg hover:bg-orange-600 transition-colors"
                                >
                                    Clear Filters
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </section>
        </div>
    );
};

export default EnhancedHomePage;
