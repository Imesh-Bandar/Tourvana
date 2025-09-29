import MealPackage from "../../models/Food/FoodPackages.Model.js"; 
import mongoose from "mongoose";

/**
 * Get all meal packages for the logged-in provider
 */
export const getAllMealPackages = async (req, res) => {
  try {
    const provider_id = req.user._id;
    const packages = await MealPackage.find({ provider_id: provider_id }).sort({ createdAt: -1 });
    res.status(200).json({ success: true, count: packages.length, data: packages });
  } catch (error) {
    res.status(500).json({ success: false, message: "Failed to fetch meal packages", error: error.message });
  }
};

/**
 * Get a single meal package by ID
 */
export const getMealPackageById = async (req, res) => {
  try {
    const packageId = req.params.id;
    if (!mongoose.Types.ObjectId.isValid(packageId)) {
      return res.status(400).json({ success: false, message: "Invalid package ID" });
    }

    const mealPackage = await MealPackage.findById(packageId);
    if (!mealPackage) {
      return res.status(404).json({ success: false, message: "Meal package not found" });
    }

    res.status(200).json({ success: true, data: mealPackage });
  } catch (error) {
    res.status(500).json({ success: false, message: "Failed to fetch meal package", error: error.message });
  }
};

/**
 * Create a new meal package
 */
export const createMealPackage = async (req, res) => {
  try {
    const provider_id = req.user._id;
    const newPackage = new MealPackage({ ...req.body, provider_id: provider_id });

    const savedPackage = await newPackage.save();
    res.status(201).json({ success: true, message: "Meal package created successfully", data: savedPackage });
  } catch (error) {
    res.status(400).json({ success: false, message: "Failed to create meal package", error: error.message });
  }
};

/**
 * Update a meal package by ID
 */
export const updateMealPackage = async (req, res) => {
  try {
    const packageId = req.params.id;
    if (!mongoose.Types.ObjectId.isValid(packageId)) {
      return res.status(400).json({ success: false, message: "Invalid package ID" });
    }

    const updatedPackage = await MealPackage.findByIdAndUpdate(packageId, req.body, {
      new: true,
      runValidators: true,
    });

    if (!updatedPackage) {
      return res.status(404).json({ success: false, message: "Meal package not found" });
    }
    
    res.status(200).json({ success: true, message: "Meal package updated successfully", data: updatedPackage });
  } catch (error) {
    res.status(400).json({ success: false, message: "Failed to update meal package", error: error.message });
  }
};

/**
 * Delete a meal package by ID
 */
export const deleteMealPackage = async (req, res) => {
  try {
    const packageId = req.params.id;
    if (!mongoose.Types.ObjectId.isValid(packageId)) {
      return res.status(400).json({ success: false, message: "Invalid package ID" });
    }

    const deletedPackage = await MealPackage.findByIdAndDelete(packageId);
    if (!deletedPackage) {
      return res.status(404).json({ success: false, message: "Meal package not found" });
    }

    res.status(200).json({ success: true, message: "Meal package deleted successfully" });
  } catch (error) {
    res.status(500).json({ success: false, message: "Failed to delete meal package", error: error.message });
  }
};

