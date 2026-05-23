// src/models/Bill.js
import mongoose from "mongoose";

const BillItemSchema = new mongoose.Schema({
  itemName: { type: String, required: true },
  bags: { type: Number, required: true, default: 0 },
  weight: { type: Number, required: true, default: 0 },
  rate: { type: Number, required: true, default: 0 },
  amount: { type: Number, required: true, default: 0 },
});

const BillSchema = new mongoose.Schema(
  {
    billNo: { type: String, required: true, unique: true },
    date: { type: Date, default: Date.now },
    customerName: { type: String, required: true },
    items: [BillItemSchema], 
    
    // Footer Calculations
    totalBags: { type: Number, default: 0 },
    totalWeight: { type: Number, default: 0 },
    subTotal: { type: Number, default: 0 },
    commission: { type: Number, default: 0 },
    marketFee: { type: Number, default: 0 },
    hamali: { type: Number, default: 0 },
    levy: { type: Number, default: 0 },
    netAmount: { type: Number, required: true },
  },
  { timestamps: true }
);

export default mongoose.models.Bill || mongoose.model("Bill", BillSchema);