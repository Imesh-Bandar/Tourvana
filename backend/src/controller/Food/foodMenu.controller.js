import FoodMenu from "../../models/Food/FoodMenu.Model.js";

/**
 * Get all food items for a provider
 * Only returns items owned by the logged-in provider
 */
// export const getAllFoodItems = async (req, res) => {
//     try {
//         // if (!req.user) {
//         //     return res.status(401).json({
//         //         success: false,
//         //         message: "Unauthorized: user not found in request"
//         //     });
//         // }
//         // const providerId = req.user._id; // from verifyToken middleware
//         const provider_id = '68b3189aa2cc055ee1689e1c';

//         console.log(provider_id);
//         const foodItems = await FoodMenu.find({ provider_id: provider_id });
//         console.log(foodItems);

//         return res.status(200).json({
//             success: true,
//             count: foodItems.length,
//             data: foodItems
//         });
//     } catch (error) {
//         console.error("Error fetching food items:", error);
//         return res.status(500).json({
//             success: false,
//             message: "Server error while fetching food items",
//             error: error.message
//         });
//     }
// };


export const getAllFoodItems = async (req, res) => {
    try {
        // TEMP: bypass authentication
        const provider_id = '68b3189aa2cc055ee1689e1c';

        console.log(provider_id);

        // Use lean() to get plain JS objects
        const foodItems = await FoodMenu.find({ provider_id }).lean();

        // Convert Decimal128 price to number
        const formattedItems = foodItems.map(item => ({
            ...item,
            price: item.price ? parseFloat(item.price.toString()) : 0
        }));

        console.log(formattedItems);

        return res.status(200).json({
            success: true,
            count: formattedItems.length,
            data: formattedItems
        });
    } catch (error) {
        console.error("Error fetching food items:", error);
        return res.status(500).json({
            success: false,
            message: "Server error while fetching food items",
            error: error.message
        });
    }
};

/**
 * Get a single food item by ID (only if it belongs to the provider)
 */
export const getFoodItemById = async (req, res) => {
    try {
        // if (!req.user) {
        //     return res.status(401).json({
        //         success: false,
        //         message: "Unauthorized: user not found in request"
        //     });
        // }
        const providerId = req.user._id;
        const foodItem = await FoodMenu.findOne({ 
            _id: req.params.id, 
            provider_id: providerId 
        });

        if (!foodItem) {
            return res.status(404).json({
                success: false,
                message: "Food item not found or unauthorized"
            });
        }

        return res.status(200).json({
            success: true,
            data: foodItem
        });
    } catch (error) {
        console.error("Error fetching food item:", error);
        return res.status(500).json({
            success: false,
            message: "Server error while fetching food item",
            error: error.message
        });
    }
};

/**
 * Get all food items for a provider with optional category filter
 * Supports search for Breakfast, Lunch, Dinner (case-insensitive, partial match)
 */
// export const getFoodItemsByCategory = async (req, res) => {
//     try {
//         // if (!req.user) {
//         //     return res.status(401).json({
//         //         success: false,
//         //         message: "Unauthorized: user not found in request"
//         //     });
//         // }

//         // const provider_id = req.user._id; 
//                 const provider_id = '68b3189aa2cc055ee1689e1c';

//         const { category } = req.query; // e.g., Breakfast, Lunch, Dinner

//         // Build filter
//         let filter = { provider_id: provider_id };
//         if (category) {
//             filter.category = { $regex: new RegExp(category, "i") }; 
//             // "i" makes it case-insensitive
//         }

//         const foodItems = await FoodMenu.find(filter);

//         return res.status(200).json({
//             success: true,
//             message:"Food items fetched successfully",
//             count: foodItems.length,
//             data: foodItems
//         });
//     } catch (error) {
//         console.error("Error fetching food items:", error);
//         return res.status(500).json({
//             success: false,
//             message: "Server error while fetching food items",
//             error: error.message
//         });
//     }
// };


export const getFoodItemsByCategory = async (req, res) => {
  try {
    // const provider_id = req.user._id; 
    const provider_id = '68b3189aa2cc055ee1689e1c';

    const { category } = req.query; // e.g., Breakfast, Lunch, Dinner

    // Build filter
    let filter = { provider_id: provider_id };
    if (category) {
      filter.category = { $regex: new RegExp(category, "i") }; 
    }

    // Use lean() for plain objects
    const foodItems = await FoodMenu.find(filter).lean();

    // Convert Decimal128 price to number
    const formattedItems = foodItems.map(item => ({
      ...item,
      price: item.price ? parseFloat(item.price.toString()) : 0
    }));

    return res.status(200).json({
      success: true,
      message: "Food items fetched successfully",
      count: formattedItems.length,
      data: formattedItems
    });
  } catch (error) {
    console.error("Error fetching food items:", error);
    return res.status(500).json({
      success: false,
      message: "Server error while fetching food items",
      error: error.message
    });
  }
};

/**
 * Create a new food item
 */
export const createFoodItem = async (req, res) => {
    try {
        // const providerId = req.user._id;
        const provider_id = '68b3189aa2cc055ee1689e1c';

        const newFoodItem = new FoodMenu({
            provider_id: provider_id,
            name: req.body.name,
            description: req.body.description,
            price: req.body.price,  
            category: req.body.category,
            image_url: req.body.image_url,
            is_available: req.body.is_available || true,
            ingredients: req.body.ingredients || [],
            dietary_info: req.body.dietary_info || []
        });

        await newFoodItem.save();

        return res.status(201).json({
            success: true,
            message: "Food item created successfully",
            data: newFoodItem
        });
    } catch (error) {
        console.error("Error creating food item:", error);
        return res.status(400).json({
            success: false,
            message: "Failed to create food item",
            error: error.message
        });
    }
};

/**
 * Update a food item by ID (only if it belongs to the provider)
 */
export const updateFoodItem = async (req, res) => {
    try {
        // const provider_id = req.user._id;
                const provider_id = '68b3189aa2cc055ee1689e1c';


        const updatedFoodItem = await FoodMenu.findOneAndUpdate(
            { _id: req.params.id, provider_id: provider_id },
            req.body,
            { new: true, runValidators: true }
        );

        if (!updatedFoodItem) {
            return res.status(404).json({
                success: false,
                message: "Food item not found or unauthorized"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Food item updated successfully",
            data: updatedFoodItem
        });
    } catch (error) {
        console.error("Error updating food item:", error);
        return res.status(400).json({
            success: false,
            message: "Failed to update food item",
            error: error.message
        });
    }
};

/**
 * Delete a food item by ID (only if it belongs to the provider)
 */
export const deleteFoodItem = async (req, res) => {
    try {
        // const provider_id = req.user._id;
        const provider_id = '68b3189aa2cc055ee1689e1c';


        const deletedFoodItem = await FoodMenu.findOneAndDelete({
            _id: req.params.id,
            provider_id: provider_id
        });

        if (!deletedFoodItem) {
            return res.status(404).json({
                success: false,
                message: "Food item not found or unauthorized"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Food item deleted successfully"
        });
    } catch (error) {
        console.error("Error deleting food item:", error);
        return res.status(500).json({
            success: false,
            message: "Failed to delete food item",
            error: error.message
        });
    }
};

/**
 * Get count of food items by category for a provider
 */
export const getFoodCategoryCount = async (req, res) => {
    try {
        // const providerId = req.user._id;
                const provider_id = '68b3189aa2cc055ee1689e1c';


        const categoryCounts = await FoodMenu.aggregate([
            { $match: { provider_id: provider_id } },
            {
                $group: {
                    _id: "$category",
                    count: { $sum: 1 }
                }
            },
            { $sort: { _id: 1 } }
        ]);

        const formattedResult = categoryCounts.reduce((acc, cat) => {
            acc[cat._id] = cat.count;
            return acc;
        }, {});

        const totalItems = await FoodMenu.countDocuments({ provider_id: providerId });
        formattedResult.total = totalItems;

        return res.status(200).json({
            success: true,
            data: formattedResult
        });
    } catch (error) {
        console.error("Error fetching food category counts:", error);
        return res.status(500).json({
            success: false,
            message: "Failed to fetch food category counts",
            error: error.message
        });
    }
};




