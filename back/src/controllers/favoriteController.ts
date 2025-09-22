import type { Request, Response } from "express";
import { Favorite } from "../models/favoriteModel";
import { ProductType } from "../models/productModel";
import mongoose from "mongoose";

// Get all favorites for a user
export const getUserFavorites = async (req: Request, res: Response) => {
  try {
    const { userId } = req.params;

    if (!userId?.trim()) {
      return res.status(400).json({ message: "Valid user ID is required" });
    }

    const favorites = await Favorite.find({ userId })
      .populate({
        path: "productId",
        select: "title price description images",
      })
      .sort({ createdAt: -1 })
      .lean();

    res.status(200).json(favorites);
  } catch (error) {
    console.error("Error getting user favorites:", error);
    if (error instanceof mongoose.Error) {
      return res.status(400).json({ message: "Invalid user ID format" });
    }
    res.status(500).json({ message: "Error retrieving favorites" });
  }
};

// Add a new favorite
export const addFavorite = async (req: Request, res: Response) => {
  try {
    const { userId, productId } = req.body;

    if (!userId?.trim() || !productId?.trim()) {
      return res.status(400).json({
        message: "Both userId and productId are required",
      });
    }

    // Validate MongoDB ObjectId format
    if (!mongoose.Types.ObjectId.isValid(productId)) {
      return res.status(400).json({ message: "Invalid product ID format" });
    }

    // Check if favorite already exists
    const existingFavorite = await Favorite.findOne({
      userId,
      productId,
    });

    if (existingFavorite) {
      return res.status(409).json({
        message: "This product is already in your favorites",
      });
    }

    const favorite = new Favorite({
      userId,
      productId,
    });

    await favorite.save();

    // Populate after save for response
    await favorite.populate({
      path: "productId",
      select: "title price description images",
    });

    res.status(201).json(favorite);
  } catch (error: any) {
    console.error("Error adding favorite:", error);

    if (error.code === 11000) {
      return res.status(409).json({
        message: "This product is already in your favorites",
      });
    }
    if (error instanceof mongoose.Error.ValidationError) {
      return res.status(400).json({
        message: "Invalid favorite data",
        details: error.message,
      });
    }
    res.status(500).json({ message: "Error adding favorite" });
  }
};

// Delete a favorite
export const deleteFavorite = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    if (!id?.trim() || !mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid favorite ID" });
    }

    const favorite = await Favorite.findByIdAndDelete(id).populate<{
      productId: ProductType;
    }>({
      path: "productId",
      select: "title",
    });

    if (!favorite) {
      return res.status(404).json({ message: "Favorite not found" });
    }

    res.status(200).json({
      message: "Favorite removed successfully",
      productTitle: favorite.productId.title,
    });
  } catch (error) {
    console.error("Error deleting favorite:", error);

    if (error instanceof mongoose.Error.CastError) {
      return res.status(400).json({ message: "Invalid favorite ID format" });
    }
    res.status(500).json({ message: "Error deleting favorite" });
  }
};
