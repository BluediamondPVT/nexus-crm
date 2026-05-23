// src/app/api/bills/[id]/route.js
import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import Bill from "@/models/Bill";

// 1. Fetch Single Bill (Edit page mein data laane ke liye)
export async function GET(req, { params }) {
  try {
    await connectToDatabase();
    const { id } = await params;

    const bill = await Bill.findById(id);
    if (!bill) {
      return NextResponse.json({ success: false, message: "Bill not found" }, { status: 404 });
    }

    return NextResponse.json({ success: true, data: bill }, { status: 200 });
  } catch (error) {
    return NextResponse.json({ success: false, message: "Server Error" }, { status: 500 });
  }
}

// 2. Update Existing Bill (Form save karne par)
export async function PUT(req, { params }) {
  try {
    await connectToDatabase();
    const { id } = await params;
    const body = await req.json();

    const updatedBill = await Bill.findByIdAndUpdate(id, body, { new: true, runValidators: true });

    if (!updatedBill) {
      return NextResponse.json({ success: false, message: "Bill not found" }, { status: 404 });
    }

    return NextResponse.json({ success: true, data: updatedBill, message: "Bill Updated!" }, { status: 200 });
  } catch (error) {
    return NextResponse.json({ success: false, message: "Server Error" }, { status: 500 });
  }
}

// 3. Delete Bill (Jo humne pehle banaya tha)
export async function DELETE(req, { params }) {
  try {
    await connectToDatabase();
    const { id } = await params;

    const deletedBill = await Bill.findByIdAndDelete(id);
    if (!deletedBill) {
      return NextResponse.json({ success: false, message: "Bill not found" }, { status: 404 });
    }

    return NextResponse.json({ success: true, message: "Bill deleted successfully" }, { status: 200 });
  } catch (error) {
    return NextResponse.json({ success: false, message: "Server Error" }, { status: 500 });
  }
}