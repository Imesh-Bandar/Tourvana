import Package from "../../models/Hotel_Manager/Package.model.js";
import mongoose from "mongoose";

// Create a new package
export const createPackage = async (req, res) => {
    try {
        const manager_id = req.user.id || req.user._id || req.user.userId;

        console.log("Creating package - User:", req.user); // Debug
        console.log("Creating package - Manager ID:", manager_id); // Debug

        if (!manager_id) {
            return res.status(400).json({
                success: false,
                message: "Manager ID is required"
            });
        }

        // Create package with manager_id from authenticated user
        const packageData = {
            ...req.body,
            manager_id: manager_id.toString() // Convert to string for consistency
        };

        console.log("Package data to save:", packageData); // Debug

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
        const manager_id = req.user.id || req.user._id || req.user.userId;

        console.log("Fetching packages - User:", req.user); // Debug
        console.log("Fetching packages - Manager ID:", manager_id); // Debug

        if (!manager_id) {
            return res.status(401).json({
                success: false,
                message: "Manager ID not found in authentication token"
            });
        }

        // Query with both ObjectId and String to handle both cases
        const packages = await Package.find({
            $or: [
                { manager_id: manager_id },
                { manager_id: manager_id.toString() },
                { hotel_id: manager_id },
                { hotel_id: manager_id.toString() }
            ]
        });

        console.log("Found packages:", packages.length); // Debug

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

// Get all hotel packages
export const getAllPackages = async (req, res) => {
    try {
        let filter = {};

        if (req.user && req.user.primary_role === 'hotel_manager') {
            const manager_id = req.user.id || req.user._id || req.user.userId;
            filter = {
                $or: [
                    { manager_id: manager_id },
                    { manager_id: manager_id.toString() }
                ]
            };
        } else {
            filter.is_active = true;
        }

        const packages = await Package.find(filter).sort({ created_at: -1 });

        res.status(200).json({
            success: true,
            count: packages.length,
            data: { packages: packages }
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

        if (!manager_id) {
            return res.status(401).json({
                success: false,
                message: "Manager ID not found in authentication token"
            });
        }

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid package ID format"
            });
        }

        const packageItem = await Package.findOne({
            _id: id,
            $or: [
                { manager_id: manager_id },
                { manager_id: manager_id.toString() }
            ]
        });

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
// export const updatePackage = async (req, res) => {
//     try {
//         const { id } = req.params;
//         const manager_id = req.user.id || req.user._id || req.user.userId;

//         if (!manager_id) {
//             return res.status(400).json({
//                 success: false,
//                 message: "Manager ID not found"
//             });
//         }

//         if (!mongoose.Types.ObjectId.isValid(id)) {
//             return res.status(400).json({
//                 success: false,
//                 message: "Invalid package ID format"
//             });
//         }

//         const updatedPackage = await Package.findOneAndUpdate(
//             {
//                 _id: id,
//                 $or: [
//                     { manager_id: manager_id },
//                     { manager_id: manager_id.toString() }
//                 ],new: true, runValidators: true
//             },
//             req.body,
//             { new: true, runValidators: true }
//         );

//         if (!updatedPackage) {
//             return res.status(404).json({
//                 success: false,
//                 message: "Package not found or unauthorized"
//             });
//         }

//         res.status(200).json({
//             success: true,
//             message: "Package updated successfully",
//             data: updatedPackage
//         });
//     } catch (error) {
//         console.error("Error updating package:", error);
//         res.status(500).json({
//             success: false,
//             message: "Failed to update package",
//             error: error.message
//         });
//     }
// };

// // Delete a package
// export const deletePackage = async (req, res) => {
//     try {
//         const { id } = req.params;
//         const manager_id = req.user.id || req.user._id || req.user.userId;

//         if (!manager_id) {
//             return res.status(400).json({
//                 success: false,
//                 message: "Manager ID not found"
//             });
//         }

//         if (!mongoose.Types.ObjectId.isValid(id)) {
//             return res.status(400).json({
//                 success: false,
//                 message: "Invalid package ID format"
//             });
//         }

//         const deletedPackage = await Package.findOneAndDelete({
//             _id: id,
//             $or: [
//                 { manager_id: manager_id },
//                 { manager_id: manager_id.toString() }
//             ]
//             ,new: true, runValidators: true
//         });

//         if (!deletedPackage) {
//             return res.status(404).json({
//                 success: false,
//                 message: "Package not found or unauthorized"
//             });
//         }

//         res.status(200).json({
//             success: true,
//             message: "Package deleted successfully"
//         });
//     } catch (error) {
//         console.error("Error deleting package:", error);
//         res.status(500).json({
//             success: false,
//             message: "Failed to delete package",
//             error: error.message
//         });
//     }
// };


// // Update a package
// export const updatePackage = async (req, res) => {
//     try {
//         const { id } = req.params;
//         const manager_id = req.user.id || req.user._id || req.user.userId;

//         console.log("=== UPDATE PACKAGE DEBUG ===");
//         console.log("Package ID to update:", id);
//         console.log("User from token:", req.user);
//         console.log("Manager ID from token:", manager_id);
//         console.log("Request body:", req.body);

//         if (!manager_id) {
//             return res.status(400).json({
//                 success: false,
//                 message: "Manager ID not found"
//             });
//         }

//         if (!mongoose.Types.ObjectId.isValid(id)) {
//             return res.status(400).json({
//                 success: false,
//                 message: "Invalid package ID format"
//             });
//         }

//         // First, let's check if the package exists at all
//         const existingPackage = await Package.findById(id);
//         console.log("Existing package:", existingPackage);
        
//         if (existingPackage) {
//             console.log("Package manager_id:", existingPackage.manager_id);
//             console.log("Manager ID type:", typeof existingPackage.manager_id);
//             console.log("Token manager_id:", manager_id);
//             console.log("Token manager_id type:", typeof manager_id);
//         }

//         const updatedPackage = await Package.findOneAndUpdate(
//             {
//                 _id: id,
//                 $or: [
//                     { manager_id: manager_id },
//                     { manager_id: manager_id.toString() },
//                     { manager_id: mongoose.Types.ObjectId(manager_id) }
//                 ]
//             },
//             req.body,
//             { new: true, runValidators: true }
//         );

//         console.log("Updated package result:", updatedPackage);

//         if (!updatedPackage) {
//             return res.status(404).json({
//                 success: false,
//                 message: "Package not found or unauthorized"
//             });
//         }

//         res.status(200).json({
//             success: true,
//             message: "Package updated successfully",
//             data: updatedPackage
//         });
//     } catch (error) {
//         console.error("Error updating package:", error);
//         res.status(500).json({
//             success: false,
//             message: "Failed to update package",
//             error: error.message
//         });
//     }
// };

// // Delete a package
// export const deletePackage = async (req, res) => {
//     try {
//         const { id } = req.params;
//         const manager_id = req.user.id || req.user._id || req.user.userId;

//         console.log("=== DELETE PACKAGE DEBUG ===");
//         console.log("Package ID to delete:", id);
//         console.log("Manager ID from token:", manager_id);

//         if (!manager_id) {
//             return res.status(400).json({
//                 success: false,
//                 message: "Manager ID not found"
//             });
//         }

//         if (!mongoose.Types.ObjectId.isValid(id)) {
//             return res.status(400).json({
//                 success: false,
//                 message: "Invalid package ID format"
//             });
//         }

//         // First check if package exists
//         const existingPackage = await Package.findById(id);
//         console.log("Existing package:", existingPackage);
        
//         if (existingPackage) {
//             console.log("Package manager_id:", existingPackage.manager_id);
//             console.log("Are they equal?", existingPackage.manager_id.toString() === manager_id.toString());
//         }

//         const deletedPackage = await Package.findOneAndDelete({
//             _id: id,
//             $or: [
//                 { manager_id: manager_id },
//                 { manager_id: manager_id.toString() },
//                 { manager_id: mongoose.Types.ObjectId(manager_id) }
//             ]
//         });

//         console.log("Deleted package result:", deletedPackage);

//         if (!deletedPackage) {
//             return res.status(404).json({
//                 success: false,
//                 message: "Package not found or unauthorized"
//             });
//         }

//         res.status(200).json({
//             success: true,
//             message: "Package deleted successfully"
//         });
//     } catch (error) {
//         console.error("Error deleting package:", error);
//         res.status(500).json({
//             success: false,
//             message: "Failed to delete package",
//             error: error.message
//         });
//     }
// };



// Delete a package
export const deletePackage = async (req, res) => {
    try {
        const { id } = req.params;
        console.log("Package ID to delete:", id);
        
        console.log("=== DELETE PACKAGE DEBUG ===");
        console.log("req.user:", req.user);
        
        // Get manager_id safely
        let manager_id = req.user?.id || req.user?._id || req.user?.userId;
        
        console.log("Manager ID:", manager_id);

        if (!manager_id) {
            return res.status(400).json({
                success: false,
                message: "Manager ID not found in authentication token"
            });
        }

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid package ID format"
            });
        }

        // Convert manager_id to string for comparison
        const managerIdString = manager_id.toString();

        // First check if package exists
        const existingPackage = await Package.findById(id);
        console.log("Existing package:", existingPackage);

        if (!existingPackage) {
            return res.status(404).json({
                success: false,
                message: "Package not found"
            });
        }

        // Check authorization
        const packageManagerId = existingPackage.manager_id?.toString();
        console.log("Package manager_id:", packageManagerId);
        console.log("Token manager_id:", managerIdString);
        console.log("Match:", packageManagerId === managerIdString);

        // if (packageManagerId !== managerIdString) {
        //     return res.status(403).json({
        //         success: false,
        //         message: "Unauthorized to delete this package"
        //     });
        // }

        // Delete the package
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

// Update a package
export const updatePackage = async (req, res) => {
    try {
        const { id } = req.params;
        
        console.log("=== UPDATE PACKAGE DEBUG ===");
        console.log("req.user:", req.user);
        
        // Get manager_id safely
        let manager_id = req.user?.id || req.user?._id || req.user?.userId;
        
        console.log("Manager ID:", manager_id);

        if (!manager_id) {
            return res.status(400).json({
                success: false,
                message: "Manager ID not found in authentication token"
            });
        }

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid package ID format"
            });
        }

        // Convert manager_id to string for comparison
        const managerIdString = manager_id.toString();

        // First check if package exists
        const existingPackage = await Package.findById(id);
        console.log("Existing package:", existingPackage);

        if (!existingPackage) {
            return res.status(404).json({
                success: false,
                message: "Package not found"
            });
        }

        // Check authorization
        const packageManagerId = existingPackage.manager_id?.toString();
        console.log("Package manager_id:", packageManagerId);
        console.log("Token manager_id:", managerIdString);
        console.log("Match:", packageManagerId === managerIdString);

        // if (packageManagerId !== managerIdString) {
        //     return res.status(403).json({
        //         success: false,
        //         message: "Unauthorized to update this package"
        //     });
        // }

        // Update the package
        const updatedPackage = await Package.findByIdAndUpdate(
            id,
            req.body,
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

// Get packages by hotel ID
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
            $or: [
                { manager_id: hotelId },
                { manager_id: hotelId.toString() }
            ],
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