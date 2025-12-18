import Recharge from "../models/Recharge.js";
import User from "../models/User.js";

// Create recharge
export const createRecharge = async (req, res) => {
  try {
    const { phoneNumber, operator, amount, planName } = req.body;
    const userId = req.user.id;

    // Validate input
    if (!phoneNumber || !operator || !amount) {
      return res.status(400).json({ error: "Phone number, operator and amount are required" });
    }

    // Validate phone number
    const phoneRegex = /^[0-9]{10}$/;
    if (!phoneRegex.test(phoneNumber)) {
      return res.status(400).json({ error: "Please enter a valid 10-digit phone number" });
    }

    // Generate transaction ID
    const transactionId = `TXN${Date.now()}${Math.random().toString(36).substr(2, 9).toUpperCase()}`;

    // Create recharge
    const recharge = await Recharge.create({
      userId,
      phoneNumber,
      operator,
      amount: Number(amount),
      planName: planName || `₹${amount} Recharge`,
      transactionId,
      status: 'success'
    });

    // Populate user details for response
    await recharge.populate('userId', 'name email');

    res.status(201).json({
      success: true,
      recharge: {
        id: recharge._id,
        phone: `+91${recharge.phoneNumber}`,
        operator: recharge.operator,
        amount: recharge.amount,
        plan: recharge.planName,
        date: recharge.createdAt,
        status: recharge.status,
        transactionId: recharge.transactionId
      },
      message: "Recharge successful"
    });
  } catch (error) {
    console.error('Create recharge error:', error);
    res.status(400).json({ error: error.message });
  }
};

// Get recharge history
export const getRechargeHistory = async (req, res) => {
  try {
    const userId = req.user.id;
    
    // Get recharges for this user
    const recharges = await Recharge.find({ userId })
      .sort({ createdAt: -1 })
      .populate('userId', 'name email');

    // Format response
    const formattedHistory = recharges.map(recharge => ({
      id: recharge._id,
      phone: `+91${recharge.phoneNumber}`,
      operator: recharge.operator,
      amount: recharge.amount,
      plan: recharge.planName || `₹${recharge.amount} Recharge`,
      date: recharge.createdAt,
      status: recharge.status,
      transactionId: recharge.transactionId
    }));

    res.json(formattedHistory);
  } catch (error) {
    console.error('Get recharge history error:', error);
    res.status(500).json({ error: error.message });
  }
};