 
import Package from "../../models/Hotel_Manager/Package.model.js";
import mongoose from "mongoose";

// Create a new package
export const createPackage = async (req, res) => {
    try {
        const hotel_id = req.user.id || req.user._id || req.user.userId;

        console.log("Creating package - User:", req.user);
        console.log("Creating package - Hotel ID:", hotel_id);

        if (!hotel_id) {
            return res.status(400).json({
                success: false,
                message: "Hotel ID is required"
            });
        }

        // Map frontend fields to model fields
        const packageData = {
            hotel_id: hotel_id,
            name: req.body.name || req.body.package_name,
            description: req.body.description,
            price: req.body.price,
            duration: req.body.duration || req.body.duration_nights,
            room_types: Array.isArray(req.body.room_type) 
                ? req.body.room_type 
                : [req.body.room_type],
            inclusions: Array.isArray(req.body.inclusions) 
                ? req.body.inclusions 
                : (typeof req.body.inclusions === 'string' 
                    ? req.body.inclusions.split(',').map(i => i.trim()).filter(i => i) 
                    : []),
            exclusions: req.body.exclusions || [],
            max_guests: req.body.max_guests,
            images: req.body.image_url ? [req.body.image_url] : (req.body.images || []),
            is_active: req.body.is_active !== undefined ? req.body.is_active : true
        };

        console.log("Package data to save:", packageData);

        const newPackage = new Package(packageData);
        await newPackage.save();

        res.status(201).json({
            success: true,
            message: "Package created successfully",
            data: newPackage
        });
    } catch (error) {
        console.error("Error creating package:", error);
        res.status(500).json({
            success: false,
            message: "Failed to create package",
            error: error.message
        });
    }
};

// Get all packages for the authenticated manager
export const getMyPackages = async (req, res) => {
    try {
        const hotel_id = req.user.id || req.user._id || req.user.userId;

        console.log("Fetching packages - User:", req.user);
        console.log("Fetching packages - Hotel ID:", hotel_id);

        if (!hotel_id) {
            return res.status(401).json({
                success: false,
                message: "Hotel ID not found in authentication token"
            });
        }

        const packages = await Package.find({
            hotel_id: hotel_id
        }).sort({ createdAt: -1 });

        console.log("Found packages:", packages.length);

        res.status(200).json({
            success: true,
            count: packages.length,
            data: { packages }
        });
    } catch (error) {
        console.error("Error fetching packages:", error);
        res.status(500).json({
            success: false,
            message: "Failed to fetch packages",
            error: error.message
        });
    }
};

// Get all hotel packages (public or filtered)
export const getAllPackages = async (req, res) => {
    try {
        let filter = { is_active: true };

        if (req.user && req.user.primary_role === 'hotel_manager') {
            const hotel_id = req.user.id || req.user._id || req.user.userId;
            filter = { hotel_id: hotel_id };
        }

        const packages = await Package.find(filter).sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: packages.length,
            data: { packages }
        });
    } catch (error) {
        console.error("Error fetching packages:", error);
        res.status(500).json({
            success: false,
            message: "Failed to fetch packages",
            error: error.message
        });
    }
};

// Get a single package by ID
export const getPackageById = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid package ID format"
            });
        }

        const packageItem = await Package.findById(id);

        if (!packageItem) {
            return res.status(404).json({
                success: false,
                message: "Package not found"
            });
        }

        res.status(200).json({
            success: true,
            data: packageItem
        });
    } catch (error) {
        console.error("Error fetching package:", error);
        res.status(500).json({
            success: false,
            message: "Failed to fetch package",
            error: error.message
        });
    }
};

// Update a package
export const updatePackage = async (req, res) => {
    try {
        const { id } = req.params;

        console.log("=== UPDATE PACKAGE DEBUG ===");
        console.log("req.user:", req.user);

        const hotel_id = req.user?.id || req.user?._id || req.user?.userId;

        console.log("Hotel ID:", hotel_id);

        if (!hotel_id) {
            return res.status(400).json({
                success: false,
                message: "Hotel ID not found in authentication token"
            });
        }

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid package ID format"
            });
        }

        const existingPackage = await Package.findById(id);
        console.log("Existing package:", existingPackage);

        if (!existingPackage) {
            return res.status(404).json({
                success: false,
                message: "Package not found"
            });
        }

        // Verify ownership
        if (existingPackage.hotel_id.toString() !== hotel_id.toString()) {
            return res.status(403).json({
                success: false,
                message: "Unauthorized to update this package"
            });
        }

        // Map frontend fields to model fields
        const updateData = {
            name: req.body.name || req.body.package_name,
            description: req.body.description,
            price: req.body.price,
            duration: req.body.duration || req.body.duration_nights,
            room_types: Array.isArray(req.body.room_type) 
                ? req.body.room_type 
                : [req.body.room_type],
            inclusions: Array.isArray(req.body.inclusions) 
                ? req.body.inclusions 
                : (typeof req.body.inclusions === 'string' 
                    ? req.body.inclusions.split(',').map(i => i.trim()).filter(i => i) 
                    : []),
            exclusions: req.body.exclusions || [],
            max_guests: req.body.max_guests,
            images: req.body.image_url ? [req.body.image_url] : (req.body.images || existingPackage.images),
            is_active: req.body.is_active !== undefined ? req.body.is_active : existingPackage.is_active
        };

        const updatedPackage = await Package.findByIdAndUpdate(
            id,
            updateData,
            { new: true, runValidators: true }
        );

        res.status(200).json({
            success: true,
            message: "Package updated successfully",
            data: updatedPackage
        });
    } catch (error) {
        console.error("Error updating package:", error);
        res.status(500).json({
            success: false,
            message: "Failed to update package",
            error: error.message
        });
    }
};

// Delete a package
export const deletePackage = async (req, res) => {
    try {
        const { id } = req.params;
        console.log("Package ID to delete:", id);

        console.log("=== DELETE PACKAGE DEBUG ===");
        console.log("req.user:", req.user);

        const hotel_id = req.user?.id || req.user?._id || req.user?.userId;

        console.log("Hotel ID:", hotel_id);

        if (!hotel_id) {
            return res.status(400).json({
                success: false,
                message: "Hotel ID not found in authentication token"
            });
        }

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid package ID format"
            });
        }

        const existingPackage = await Package.findById(id);
        console.log("Existing package:", existingPackage);

        if (!existingPackage) {
            return res.status(404).json({
                success: false,
                message: "Package not found"
            });
        }

        // Verify ownership
        const packageHotelId = existingPackage.hotel_id?.toString();
        const userHotelId = hotel_id.toString();
        console.log("Package hotel_id:", packageHotelId);
        console.log("User hotel_id:", userHotelId);
        console.log("Match:", packageHotelId === userHotelId);

        if (packageHotelId !== userHotelId) {
            return res.status(403).json({
                success: false,
                message: "Unauthorized to delete this package"
            });
        }

        await Package.findByIdAndDelete(id);

        res.status(200).json({
            success: true,
            message: "Package deleted successfully"
        });
    } catch (error) {
        console.error("Error deleting package:", error);
        res.status(500).json({
            success: false,
            message: "Failed to delete package",
            error: error.message
        });
    }
};

// Get packages by hotel ID (public endpoint)
export const getPackagesByHotel = async (req, res) => {
    try {
        const { hotelId } = req.params;

        if (!hotelId || !mongoose.Types.ObjectId.isValid(hotelId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid hotel ID format"
            });
        }

        const packages = await Package.find({
            hotel_id: hotelId,
            is_active: true
        }).sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: packages.length,
            data: { packages }
        });
    } catch (error) {
        console.error("Error fetching hotel packages:", error);
        res.status(500).json({
            success: false,
            message: "Failed to fetch hotel packages",
            error: error.message
        });
    }
};