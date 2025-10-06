import TourGuideBooking from '../../models/Booking/TourGuideBooking.model.js';
import FoodMenuBooking from '../../models/Booking/FoodMenuBooking.model.js';
import FoodPackageBooking from '../../models/Booking/FoodPackageBooking.model.js';
import EventTicketBooking from '../../models/Booking/EventTicketBooking.model.js';
import ProviderBooking from '../../models/Booking/ProviderBooking.model.js';
import User from '../../models/Auth/User.Model.js';
import { sendEmail } from '../../mail/email.js';

/**
 * Create booking in the appropriate collection based on provider type and booking details
 */
export const createBookingByType = async (req, res) => {
  try {
    const {
      provider_id,
      provider_type,
      booking_type, // 'tour_guide', 'food_menu', 'food_package', 'event_ticket'
      ...bookingData
    } = req.body;

    // Validate tourist
    const tourist = await User.findById(req.user.userId);
    if (!tourist) {
      return res.status(404).json({
        success: false,
        message: 'Tourist not found'
      });
    }

    // Validate provider
    const provider = await User.findById(provider_id);
    if (!provider) {
      return res.status(404).json({
        success: false,
        message: 'Provider not found'
      });
    }

    let booking;
    let bookingModel;
    let bookingPrefix;

    // Route to appropriate collection based on booking type or provider type
    const effectiveBookingType = booking_type || provider_type;

    switch (effectiveBookingType) {
      case 'tour_guide':
        bookingModel = TourGuideBooking;
        bookingPrefix = 'TG';
        booking = new TourGuideBooking({
          tourist_id: req.user.userId,
          tour_guide_id: provider_id,
          booking_type: bookingData.booking_type || 'custom',
          trip_package_id: bookingData.trip_package_id,
          destination: bookingData.destination || bookingData.location,
          tour_type: bookingData.tour_type || 'custom',
          start_date: bookingData.start_date || bookingData.booking_date,
          end_date: bookingData.end_date || bookingData.booking_date,
          number_of_people: bookingData.number_of_people,
          travelers: bookingData.travelers || [],
          contact_name: bookingData.contact_name,
          contact_email: bookingData.contact_email,
          contact_phone: bookingData.contact_phone,
          special_requests: bookingData.special_requests || '',
          language_preference: bookingData.language_preference || 'English',
          dietary_requirements: bookingData.dietary_requirements || [],
          accessibility_requirements: bookingData.accessibility_requirements || [],
          transportation_required: bookingData.transportation_required || false,
          accommodation_required: bookingData.accommodation_required || false,
          meals_required: bookingData.meals_required || false,
          custom_itinerary: bookingData.custom_itinerary || '',
          emergency_contact: bookingData.emergency_contact || {},
          base_price: bookingData.estimated_price || bookingData.base_price || 0,
          total_amount: bookingData.final_price || bookingData.total_amount || 0
        });
        break;

      case 'food_menu':
        bookingModel = FoodMenuBooking;
        bookingPrefix = 'FMB';
        booking = new FoodMenuBooking({
          tourist_id: req.user.userId,
          provider_id: provider_id,
          items: bookingData.items || [],
          booking_date: bookingData.booking_date,
          delivery_time: bookingData.start_time || bookingData.delivery_time,
          service_type: bookingData.service_type || 'delivery',
          delivery_address: bookingData.delivery_address ? {
            street: bookingData.delivery_address,
            city: bookingData.service_details?.city || '',
            state: bookingData.service_details?.state || '',
            country: bookingData.service_details?.country || ''
          } : {},
          location_notes: bookingData.location || '',
          contact_name: bookingData.contact_name,
          contact_email: bookingData.contact_email,
          contact_phone: bookingData.contact_phone,
          dietary_restrictions: bookingData.service_details?.dietary_restrictions || [],
          allergies: bookingData.service_details?.allergies || [],
          special_requests: bookingData.special_requests || '',
          subtotal: bookingData.estimated_price || 0,
          total_amount: bookingData.final_price || bookingData.total_amount || 0
        });
        break;

      case 'food_package':
        bookingModel = FoodPackageBooking;
        bookingPrefix = 'FPB';
        booking = new FoodPackageBooking({
          tourist_id: req.user.userId,
          provider_id: provider_id,
          package_id: bookingData.package_id,
          package_name: bookingData.package_name || 'Food Package',
          number_of_packages: bookingData.number_of_packages || 1,
          booking_date: bookingData.booking_date,
          delivery_time: bookingData.start_time || bookingData.delivery_time,
          service_type: bookingData.service_type || 'delivery',
          event_type: bookingData.service_details?.event_type || 'other',
          event_date: bookingData.service_details?.event_date || bookingData.booking_date,
          guest_count: bookingData.service_details?.expected_guests || bookingData.number_of_people,
          delivery_address: bookingData.delivery_address ? {
            street: bookingData.delivery_address,
            city: bookingData.service_details?.city || '',
            state: bookingData.service_details?.state || '',
            country: bookingData.service_details?.country || ''
          } : {},
          location_notes: bookingData.location || '',
          contact_name: bookingData.contact_name,
          contact_email: bookingData.contact_email,
          contact_phone: bookingData.contact_phone,
          dietary_restrictions: bookingData.service_details?.dietary_restrictions || [],
          special_requests: bookingData.special_requests || '',
          customization_requests: bookingData.service_details?.customization_requests || '',
          package_price: bookingData.estimated_price || 0,
          subtotal: bookingData.estimated_price || 0,
          total_amount: bookingData.final_price || bookingData.total_amount || 0
        });
        break;

      case 'event_ticket':
      case 'event_manager':
        bookingModel = EventTicketBooking;
        bookingPrefix = 'ETB';
        booking = new EventTicketBooking({
          tourist_id: req.user.userId,
          event_id: bookingData.event_id,
          event_manager_id: provider_id,
          event_title: bookingData.event_title || 'Event Booking',
          event_date: bookingData.event_date || bookingData.booking_date,
          event_location: bookingData.event_location || bookingData.location,
          event_category: bookingData.event_category || bookingData.service_details?.event_type,
          number_of_tickets: bookingData.number_of_tickets || bookingData.number_of_people,
          ticket_type: bookingData.ticket_type || 'regular',
          attendees: bookingData.attendees || [],
          contact_name: bookingData.contact_name,
          contact_email: bookingData.contact_email,
          contact_phone: bookingData.contact_phone,
          special_requests: bookingData.special_requests || '',
          dietary_requirements: bookingData.service_details?.dietary_requirements || [],
          accessibility_needs: bookingData.accessibility_needs || [],
          ticket_price: bookingData.estimated_price || 0,
          subtotal: bookingData.estimated_price || 0,
          total_amount: bookingData.final_price || bookingData.total_amount || 0
        });
        break;

      default:
        // Fallback to generic ProviderBooking for unknown types
        bookingModel = ProviderBooking;
        bookingPrefix = 'PB';
        booking = new ProviderBooking({
          tourist_id: req.user.userId,
          provider_id: provider_id,
          provider_type: provider_type,
          booking_date: bookingData.booking_date,
          start_time: bookingData.start_time,
          end_time: bookingData.end_time,
          number_of_people: bookingData.number_of_people,
          contact_name: bookingData.contact_name,
          contact_email: bookingData.contact_email,
          contact_phone: bookingData.contact_phone,
          special_requests: bookingData.special_requests || '',
          location: bookingData.location || '',
          estimated_price: bookingData.estimated_price || 0,
          final_price: bookingData.final_price || 0,
          service_details: bookingData.service_details || {}
        });
        break;
    }

    // Calculate total if method exists
    if (booking.calculateTotal) {
      booking.calculateTotal();
    }

    // Save booking
    await booking.save();

    // Send notification email to provider
    try {
      await sendEmail({
        to: provider.email,
        subject: `New ${effectiveBookingType.replace('_', ' ')} Booking Request`,
        template: 'booking_request',
        data: {
          provider_name: provider.name,
          tourist_name: tourist.name,
          booking_number: booking.booking_number || booking.booking_reference,
          booking_date: new Date(bookingData.booking_date).toLocaleDateString(),
          total_amount: booking.total_amount || booking.final_price || 0,
          booking_type: effectiveBookingType
        }
      });
    } catch (emailError) {
      console.error('Failed to send booking notification:', emailError);
    }

    // Populate booking for response
    const populatedBooking = await bookingModel.findById(booking._id)
      .populate('tourist_id', 'name email contact_number')
      .populate(effectiveBookingType === 'tour_guide' ? 'tour_guide_id' : 
               effectiveBookingType === 'event_ticket' ? 'event_manager_id' : 'provider_id', 
               'name email contact_number');

    res.status(201).json({
      success: true,
      message: `${effectiveBookingType.replace('_', ' ')} booking created successfully`,
      data: { 
        booking: populatedBooking,
        booking_type: effectiveBookingType,
        collection: bookingModel.collection.collectionName
      }
    });

  } catch (error) {
    console.error('Create booking by type error:', error);
    res.status(500).json({
      success: false,
      message: 'Error creating booking',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Booking creation failed'
    });
  }
};

/**
 * Migrate existing ProviderBookings to appropriate collections
 */
export const migrateExistingBookings = async (req, res) => {
  try {
    const existingBookings = await ProviderBooking.find({});
    let migrated = 0;
    let errors = 0;

    for (const oldBooking of existingBookings) {
      try {
        let newBooking;
        const provider = await User.findById(oldBooking.provider_id);
        
        if (!provider) {
          console.log(`Provider not found for booking ${oldBooking._id}`);
          errors++;
          continue;
        }

        const bookingType = oldBooking.provider_type;

        switch (bookingType) {
          case 'tour_guide':
            // Check if already migrated
            const existingTourBooking = await TourGuideBooking.findOne({
              tourist_id: oldBooking.tourist_id,
              tour_guide_id: oldBooking.provider_id,
              createdAt: oldBooking.createdAt
            });
            
            if (!existingTourBooking) {
              newBooking = new TourGuideBooking({
                tourist_id: oldBooking.tourist_id,
                tour_guide_id: oldBooking.provider_id,
                booking_type: 'custom',
                destination: oldBooking.service_details?.tour_location || oldBooking.location || 'Tour Destination',
                tour_type: oldBooking.service_details?.tour_type || 'custom',
                start_date: oldBooking.booking_date,
                end_date: oldBooking.booking_date,
                number_of_people: oldBooking.number_of_people,
                contact_name: oldBooking.contact_name,
                contact_email: oldBooking.contact_email,
                contact_phone: oldBooking.contact_phone,
                special_requests: oldBooking.special_requests,
                language_preference: oldBooking.service_details?.languages_required?.[0] || 'English',
                base_price: oldBooking.estimated_price,
                total_amount: oldBooking.final_price || oldBooking.estimated_price,
                status: oldBooking.status === 'approved' ? 'confirmed' : oldBooking.status,
                guide_response: oldBooking.provider_response,
                response_date: oldBooking.response_date,
                createdAt: oldBooking.createdAt,
                updatedAt: oldBooking.updatedAt
              });
              await newBooking.save();
              migrated++;
            }
            break;

          case 'food_provider':
            // Check if already migrated
            const existingFoodBooking = await FoodMenuBooking.findOne({
              tourist_id: oldBooking.tourist_id,
              provider_id: oldBooking.provider_id,
              createdAt: oldBooking.createdAt
            });
            
            if (!existingFoodBooking) {
              newBooking = new FoodMenuBooking({
                tourist_id: oldBooking.tourist_id,
                provider_id: oldBooking.provider_id,
                items: [], // Will need to be populated separately
                booking_date: oldBooking.booking_date,
                delivery_time: oldBooking.start_time || '12:00',
                service_type: 'delivery',
                delivery_address: {
                  street: oldBooking.service_details?.delivery_address || oldBooking.location || ''
                },
                contact_name: oldBooking.contact_name,
                contact_email: oldBooking.contact_email,
                contact_phone: oldBooking.contact_phone,
                dietary_restrictions: oldBooking.service_details?.dietary_restrictions || [],
                special_requests: oldBooking.special_requests,
                subtotal: oldBooking.estimated_price,
                total_amount: oldBooking.final_price || oldBooking.estimated_price,
                status: oldBooking.status === 'approved' ? 'accepted' : oldBooking.status,
                provider_response: oldBooking.provider_response,
                response_date: oldBooking.response_date,
                createdAt: oldBooking.createdAt,
                updatedAt: oldBooking.updatedAt
              });
              await newBooking.save();
              migrated++;
            }
            break;

          case 'event_manager':
            // Check if already migrated
            const existingEventBooking = await EventTicketBooking.findOne({
              tourist_id: oldBooking.tourist_id,
              event_manager_id: oldBooking.provider_id,
              createdAt: oldBooking.createdAt
            });
            
            if (!existingEventBooking) {
              newBooking = new EventTicketBooking({
                tourist_id: oldBooking.tourist_id,
                event_manager_id: oldBooking.provider_id,
                event_title: oldBooking.service_details?.event_type || 'Event Booking',
                event_date: oldBooking.booking_date,
                event_location: oldBooking.service_details?.event_venue || oldBooking.location,
                event_category: oldBooking.service_details?.event_type || 'other',
                number_of_tickets: oldBooking.number_of_people,
                ticket_type: 'regular',
                contact_name: oldBooking.contact_name,
                contact_email: oldBooking.contact_email,
                contact_phone: oldBooking.contact_phone,
                special_requests: oldBooking.special_requests,
                ticket_price: oldBooking.estimated_price,
                subtotal: oldBooking.estimated_price,
                total_amount: oldBooking.final_price || oldBooking.estimated_price,
                status: oldBooking.status === 'approved' ? 'accepted' : oldBooking.status,
                manager_response: oldBooking.provider_response,
                response_date: oldBooking.response_date,
                createdAt: oldBooking.createdAt,
                updatedAt: oldBooking.updatedAt
              });
              await newBooking.save();
              migrated++;
            }
            break;

          default:
            console.log(`Unknown provider type: ${bookingType} for booking ${oldBooking._id}`);
            errors++;
            break;
        }
      } catch (error) {
        console.error(`Error migrating booking ${oldBooking._id}:`, error);
        errors++;
      }
    }

    res.status(200).json({
      success: true,
      message: 'Migration completed',
      data: {
        total_bookings: existingBookings.length,
        migrated: migrated,
        errors: errors,
        remaining: existingBookings.length - migrated
      }
    });

  } catch (error) {
    console.error('Migration error:', error);
    res.status(500).json({
      success: false,
      message: 'Error during migration',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Migration failed'
    });
  }
};

export default {
  createBookingByType,
  migrateExistingBookings
};