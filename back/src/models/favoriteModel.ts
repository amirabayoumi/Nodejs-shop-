import mongoose from "mongoose";

const favoriteSchema = new mongoose.Schema(
  {
    userId: {
      type: String,
      required: true,
      trim: true,
    },
    productId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
      required: true,
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

// Create a compound index to prevent duplicate favorites
favoriteSchema.index({ userId: 1, productId: 1 }, { unique: true });

export const Favorite = mongoose.model("Favorite", favoriteSchema);
export type FavoriteType = InstanceType<typeof Favorite>;
