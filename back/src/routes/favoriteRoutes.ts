import express, { Router } from "express";
import {
  getUserFavorites,
  addFavorite,
  deleteFavorite,
} from "../controllers/favoriteController";

const router: Router = express.Router();

// Get all favorites for a user
router.get("/user/:userId", getUserFavorites);

// Add a new favorite
router.post("/", addFavorite);

// Delete a favorite
router.delete("/:id", deleteFavorite);

export default router;
