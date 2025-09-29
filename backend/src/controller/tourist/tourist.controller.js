/**
 * Tourist controller for searching and booking services
 * Handles filtering providers and making bookings
 */

import User from '../../models/Auth/User.Model.js';
import HotelRoom from '../../models/Hotel_Manager/hotel_rooms.model.js';
import Event from '../../models/Events/Event.Model.js';
import FoodItem from '../../models/FoodItem.Model.js';
import Booking from '../../models/Booking/Booking.model.js';
import FoodOrder from '../../models/Food/FoodOrder.model.js';
import EventBooking from '../../models/EventBookings/EventBooking.js';
import RoomBooking from '../../models/Hotel_Manager/room_booking.js';

/**
 * Search and filter service providers
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
export const searchProviders = async (req, res) => {
  try {
    const {
      provider_type,
      location,
      date_from,
      date_to,
      cuisine_type,
      event_category,
      min_price,
      max_price,
      rating,
      page = 1,
      limit = 10,
      sort_by = 'rating',
      sort_order = 'desc'
    } = req.query;

    // Build base query for approved providers
    let query = {
      verification_status: 'verified',
      is_active: true
    };

    // Filter by provider type
    if (provider_type && provider_type !== 'all') {
      query.primary_role = provider_type;
    } else {
      query.primary_role = { $in: ['tour_guide', 'food_provider', 'event_manager', 'hotel_manager'] };
    }

    // Add role-specific filters
    if (provider_type === 'food_provider' && cuisine_type) {
      query['roles.food_provider.cuisine_type'] = { $in: cuisine_type.split(',') };
    }

    // Get providers
    const skip = (page - 1) * limit;
    const sortObj = {};
    sortObj[sort_by] = sort_order === 'asc' ? 1 : -1;

    const providers = await User.find(query)
      .skip(skip)
      .limit(parseInt(limit))
      .sort(sortObj)
      .select('-password_hash');

    // Get additional data based on provider type
    const enrichedProviders = await Promise.all(providers.map(async (provider) => {
      const baseData = {
        id: provider._id,
        name: provider.name,
        email: provider.email,
        contact_number: provider.contact_number,
        profile_picture: provider.profile_picture,
        primary_role: provider.primary_role,
        role_data: provider.roles[provider.primary_role]
      };

      // Add type-specific data
      switch (provider.primary_role) {
        case 'hotel_manager':
          const rooms = await HotelRoom.find({ 
            hotel_manager: provider._id,
            is_available: true 
          }).limit(5);
          baseData.available_rooms = rooms.length;
          baseData.sample_rooms = rooms;
          break;

        case 'event_manager':
          const events = await Event.find({ 
            organizer: provider._id,
            date: { $gte: new Date() }
          }).limit(5);
          baseData.upcoming_events = events.length;
          baseData.sample_events = events;
          break;

        case 'food_provider':
          const foodItems = await FoodItem.find({ 
            provider: provider._id,
            is_available: true 
          }).limit(5);
          baseData.menu_items = foodItems.length;
          baseData.sample_menu = foodItems;
          break;

        case 'tour_guide':
          // Tour guide specific data already in role_data
          baseData.hourly_rate = provider.roles.tour_guide?.hourly_rate;
          baseData.languages = provider.roles.tour_guide?.languages_spoken;
          baseData.specializations = provider.roles.tour_guide?.specializations;
          break;
      }

      return baseData;
    }));

    const total = await User.countDocuments(query);

    res.status(200).json({
      success: true,
      data: enrichedProviders,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });

  } catch (error) {
    console.error('Search providers error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to search providers',
      error: process.env.NODE_ENV === 'development' ? error.message : 'An error occurred'
    });
  }
};

/**
 * Filter hotels by location and date
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
export const filterHotels = async (req, res) => {
  try {
    const {
      location,
      check_in,
      check_out,
      guests,
      min_price,
      max_price,
      amenities,
      rating,
      page = 1,
      limit = 10
    } = req.query;

    // Get verified hotel managers
    const hotelManagers = await User.find({
      primary_role: 'hotel_manager',
      verification_status: 'verified',
      'roles.hotel_manager.approval_status': 'approved',
      is_active: true
    });

    const hotelManagerIds = hotelManagers.map(hm => hm._id);

    // Build room query
    let roomQuery = {
      hotel_manager: { $in: hotelManagerIds },
      is_available: true
    };

    if (min_price) roomQuery.price_per_night = { $gte: parseFloat(min_price) };
    if (max_price) roomQuery.price_per_night = { ...roomQuery.price_per_night, $lte: parseFloat(max_price) };
    if (guests) roomQuery.max_occupancy = { $gte: parseInt(guests) };

    // Check for availability in date range
    if (check_in && check_out) {
      const bookedRooms = await RoomBooking.find({
        $or: [
          {
            check_in_date: { $lte: new Date(check_out) },
            check_out_date: { $gte: new Date(check_in) }
          }
        ],
        status: { $ne: 'cancelled' }
      }).distinct('room');

      roomQuery._id = { $nin: bookedRooms };
    }

    const skip = (page - 1) * limit;
    const rooms = await HotelRoom.find(roomQuery)
      .populate('hotel_manager', 'name email contact_number profile_picture roles.hotel_manager')
      .skip(skip)
      .limit(parseInt(limit))
      .sort({ price_per_night: 1 });

    const total = await HotelRoom.countDocuments(roomQuery);

    // Group rooms by hotel
    const hotelGroups = {};
    rooms.forEach(room => {
      const hotelId = room.hotel_manager._id.toString();
      if (!hotelGroups[hotelId]) {
        hotelGroups[hotelId] = {
          hotel: {
            id: room.hotel_manager._id,
            name: room.hotel_manager.roles.hotel_manager.hotel_name,
            description: room.hotel_manager.roles.hotel_manager.description,
            facilities: room.hotel_manager.roles.hotel_manager.facilities,
            contact: room.hotel_manager.contact_number,
            email: room.hotel_manager.email
          },
          rooms: []
        };
      }
      hotelGroups[hotelId].rooms.push(room);
    });

    res.status(200).json({
      success: true,
      data: Object.values(hotelGroups),
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });

  } catch (error) {
    console.error('Filter hotels error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to filter hotels',
      error: process.env.NODE_ENV === 'development' ? error.message : 'An error occurred'
    });
  }
};

/**
 * Filter food providers
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
export const filterFoodProviders = async (req, res) => {
  try {
    const {
      location,
      cuisine_type,
      delivery_available,
      min_price,
      max_price,
      rating,
      page = 1,
      limit = 10
    } = req.query;

    // Get verified food providers
    let providerQuery = {
      primary_role: 'food_provider',
      verification_status: 'verified',
      'roles.food_provider.approval_status': 'approved',
      is_active: true
    };

    if (cuisine_type) {
      providerQuery['roles.food_provider.cuisine_type'] = { $in: cuisine_type.split(',') };
    }

    if (location) {
      providerQuery['roles.food_provider.delivery_areas'] = { $in: [location] };
    }

    const foodProviders = await User.find(providerQuery);
    const providerIds = foodProviders.map(fp => fp._id);

    // Get menu items
    let menuQuery = {
      provider: { $in: providerIds },
      is_available: true
    };

    if (min_price) menuQuery.price = { $gte: parseFloat(min_price) };
    if (max_price) menuQuery.price = { ...menuQuery.price, $lte: parseFloat(max_price) };

    const skip = (page - 1) * limit;
    
    // Get providers with their menu items
    const providersWithMenu = await Promise.all(foodProviders.slice(skip, skip + limit).map(async (provider) => {
      const menuItems = await FoodItem.find({
        provider: provider._id,
        is_available: true
      }).limit(10);

      return {
        provider: {
          id: provider._id,
          name: provider.name,
          business_name: provider.roles.food_provider.business_name,
          description: provider.roles.food_provider.description,
          cuisine_type: provider.roles.food_provider.cuisine_type,
          delivery_areas: provider.roles.food_provider.delivery_areas,
          contact: provider.contact_number,
          email: provider.email,
          profile_picture: provider.profile_picture
        },
        menu_items: menuItems,
        total_items: await FoodItem.countDocuments({ provider: provider._id, is_available: true })
      };
    }));

    res.status(200).json({
      success: true,
      data: providersWithMenu,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: foodProviders.length,
        pages: Math.ceil(foodProviders.length / limit)
      }
    });

  } catch (error) {
    console.error('Filter food providers error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to filter food providers',
      error: process.env.NODE_ENV === 'development' ? error.message : 'An error occurred'
    });
  }
};

/**
 * Filter events
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
export const filterEvents = async (req, res) => {
  try {
    const {
      location,
      date_from,
      date_to,
      category,
      min_price,
      max_price,
      page = 1,
      limit = 10
    } = req.query;

    // Get verified event managers
    const eventManagers = await User.find({
      primary_role: 'event_manager',
      verification_status: 'verified',
      'roles.event_manager.approval_status': 'approved',
      is_active: true
    });

    const managerIds = eventManagers.map(em => em._id);

    // Build event query
    let eventQuery = {
      organizer: { $in: managerIds },
      status: 'upcoming'
    };

    if (location) eventQuery.location = { $regex: location, $options: 'i' };
    if (category) eventQuery.category = category;
    if (date_from) eventQuery.date = { $gte: new Date(date_from) };
    if (date_to) eventQuery.date = { ...eventQuery.date, $lte: new Date(date_to) };
    if (min_price) eventQuery.ticket_price = { $gte: parseFloat(min_price) };
    if (max_price) eventQuery.ticket_price = { ...eventQuery.ticket_price, $lte: parseFloat(max_price) };

    const skip = (page - 1) * limit;
    const events = await Event.find(eventQuery)
      .populate('organizer', 'name email contact_number profile_picture roles.event_manager')
      .skip(skip)
      .limit(parseInt(limit))
      .sort({ date: 1 });

    const total = await Event.countDocuments(eventQuery);

    // Format events with organizer info
    const formattedEvents = events.map(event => ({
      event: {
        id: event._id,
        title: event.title,
        description: event.description,
        date: event.date,
        location: event.location,
        category: event.category,
        ticket_price: event.ticket_price,
        max_attendees: event.max_attendees,
        available_tickets: event.max_attendees - (event.booked_tickets || 0)
      },
      organizer: {
        id: event.organizer._id,
        name: event.organizer.name,
        organization_name: event.organizer.roles.event_manager.organization_name,
        contact: event.organizer.contact_number,
        email: event.organizer.email
      }
    }));

    res.status(200).json({
      success: true,
      data: formattedEvents,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });

  } catch (error) {
    console.error('Filter events error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to filter events',
      error: process.env.NODE_ENV === 'development' ? error.message : 'An error occurred'
    });
  }
};

/**
 * Filter tour guides
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
export const filterTourGuides = async (req, res) => {
  try {
    const {
      location,
      date,
      languages,
      specializations,
      min_rate,
      max_rate,
      experience_level,
      page = 1,
      limit = 10
    } = req.query;

    // Build query for tour guides
    let query = {
      primary_role: 'tour_guide',
      verification_status: 'verified',
      'roles.tour_guide.approval_status': 'approved',
      is_active: true
    };

    if (languages) {
      const langArray = languages.split(',');
      query['roles.tour_guide.languages_spoken'] = { $in: langArray };
    }

    if (specializations) {
      const specArray = specializations.split(',');
      query['roles.tour_guide.specializations'] = { $in: specArray };
    }

    if (experience_level) {
      query['roles.tour_guide.experience_level'] = experience_level;
    }

    if (min_rate) {
      query['roles.tour_guide.hourly_rate'] = { $gte: parseFloat(min_rate) };
    }

    if (max_rate) {
      query['roles.tour_guide.hourly_rate'] = { 
        ...query['roles.tour_guide.hourly_rate'], 
        $lte: parseFloat(max_rate) 
      };
    }

    const skip = (page - 1) * limit;
    const tourGuides = await User.find(query)
      .skip(skip)
      .limit(parseInt(limit))
      .sort({ 'roles.tour_guide.hourly_rate': 1 });

    const total = await User.countDocuments(query);

    // Check availability for specific date if provided
    let formattedGuides = tourGuides.map(guide => ({
      id: guide._id,
      name: guide.name,
      email: guide.email,
      contact_number: guide.contact_number,
      profile_picture: guide.profile_picture,
      bio: guide.roles.tour_guide.bio,
      experience_level: guide.roles.tour_guide.experience_level,
      languages_spoken: guide.roles.tour_guide.languages_spoken,
      specializations: guide.roles.tour_guide.specializations,
      hourly_rate: guide.roles.tour_guide.hourly_rate,
      license_number: guide.roles.tour_guide.license_number
    }));

    // Check availability if date is provided
    if (date) {
      const bookingDate = new Date(date);
      const bookings = await Booking.find({
        provider: { $in: tourGuides.map(g => g._id) },
        booking_date: {
          $gte: new Date(bookingDate.setHours(0, 0, 0, 0)),
          $lt: new Date(bookingDate.setHours(23, 59, 59, 999))
        },
        status: { $ne: 'cancelled' }
      });

      const bookedGuideIds = bookings.map(b => b.provider.toString());
      formattedGuides = formattedGuides.map(guide => ({
        ...guide,
        available: !bookedGuideIds.includes(guide.id.toString())
      }));
    }

    res.status(200).json({
      success: true,
      data: formattedGuides,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });

  } catch (error) {
    console.error('Filter tour guides error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to filter tour guides',
      error: process.env.NODE_ENV === 'development' ? error.message : 'An error occurred'
    });
  }
};