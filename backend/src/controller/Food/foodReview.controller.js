import Review from "../../models/Food/FoodReview.Model.js";

/**
 * Get all reviews for a specific service
 */
export const getAllReviewsForService = async (req, res) => {
    try {
        const { service_id } = req.params;

        const reviews = await Review.find({ service_id });

        return res.status(200).json({
            success: true,
            count: reviews.length,
            data: reviews
        });
    } catch (error) {
        console.error("Error fetching reviews:", error);
        return res.status(500).json({
            success: false,
            message: "Server error while fetching reviews",
            error: error.message
        });
    }
};

/**
 * Get a single review by ID
 */
export const getReviewById = async (req, res) => {
    try {
        const review = await Review.findById(req.params.id);

        if (!review) {
            return res.status(404).json({
                success: false,
                message: "Review not found"
            });
        }

        return res.status(200).json({
            success: true,
            data: review
        });
    } catch (error) {
        console.error("Error fetching review:", error);
        return res.status(500).json({
            success: false,
            message: "Server error while fetching review",
            error: error.message
        });
    }
};

/**
 * Create a new review
 */
export const createReview = async (req, res) => {
    try {
        if (!req.user) {
            return res.status(401).json({
                success: false,
                message: "Unauthorized: user not found in request"
            });
        }

        const newReview = new Review({
            tourist_id: req.user._id,
            tourist_name: req.user.name, // assuming middleware sets `name`
            service_type: req.body.service_type,
            service_id: req.body.service_id,
            rating: req.body.rating,
            comment: req.body.comment,
            is_verified: req.body.is_verified || false,
            images: req.body.images || [],
            service_title: req.body.service_title
        });

        await newReview.save();

        return res.status(201).json({
            success: true,
            message: "Review created successfully",
            data: newReview
        });
    } catch (error) {
        console.error("Error creating review:", error);
        return res.status(400).json({
            success: false,
            message: "Failed to create review",
            error: error.message
        });
    }
};

/**
 * Update a review (only if it belongs to the logged-in tourist)
 */
export const updateReview = async (req, res) => {
    try {
        const touristId = req.user._id;

        const updatedReview = await Review.findOneAndUpdate(
            { _id: req.params.id, tourist_id: touristId },
            req.body,
            { new: true, runValidators: true }
        );

        if (!updatedReview) {
            return res.status(404).json({
                success: false,
                message: "Review not found or unauthorized"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Review updated successfully",
            data: updatedReview
        });
    } catch (error) {
        console.error("Error updating review:", error);
        return res.status(400).json({
            success: false,
            message: "Failed to update review",
            error: error.message
        });
    }
};

/**
 * Delete a review (only if it belongs to the logged-in tourist)
 */
export const deleteReview = async (req, res) => {
    try {
        const touristId = req.user._id;

        const deletedReview = await Review.findOneAndDelete({
            _id: req.params.id,
            tourist_id: touristId
        });

        if (!deletedReview) {
            return res.status(404).json({
                success: false,
                message: "Review not found or unauthorized"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Review deleted successfully"
        });
    } catch (error) {
        console.error("Error deleting review:", error);
        return res.status(500).json({
            success: false,
            message: "Failed to delete review",
            error: error.message
        });
    }
};

