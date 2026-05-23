// src/app/api/bills/route.js
import { NextResponse } from "next/server";
// 🔥 Yahan exact wahi naam import kiya jo teri file mein export ho raha hai
import { connectToDatabase } from "@/lib/mongodb"; 
import Bill from "@/models/Bill";

// Fetch All Bills (TanStack ke liye)
export async function GET() {
  try {
    await connectToDatabase(); // 🔥 Naya function call
    // Latest bills sabse upar ayenge initially
    const bills = await Bill.find().sort({ createdAt: -1 }); 
    return NextResponse.json({ success: true, data: bills }, { status: 200 });
  } catch (error) {
    return NextResponse.json({ success: false, message: "Error fetching bills" }, { status: 500 });
  }
}

// Create New Bill
export async function POST(req) {
  try {
    await connectToDatabase(); // 🔥 Naya function call
    const body = await req.json();
    
    // Auto-generate Bill No (Format: BILL-1234)
    const count = await Bill.countDocuments();
    body.billNo = `BILL-${1000 + count + 1}`;

    const newBill = await Bill.create(body);
    return NextResponse.json({ success: true, data: newBill, message: "Bill Created!" }, { status: 201 });
  } catch (error) {
    console.error("Bill Create Error:", error);
    return NextResponse.json({ success: false, message: "Failed to create bill" }, { status: 500 });
  }
}