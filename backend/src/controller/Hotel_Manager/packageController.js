import Package from "../../models/Hotel_Manager/Package.model.js";
import mongoose from "mongoose";

// Create a new package
export const createPackage = async (req, res) => {
    try {
        const manager_id = req.user.id || req.user._id || req.user.userId;

        if (!manager_id) {
            return res.status(400).json({
                success: false,
                message: "Manager ID is required"
            });
        }

        // Create package with manager_id from authenticated user
        const packageData = {
            ...req.body,
            manager_id
        };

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
        //const manager_id = req.user.id || req.user._id || req.user.userId ;
        req.hotel_id = manager_id;

        const packages = await Package.find({ manager_id });

        res.status(200).json({
            success: true,
            count: packages.length,
            data: { packages:packages }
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

/**
 * Get all hotel packages
 */
export const getAllPackages = async (req, res) => {
    try {
        // If authenticated, get packages for the current hotel manager
        let filter = {};

        // If authenticated, filter by hotel manager ID
        if (req.user && req.user.primary_role === 'hotel_manager') {
            filter.manager_id = req.user.id || req.user._id;
        }

        // Otherwise, only get public/active packages
        else {
            filter.is_active = true;
        }

        const packages = await Package.find(filter).sort({ created_at: -1 });

        res.status(200).json({
            success: true,
            count: packages.length,
            data: { packages:packages }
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
        const manager_id = req.user.id || req.user._id || req.user.userId;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid package ID format"
            });
        }

        const packageItem = await Package.findOne({ _id: id, manager_id });

        if (!packageItem) {
            return res.status(404).json({
                success: false,
                message: "Package not found or unauthorized"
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
        const manager_id = req.user.id || req.user._id || req.user.userId;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid package ID format"
            });
        }

        // Find and update the package
        const updatedPackage = await Package.findOneAndUpdate(
            { _id: id, manager_id },
            req.body,
            { new: true, runValidators: true }
        );

        if (!updatedPackage) {
            return res.status(404).json({
                success: false,
                message: "Package not found or unauthorized"
            });
        }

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
        const manager_id = req.user.id || req.user._id || req.user.userId;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid package ID format"
            });
        }

        const deletedPackage = await Package.findOneAndDelete({ _id: id, manager_id });

        if (!deletedPackage) {
            return res.status(404).json({
                success: false,
                message: "Package not found or unauthorized"
            });
        }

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

/**
 * Get packages by hotel ID
 * Public endpoint that doesn't require authentication
 */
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
            manager_id: hotelId,
            is_active: true
        });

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
