const mongoose = require('mongoose');
const Provider = require('./src/models/Provider/Provider.model');
const Service = require('./src/models/Service/Service.model');

// Connect to MongoDB
mongoose.connect('mongodb://localhost:27017/tourvana', {
  useNewUrlParser: true,
  useUnifiedTopology: true
});

const sampleProviders = [
  // Food Providers
  {
    name: "Bella Vista Restaurant",
    email: "info@bellavista.com",
    phone: "+1-555-0123",
    providerType: "Food-Provider",
    description: "Authentic Italian cuisine with a modern twist, featuring fresh ingredients and traditional recipes passed down through generations.",
    location: {
      address: "123 Main Street",
      city: "New York",
      state: "NY",
      country: "USA",
      coordinates: { latitude: 40.7128, longitude: -74.0060 }
    },
    rating: 4.8,
    reviewCount: 156,
    images: [
      { url: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=800", alt: "Bella Vista Restaurant Interior", isPrimary: true },
      { url: "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=800", alt: "Italian Food Display", isPrimary: false }
    ],
    isVerified: true,
    socialMedia: {
      website: "https://bellavista.com",
      instagram: "@bellavista_nyc"
    },
    businessHours: {
      monday: { open: "11:00", close: "22:00", isOpen: true },
      tuesday: { open: "11:00", close: "22:00", isOpen: true },
      wednesday: { open: "11:00", close: "22:00", isOpen: true },
      thursday: { open: "11:00", close: "22:00", isOpen: true },
      friday: { open: "11:00", close: "23:00", isOpen: true },
      saturday: { open: "10:00", close: "23:00", isOpen: true },
      sunday: { open: "10:00", close: "21:00", isOpen: true }
    }
  },
  {
    name: "Spice Garden Indian Cuisine",
    email: "contact@spicegarden.com",
    phone: "+1-555-0124",
    providerType: "Food-Provider",
    description: "Traditional Indian flavors with aromatic spices, offering both vegetarian and non-vegetarian options in a cozy atmosphere.",
    location: {
      address: "456 Oak Avenue",
      city: "San Francisco",
      state: "CA",
      country: "USA",
      coordinates: { latitude: 37.7749, longitude: -122.4194 }
    },
    rating: 4.6,
    reviewCount: 89,
    images: [
      { url: "https://images.unsplash.com/photo-1565557623262-b51c2513a641?w=800", alt: "Spice Garden Interior", isPrimary: true },
      { url: "https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=800", alt: "Indian Cuisine", isPrimary: false }
    ],
    isVerified: true,
    socialMedia: {
      website: "https://spicegarden.com",
      instagram: "@spicegarden_sf"
    },
    businessHours: {
      monday: { open: "12:00", close: "21:30", isOpen: true },
      tuesday: { open: "12:00", close: "21:30", isOpen: true },
      wednesday: { open: "12:00", close: "21:30", isOpen: true },
      thursday: { open: "12:00", close: "21:30", isOpen: true },
      friday: { open: "12:00", close: "22:00", isOpen: true },
      saturday: { open: "12:00", close: "22:00", isOpen: true },
      sunday: { open: "12:00", close: "21:00", isOpen: true }
    }
  },

  // Event Managers
  {
    name: "Elite Events & Catering",
    email: "events@elitecatering.com",
    phone: "+1-555-0125",
    providerType: "Event-Manager",
    description: "Full-service event planning and catering company specializing in weddings, corporate events, and private parties.",
    location: {
      address: "789 Event Plaza",
      city: "Los Angeles",
      state: "CA",
      country: "USA",
      coordinates: { latitude: 34.0522, longitude: -118.2437 }
    },
    rating: 4.9,
    reviewCount: 234,
    images: [
      { url: "https://images.unsplash.com/photo-1519167758481-83f1426e4b2e?w=800", alt: "Wedding Event Setup", isPrimary: true },
      { url: "https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?w=800", alt: "Corporate Event", isPrimary: false }
    ],
    isVerified: true,
    socialMedia: {
      website: "https://elitecatering.com",
      instagram: "@elite_events_la"
    },
    businessHours: {
      monday: { open: "09:00", close: "18:00", isOpen: true },
      tuesday: { open: "09:00", close: "18:00", isOpen: true },
      wednesday: { open: "09:00", close: "18:00", isOpen: true },
      thursday: { open: "09:00", close: "18:00", isOpen: true },
      friday: { open: "09:00", close: "18:00", isOpen: true },
      saturday: { open: "10:00", close: "16:00", isOpen: true },
      sunday: { open: "10:00", close: "16:00", isOpen: true }
    }
  },

  // Hotel Managers
  {
    name: "Grand Palace Hotel",
    email: "reservations@grandpalace.com",
    phone: "+1-555-0126",
    providerType: "Hotel-Manager",
    description: "Luxury 5-star hotel offering world-class amenities, fine dining, and exceptional service in the heart of the city.",
    location: {
      address: "1000 Luxury Boulevard",
      city: "Miami",
      state: "FL",
      country: "USA",
      coordinates: { latitude: 25.7617, longitude: -80.1918 }
    },
    rating: 4.7,
    reviewCount: 445,
    images: [
      { url: "https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800", alt: "Grand Palace Hotel Exterior", isPrimary: true },
      { url: "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=800", alt: "Luxury Hotel Room", isPrimary: false }
    ],
    isVerified: true,
    socialMedia: {
      website: "https://grandpalace.com",
      instagram: "@grandpalace_miami"
    },
    businessHours: {
      monday: { open: "24/7", close: "24/7", isOpen: true },
      tuesday: { open: "24/7", close: "24/7", isOpen: true },
      wednesday: { open: "24/7", close: "24/7", isOpen: true },
      thursday: { open: "24/7", close: "24/7", isOpen: true },
      friday: { open: "24/7", close: "24/7", isOpen: true },
      saturday: { open: "24/7", close: "24/7", isOpen: true },
      sunday: { open: "24/7", close: "24/7", isOpen: true }
    }
  },

  // Tour Guides
  {
    name: "Adventure Tours & Guide Services",
    email: "tours@adventureguide.com",
    phone: "+1-555-0127",
    providerType: "Tour-Guide",
    description: "Professional tour guide service offering city tours, nature excursions, and cultural experiences with local expertise.",
    location: {
      address: "321 Adventure Lane",
      city: "Denver",
      state: "CO",
      country: "USA",
      coordinates: { latitude: 39.7392, longitude: -104.9903 }
    },
    rating: 4.8,
    reviewCount: 178,
    images: [
      { url: "https://images.unsplash.com/photo-1488646953014-85cb44e25828?w=800", alt: "Mountain Tour Guide", isPrimary: true },
      { url: "https://images.unsplash.com/photo-1551632811-561732d1e306?w=800", alt: "City Tour Group", isPrimary: false }
    ],
    isVerified: true,
    socialMedia: {
      website: "https://adventureguide.com",
      instagram: "@adventure_tours_co"
    },
    businessHours: {
      monday: { open: "08:00", close: "18:00", isOpen: true },
      tuesday: { open: "08:00", close: "18:00", isOpen: true },
      wednesday: { open: "08:00", close: "18:00", isOpen: true },
      thursday: { open: "08:00", close: "18:00", isOpen: true },
      friday: { open: "08:00", close: "18:00", isOpen: true },
      saturday: { open: "07:00", close: "19:00", isOpen: true },
      sunday: { open: "07:00", close: "19:00", isOpen: true }
    }
  }
];

const sampleServices = [
  // Food Provider Services
  {
    providerId: null, // Will be set after provider creation
    name: "Romantic Dinner for Two",
    description: "Intimate 3-course dinner with wine pairing in our private dining room",
    serviceType: "Dining Experience",
    category: "food packages",
    price: 120,
    currency: "USD",
    duration: "2 hours",
    capacity: 2,
    availability: {
      startDate: new Date(),
      endDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000), // 1 year from now
      isAvailable: true
    },
    images: [
      { url: "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=800", alt: "Romantic Dinner Setup", isPrimary: true }
    ],
    features: ["Wine Pairing", "Private Dining", "Chef's Special", "Live Music"],
    inclusions: ["3-course meal", "Wine selection", "Dessert", "Coffee/Tea"],
    exclusions: ["Additional drinks", "Gratuity"],
    termsAndConditions: "Reservation required 24 hours in advance",
    cancellationPolicy: "Free cancellation up to 4 hours before reservation"
  },
  {
    providerId: null,
    name: "Family Feast Package",
    description: "Complete family meal with appetizers, main courses, and desserts for up to 6 people",
    serviceType: "Family Dining",
    category: "food packages",
    price: 85,
    currency: "USD",
    duration: "1.5 hours",
    capacity: 6,
    availability: {
      startDate: new Date(),
      endDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
      isAvailable: true
    },
    images: [
      { url: "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=800", alt: "Family Feast", isPrimary: true }
    ],
    features: ["Family-friendly", "Kid's menu available", "Large portions", "Takeout option"],
    inclusions: ["Appetizers", "Main courses", "Desserts", "Soft drinks"],
    exclusions: ["Alcoholic beverages", "Additional sides"],
    termsAndConditions: "Advance booking recommended for weekends",
    cancellationPolicy: "Free cancellation up to 2 hours before"
  },

  // Event Manager Services
  {
    providerId: null,
    name: "Wedding Reception Package",
    description: "Complete wedding reception planning including venue, catering, decoration, and entertainment",
    serviceType: "Wedding Planning",
    category: "Events",
    price: 5000,
    currency: "USD",
    duration: "6 hours",
    capacity: 100,
    availability: {
      startDate: new Date(),
      endDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
      isAvailable: true
    },
    images: [
      { url: "https://images.unsplash.com/photo-1519741497674-611481863552?w=800", alt: "Wedding Reception", isPrimary: true }
    ],
    features: ["Full planning", "Venue decoration", "Catering", "Photography", "Music/DJ"],
    inclusions: ["Venue rental", "Food & beverages", "Decoration", "Entertainment", "Coordination"],
    exclusions: ["Wedding dress", "Rings", "Transportation"],
    termsAndConditions: "50% deposit required, final payment 2 weeks before event",
    cancellationPolicy: "50% refund if cancelled 30+ days before, 25% if 15-30 days before"
  },
  {
    providerId: null,
    name: "Corporate Event Tickets",
    description: "Professional corporate event planning with networking opportunities and business catering",
    serviceType: "Corporate Events",
    category: "tickets",
    price: 150,
    currency: "USD",
    duration: "4 hours",
    capacity: 50,
    availability: {
      startDate: new Date(),
      endDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
      isAvailable: true
    },
    images: [
      { url: "https://images.unsplash.com/photo-1511578314322-379afb476865?w=800", alt: "Corporate Event", isPrimary: true }
    ],
    features: ["Networking", "Business catering", "Presentation setup", "Name tags"],
    inclusions: ["Event ticket", "Meal", "Networking materials", "Presentation space"],
    exclusions: ["Transportation", "Accommodation"],
    termsAndConditions: "Business attire required",
    cancellationPolicy: "Full refund if cancelled 48+ hours before"
  },

  // Hotel Manager Services
  {
    providerId: null,
    name: "Deluxe Suite Package",
    description: "Luxury suite with ocean view, premium amenities, and concierge service",
    serviceType: "Accommodation",
    category: "Hotels",
    price: 350,
    currency: "USD",
    duration: "1 night",
    capacity: 2,
    availability: {
      startDate: new Date(),
      endDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
      isAvailable: true
    },
    images: [
      { url: "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=800", alt: "Deluxe Suite", isPrimary: true }
    ],
    features: ["Ocean view", "King bed", "Mini bar", "Room service", "Concierge"],
    inclusions: ["Room", "Breakfast", "WiFi", "Gym access", "Pool access"],
    exclusions: ["Spa services", "Additional meals", "Laundry"],
    termsAndConditions: "Check-in 3 PM, Check-out 11 AM",
    cancellationPolicy: "Free cancellation up to 24 hours before check-in"
  },
  {
    providerId: null,
    name: "Executive Room Package",
    description: "Comfortable executive room with business amenities and city view",
    serviceType: "Business Accommodation",
    category: "Rooms",
    price: 180,
    currency: "USD",
    duration: "1 night",
    capacity: 2,
    availability: {
      startDate: new Date(),
      endDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
      isAvailable: true
    },
    images: [
      { url: "https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=800", alt: "Executive Room", isPrimary: true }
    ],
    features: ["City view", "Work desk", "High-speed WiFi", "Coffee maker", "Business center access"],
    inclusions: ["Room", "Breakfast", "WiFi", "Gym access"],
    exclusions: ["Room service", "Spa access", "Pool access"],
    termsAndConditions: "Business center access included",
    cancellationPolicy: "Free cancellation up to 48 hours before check-in"
  },

  // Tour Guide Services
  {
    providerId: null,
    name: "City Heritage Walking Tour",
    description: "Guided walking tour through historic downtown with local stories and cultural insights",
    serviceType: "City Tour",
    category: "trip",
    price: 45,
    currency: "USD",
    duration: "3 hours",
    capacity: 15,
    availability: {
      startDate: new Date(),
      endDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
      isAvailable: true
    },
    images: [
      { url: "https://images.unsplash.com/photo-1551632811-561732d1e306?w=800", alt: "City Walking Tour", isPrimary: true }
    ],
    features: ["Local guide", "Historic sites", "Cultural stories", "Photo opportunities"],
    inclusions: ["Guide", "Map", "Water bottle", "Small snack"],
    exclusions: ["Meals", "Transportation", "Entrance fees"],
    termsAndConditions: "Comfortable walking shoes recommended",
    cancellationPolicy: "Full refund if cancelled 24+ hours before"
  },
  {
    providerId: null,
    name: "Mountain Adventure Tour",
    description: "Full-day mountain hiking tour with scenic views and nature photography",
    serviceType: "Adventure Tour",
    category: "tour",
    price: 120,
    currency: "USD",
    duration: "8 hours",
    capacity: 8,
    availability: {
      startDate: new Date(),
      endDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
      isAvailable: true
    },
    images: [
      { url: "https://images.unsplash.com/photo-1488646953014-85cb44e25828?w=800", alt: "Mountain Adventure", isPrimary: true }
    ],
    features: ["Experienced guide", "Safety equipment", "Lunch included", "Photography tips"],
    inclusions: ["Guide", "Safety gear", "Lunch", "Transportation", "First aid"],
    exclusions: ["Personal items", "Camera equipment", "Additional snacks"],
    termsAndConditions: "Physical fitness required, weather dependent",
    cancellationPolicy: "Full refund if cancelled 48+ hours before or due to weather"
  }
];

async function createSampleData() {
  try {
    console.log('Creating sample providers...');
    const createdProviders = await Provider.insertMany(sampleProviders);
    console.log(`Created ${createdProviders.length} providers`);

    console.log('Creating sample services...');
    // Update service provider IDs
    const updatedServices = sampleServices.map((service, index) => {
      const providerIndex = Math.floor(index / 2); // 2 services per provider
      return {
        ...service,
        providerId: createdProviders[providerIndex]._id
      };
    });

    const createdServices = await Service.insertMany(updatedServices);
    console.log(`Created ${createdServices.length} services`);

    console.log('Sample data created successfully!');
  } catch (error) {
    console.error('Error creating sample data:', error);
  } finally {
    mongoose.connection.close();
  }
}

createSampleData();