/**
 * Customer search controller (Legacy - redirects to new search system)
 * This file exists for backward compatibility
 */

import { 
  searchProviders,
  getProviderDetails as getProviderById
} from '../search/searchController.js';

// Legacy search functions that redirect to the new unified search system
export const searchTourGuides = async (req, res) => {
  req.query.provider_type = 'tour_guide';
  return searchProviders(req, res);
};

export const searchFoodProviders = async (req, res) => {
  req.query.provider_type = 'food_provider';
  return searchProviders(req, res);
};

export const searchEvents = async (req, res) => {
  req.query.provider_type = 'event_manager';
  return searchProviders(req, res);
};

export const searchHotels = async (req, res) => {
  req.query.provider_type = 'hotel_manager';
  return searchProviders(req, res);
};

export const getProviderDetails = async (req, res) => {
  req.params.providerId = req.params.providerId;
  return getProviderById(req, res);
};

export default {
  searchTourGuides,
  searchFoodProviders,
  searchEvents,
  searchHotels,
  getProviderDetails
};