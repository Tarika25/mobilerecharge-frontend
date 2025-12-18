import RechargePlan from "../models/RechargePlan.js";

// Get all recharge plans
export const getPlans = async (req, res) => {
  try {
    const plans = await RechargePlan.find({ isActive: true });
    
    // If no plans found, return comprehensive sample plans
    if (plans.length === 0) {
      const samplePlans = [
        // Jio Plans
        {
          _id: "jio1",
          operator: "Jio",
          provider: "Jio",  // ← ADD THIS FIELD
          price: 199,
          planName: "Jio Popular",
          name: "Jio Popular",
          data: "1GB/day",
          validity: "28 Days",
          description: "JioCinema Premium + Unlimited Calls",
          isActive: true
        },
        {
          _id: "jio2",
          operator: "Jio",
          provider: "Jio",  // ← ADD THIS FIELD
          price: 299,
          planName: "Jio Smart",
          name: "Jio Smart",
          data: "2GB/day",
          validity: "28 Days",
          description: "JioCinema + Disney+ Hotstar",
          isActive: true
        },
        {
          _id: "jio3",
          operator: "Jio",
          provider: "Jio",  // ← ADD THIS FIELD
          price: 449,
          planName: "Jio Premium",
          name: "Jio Premium",
          data: "3GB/day",
          validity: "56 Days",
          description: "All OTT Apps + Netflix",
          isActive: true
        },
        // Airtel Plans
        {
          _id: "airtel1",
          operator: "Airtel",
          provider: "Airtel",  // ← ADD THIS FIELD
          price: 179,
          planName: "Airtel Starter",
          name: "Airtel Starter",
          data: "1GB/day",
          validity: "24 Days",
          description: "Airtel Xstream + Wynk Music",
          isActive: true
        },
        {
          _id: "airtel2",
          operator: "Airtel",
          provider: "Airtel",  // ← ADD THIS FIELD
          price: 265,
          planName: "Airtel Smart",
          name: "Airtel Smart",
          data: "1.5GB/day",
          validity: "28 Days",
          description: "Disney+ Hotstar + Amazon Prime",
          isActive: true
        },
        {
          _id: "airtel3",
          operator: "Airtel",
          provider: "Airtel",  // ← ADD THIS FIELD
          price: 549,
          planName: "Airtel Max",
          name: "Airtel Max",
          data: "2GB/day",
          validity: "56 Days",
          description: "All Premium OTT + Netflix",
          isActive: true
        },
        // Vi Plans
        {
          _id: "vi1",
          operator: "Vi",
          provider: "Vi",  // ← ADD THIS FIELD
          price: 249,
          planName: "Vi Hero",
          name: "Vi Hero",
          data: "1.5GB/day",
          validity: "28 Days",
          description: "Vi Movies & TV + Weekend Data",
          isActive: true
        },
        {
          _id: "vi2",
          operator: "Vi",
          provider: "Vi",  // ← ADD THIS FIELD
          price: 359,
          planName: "Vi Super",
          name: "Vi Super",
          data: "2GB/day",
          validity: "28 Days",
          description: "Disney+ Hotstar + Binge All Night",
          isActive: true
        },
        {
          _id: "vi3",
          operator: "Vi",
          provider: "Vi",  // ← ADD THIS FIELD
          price: 719,
          planName: "Vi Max",
          name: "Vi Max",
          data: "1.5GB/day",
          validity: "84 Days",
          description: "Long Validity + Premium Benefits",
          isActive: true
        },
        // BSNL Plans
        {
          _id: "bsnl1",
          operator: "BSNL",
          provider: "BSNL",  // ← ADD THIS FIELD
          price: 187,
          planName: "BSNL Value",
          name: "BSNL Value",
          data: "2GB/day",
          validity: "28 Days",
          description: "Best Value for Money",
          isActive: true
        },
        {
          _id: "bsnl2",
          operator: "BSNL",
          provider: "BSNL",  // ← ADD THIS FIELD
          price: 397,
          planName: "BSNL Smart",
          name: "BSNL Smart",
          data: "3GB/day",
          validity: "70 Days",
          description: "Long Validity + High Data",
          isActive: true
        }
      ];
      return res.json(samplePlans);
    }
    
    // For database plans, add provider field if it doesn't exist
    const plansWithProvider = plans.map(plan => ({
      ...plan.toObject(),
      provider: plan.operator  // Copy operator to provider
    }));
    
    res.json(plansWithProvider);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Create new recharge plan - UPDATE TO INCLUDE PROVIDER
export const createPlan = async (req, res) => {
  try {
    console.log('Creating plan with data:', req.body);
    
    // If provider is not sent, copy from operator
    const planData = {
      ...req.body,
      provider: req.body.provider || req.body.operator
    };
    
    const plan = await RechargePlan.create(planData);
    res.status(201).json({ success: true, plan });
  } catch (error) {
    console.error('Plan creation error:', error);
    res.status(400).json({ error: error.message });
  }
};

// Get plan by ID - UPDATE TO INCLUDE PROVIDER
export const getPlanById = async (req, res) => {
  try {
    const plan = await RechargePlan.findById(req.params.id);
    if (!plan) {
      return res.status(404).json({ error: "Plan not found" });
    }
    
    // Add provider field
    const planWithProvider = {
      ...plan.toObject(),
      provider: plan.operator
    };
    
    res.json({ success: true, plan: planWithProvider });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Update recharge plan
export const updatePlan = async (req, res) => {
  try {
    // If provider is being updated, keep operator in sync
    if (req.body.provider && !req.body.operator) {
      req.body.operator = req.body.provider;
    } else if (req.body.operator && !req.body.provider) {
      req.body.provider = req.body.operator;
    }
    
    const plan = await RechargePlan.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!plan) {
      return res.status(404).json({ error: "Plan not found" });
    }

    res.json({ success: true, plan });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

// Delete recharge plan
export const deletePlan = async (req, res) => {
  try {
    const plan = await RechargePlan.findByIdAndDelete(req.params.id);
    if (!plan) {
      return res.status(404).json({ error: "Plan not found" });
    }
    res.json({ success: true, message: "Plan deleted successfully" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};