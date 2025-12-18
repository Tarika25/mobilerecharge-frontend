import mongoose from 'mongoose';
import Offer from '../models/Offer.js';

// Create new offer
export const createOffer = async (req, res) => {
  try {
    const { title, description, code, discountType, discountValue, minAmount, validUntil, isActive } = req.body;
    
    // Validate required fields
    if (!title || !code || !discountType || !discountValue) {
      return res.status(400).json({ error: "Title, code, discount type and value are required" });
    }
    
    // Check if offer code already exists
    const existingOffer = await Offer.findOne({ code });
    if (existingOffer) {
      return res.status(400).json({ error: "Offer code already exists" });
    }
    
    const offer = await Offer.create({
      title,
      description: description || "",
      code,
      discountType,
      discountValue: Number(discountValue),
      minAmount: minAmount ? Number(minAmount) : 0,
      validUntil: validUntil ? new Date(validUntil) : new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days default
      isActive: isActive !== undefined ? isActive : true
    });
    
    res.status(201).json({ success: true, offer });
  } catch (error) {
    console.error('Offer creation error:', error);
    res.status(400).json({ error: error.message });
  }
};

// Get all offers
export const getOffers = async (req, res) => {
  try {
    const offers = await Offer.find({ 
      isActive: true,
      validUntil: { $gte: new Date() }
    }).sort({ createdAt: -1 });
    
    res.json(offers);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Update offer
export const updateOffer = async (req, res) => {
  try {
    const offer = await Offer.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    
    if (!offer) {
      return res.status(404).json({ error: "Offer not found" });
    }
    
    res.json({ success: true, offer });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

// Delete offer
export const deleteOffer = async (req, res) => {
  try {
    const offer = await Offer.findByIdAndDelete(req.params.id);
    if (!offer) {
      return res.status(404).json({ error: "Offer not found" });
    }
    
    res.json({ success: true, message: "Offer deleted successfully" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};