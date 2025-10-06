import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/tourvana', {
  useNewUrlParser: true,
  useUnifiedTopology: true,
});

// Import models
import User from './src/models/Auth/User.Model.js';
import Provider from './src/models/Provider/Provider.model.js';
import Service from './src/models/Service/Service.model.js';
import Booking from './src/models/Booking/Booking.model.js';

// Routes
app.get('/', (req, res) => {
    res.json({ message: 'Welcome to the Tourvana backend API!' });
});

// Provider routes
app.get('/api/providers', async (req, res) => {
  try {
    const providers = await Provider.find({ isActive: true }).populate('images');
    res.json(providers);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/providers/:id', async (req, res) => {
  try {
    const provider = await Provider.findById(req.params.id).populate('images');
    if (!provider) {
      return res.status(404).json({ error: 'Provider not found' });
    }
    res.json(provider);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/providers/type/:type', async (req, res) => {
  try {
    const providers = await Provider.find({ 
      providerType: req.params.type, 
      isActive: true 
    }).populate('images');
    res.json(providers);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Service routes
app.get('/api/services', async (req, res) => {
  try {
    const { providerId, category, serviceType } = req.query;
    let query = { isActive: true };
    
    if (providerId) query.providerId = providerId;
    if (category) query.category = category;
    if (serviceType) query.serviceType = serviceType;
    
    const services = await Service.find(query)
      .populate('providerId', 'name providerType location')
      .populate('images');
    res.json(services);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/services/:id', async (req, res) => {
  try {
    const service = await Service.findById(req.params.id)
      .populate('providerId', 'name providerType location rating')
      .populate('images');
    if (!service) {
      return res.status(404).json({ error: 'Service not found' });
    }
    res.json(service);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Booking routes
app.post('/api/bookings', async (req, res) => {
  try {
    const booking = new Booking(req.body);
    await booking.save();
    res.status(201).json(booking);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

app.get('/api/bookings/tourist/:touristId', async (req, res) => {
  try {
    const bookings = await Booking.find({ touristId: req.params.touristId })
      .populate('providerId', 'name providerType')
      .populate('serviceId', 'name serviceType category')
      .sort({ bookingDate: -1 });
    res.json(bookings);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.put('/api/bookings/:id/status', async (req, res) => {
  try {
    const { status } = req.body;
    const booking = await Booking.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );
    if (!booking) {
      return res.status(404).json({ error: 'Booking not found' });
    }
    res.json(booking);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Search routes
app.get('/api/search', async (req, res) => {
  try {
    const { q, type, location } = req.query;
    let providerQuery = { isActive: true };
    let serviceQuery = { isActive: true };
    
    if (type) {
      providerQuery.providerType = type;
    }
    
    if (location) {
      providerQuery['location.city'] = new RegExp(location, 'i');
    }
    
    if (q) {
      const searchRegex = new RegExp(q, 'i');
      providerQuery.$or = [
        { name: searchRegex },
        { description: searchRegex }
      ];
      serviceQuery.$or = [
        { name: searchRegex },
        { description: searchRegex }
      ];
    }
    
    const [providers, services] = await Promise.all([
      Provider.find(providerQuery).populate('images'),
      Service.find(serviceQuery).populate('providerId', 'name providerType').populate('images')
    ]);
    
    res.json({ providers, services });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

const PORT = process.env.PORT || 8085;
app.listen(PORT, () => {
  console.log(`Tourvana backend server is running at http://localhost:${PORT}`);
});