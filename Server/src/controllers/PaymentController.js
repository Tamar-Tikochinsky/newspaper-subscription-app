import Payment from "../models/Payment.js";
import User from "../models/User.js";
import Address from "../models/Address.js";
import { createLowProfile } from "../services/Cardcom.js";

// ========== IMMEDIATE BILLING (existing functionality) =

export const startPayment = async (req, res) => {
  console.log("start");
  
  const userId = req.user.id; 
  
  const { subscriptionId, amount, phone, address } = req.body;

  // Handle phone and address update for premium subscriptions
  if (phone || address) {
    const updateData = {};
    if (phone) updateData.phone = phone;

    if (address && Object.keys(address).length > 0) {
      // Create address document
      const newAddress = await Address.create({
        city: address.city,
        street: address.street,
        houseNumber: address.houseNumber,
        zipCode: address.zipCode,
      });
      updateData.address = newAddress._id;
    }

    // Update user with phone and/or address
    if (Object.keys(updateData).length > 0) {
      await User.findByIdAndUpdate(userId, updateData);
    }
  }

  // 1. יצירת Payment
  const payment = await Payment.create({
    user: userId,
    suscription: subscriptionId,
    amount,
    billingType: "immediate"
  });

  // 2. יצירת LowProfile בקראדקום
  const lowProfile = await createLowProfile({
    amount,
    paymentId: payment._id.toString()
  });

  // 3. מחזירים ללקוח LowProfileId
  res.json({ lowProfileId: lowProfile });
};

//Callback מקראדקום
export const cardcomCallback = async (req, res) => {
  const {
    ReturnValue,        // paymentId
    ResponseCode,
    InternalDealNumber, // transactionId
    Token
  } = req.body;

  const payment = await Payment.findById(ReturnValue);
  if (!payment) return res.sendStatus(200);

  if (ResponseCode === "0") {
    payment.status = "success";
    payment.cardcomTransactionId = InternalDealNumber;
    await payment.save();

    // שמירת token על המשתמש
    if (Token) {
      await User.findByIdAndUpdate(payment.user, {
        cardcomToken: Token
      });
    }
  } else {
    payment.status = "failed";
    await payment.save();
  }

  res.sendStatus(200);
};

export const getUserPayments = async (req, res) => {
  try {
    const userId = req.user.id;
    const payments = await Payment.find({ user: userId }).sort({ createdAt: -1 });
    res.json(payments);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Admin: get all payments with user details
export const getAllPayments = async (req, res) => {
  try {
    if (!req.user?.isAdmin) return res.status(403).json({ message: "Admin required" });
    const payments = await Payment.find()
      .populate('user', 'fullName email')
      .sort({ createdAt: -1 });
    res.json(payments);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

