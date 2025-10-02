import RoomPackage from '../../models/Hotel_Manager/room_package.model.js';

export const getAllPackages = async (req, res) => {
    try {
        const packages = await RoomPackage.find({ is_active: true })
            .populate('hotel_id', 'name location');

        res.status(200).json({
            success: true,
            data: packages
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching packages',
            error: error.message
        });
    }
};

export const createPackage = async (req, res) => {
    try {
        const newPackage = new RoomPackage({
            ...req.body,
            hotel_id: req.user._id
        });

        await newPackage.save();

        res.status(201).json({
            success: true,
            message: 'Package created successfully',
            data: newPackage
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            message: 'Error creating package',
            error: error.message
        });
    }
};

export const getPackageById = async (req, res) => {
    try {
        const roomPackage = await RoomPackage.findById(req.params.id)
            .populate('hotel_id', 'name location');

        if (!roomPackage) {
            return res.status(404).json({
                success: false,
                message: 'Package not found'
            });
        }

        res.status(200).json({
            success: true,
            data: roomPackage
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching package',
            error: error.message
        });
    }
};

export const updatePackage = async (req, res) => {
    try {
        const updatedPackage = await RoomPackage.findOneAndUpdate(
            { _id: req.params.id, hotel_id: req.user._id },
            req.body,
            { new: true }
        );

        if (!updatedPackage) {
            return res.status(404).json({
                success: false,
                message: 'Package not found or unauthorized'
            });
        }

        res.status(200).json({
            success: true,
            message: 'Package updated successfully',
            data: updatedPackage
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            message: 'Error updating package',
            error: error.message
        });
    }
};

export const deletePackage = async (req, res) => {
    try {
        const deletedPackage = await RoomPackage.findOneAndDelete({
            _id: req.params.id,
            hotel_id: req.user._id
        });

        if (!deletedPackage) {
            return res.status(404).json({
                success: false,
                message: 'Package not found or unauthorized'
            });
        }

        res.status(200).json({
            success: true,
            message: 'Package deleted successfully'
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error deleting package',
            error: error.message
        });
    }
};

export const getPackagesByHotel = async (req, res) => {
    try {
        const packages = await RoomPackage.find({
            hotel_id: req.params.hotelId,
            is_active: true
        });

        res.status(200).json({
            success: true,
            data: packages
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching hotel packages',
            error: error.message
        });
    }
};
