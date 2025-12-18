import mongoose from "mongoose";

const rechargePlanSchema = new mongoose.Schema(
  {
    operator: {
      type: String,
      required: true,
      enum: ['Jio', 'Airtel', 'Vi', 'BSNL']
    },
    provider: {
      type: String,
      required: true,
      enum: ['Jio', 'Airtel', 'Vi', 'BSNL'],
      default: function() {
        return this.operator; // Auto-fill from operator
      }
    },
    planName: {
      type: String,
      required: true
    },
    price: {
      type: Number,
      required: true
    },
    validity: {
      type: String,
      required: true
    },
    data: {
      type: String,
      required: true
    },
    description: {
      type: String,
      default: ''
    },
    isActive: {
      type: Boolean,
      default: true
    }
  },
  { timestamps: true }
);

const RechargePlan = mongoose.model("RechargePlan", rechargePlanSchema);
export default RechargePlan;