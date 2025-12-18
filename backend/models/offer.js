import mongoose from "mongoose";

const offerSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Offer title is required"],
      trim: true
    },
    description: {
      type: String,
      default: ""
    },
    code: {
      type: String,
      required: [true, "Offer code is required"],
      unique: true,
      uppercase: true,
      trim: true
    },
    discountType: {
      type: String,
      enum: ["percentage", "fixed"],
      required: true,
      default: "percentage"
    },
    discountValue: {
      type: Number,
      required: true,
      min: [1, "Discount value must be at least 1"]
    },
    minAmount: {
      type: Number,
      default: 0,
      min: [0, "Minimum amount cannot be negative"]
    },
    validUntil: {
      type: Date,
      default: () => new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) // 30 days from now
    },
    isActive: {
      type: Boolean,
      default: true
    }
  },
  { timestamps: true }
);

const Offer = mongoose.model("Offer", offerSchema);
export default Offer;