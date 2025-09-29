import Package from "../../../models/Hotel_Manager/room_package.model.js";

// Create a new package
export const createPackage = async (req, res) => {
  try {
    const newPackage = new Package(req.body);
    await newPackage.save();
    res.status(201).json({ message: "Package created successfully", package: newPackage });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

// Get all packages
export const getAllPackages = async (req, res) => {
  try {
    const packages = await Package.find().populate("room_ids");
    res.status(200).json(packages);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

// Get a single package by ID
export const getPackageById = async (req, res) => {
  try {
    const packageId = req.params.id;
    const packageData = await Package.findById(packageId).populate("room_ids");

    if (!packageData) {
      return res.status(404).json({ message: "Package not found" });
    }

    res.status(200).json(packageData);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

// Update a package
export const updatePackage = async (req, res) => {
  try {
    const packageId = req.params.id;
    const updatedPackage = await Package.findByIdAndUpdate(packageId, req.body, { new: true });

    if (!updatedPackage) {
      return res.status(404).json({ message: "Package not found" });
    }

    res.status(200).json({ message: "Package updated successfully", package: updatedPackage });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

// Delete a package
export const deletePackage = async (req, res) => {
  try {
    const packageId = req.params.id;
    const deletedPackage = await Package.findByIdAndDelete(packageId);

    if (!deletedPackage) {
      return res.status(404).json({ message: "Package not found" });
    }

    res.status(200).json({ message: "Package deleted successfully" });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};
