// src/app/dashboard/bills/[id]/view/page.jsx
"use client";
import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import axios from "axios";
import { Printer, ArrowLeft, Loader2 } from "lucide-react";
import Link from "next/link";

export default function ViewBillPage() {
  const params = useParams();
  const router = useRouter();
  const [bill, setBill] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (params.id) {
      axios
        .get(`/api/bills/${params.id}`)
        .then((res) => {
          if (res.data.success) {
            setBill(res.data.data);
          }
          setLoading(false);
        })
        .catch(() => {
          alert("Failed to load bill data.");
          router.push("/dashboard/bills");
        });
    }
  }, [params.id, router]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
      </div>
    );
  }

  if (!bill) return null;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="min-h-screen bg-slate-100 p-4 md:p-8">
      {/* 🚀 ACTION BUTTONS (Hidden in Print Mode) */}
      <div className="max-w-3xl mx-auto flex justify-between items-center mb-6 print:hidden">
        <Link
          href="/dashboard/bills"
          className="inline-flex items-center gap-2 text-slate-600 hover:text-slate-900 font-medium"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Bills
        </Link>
        <button
          onClick={handlePrint}
          className="flex items-center gap-2 bg-slate-900 text-white px-6 py-2.5 rounded-lg font-bold hover:bg-slate-800 shadow-md transition-all"
        >
          <Printer className="w-4 h-4" /> Print Receipt
        </button>
      </div>

      {/* 🚀 THE RECEIPT (Printable Area) */}
      {/* 'print:shadow-none' ensures no shadow appears on paper */}
      <div className="max-w-3xl mx-auto bg-white p-8 md:p-12 shadow-lg border border-slate-200 print:shadow-none print:border-none print:p-0 text-slate-900">
        {/* Receipt Header */}
        <div className="text-center border-b-2 border-red-800 pb-6 mb-6">
          <h1 className="text-3xl font-extrabold text-red-800 mb-2">
            Nexus Trading Co.
          </h1>
          <p className="text-sm font-semibold text-slate-700">
            Kanda, Batata, Lasun, Bhajipala Adatdar Aani Order Suppliers
          </p>
          <p className="text-sm text-slate-600">A.P.M.C Market Yard, Pune</p>
          <div className="flex justify-between text-xs font-bold mt-4 px-4 text-slate-800">
            <span>Contact 1: 9561809999</span>
            <span>Contact 2: 7620149999</span>
          </div>
        </div>

        {/* Bill Meta */}
        <div className="flex flex-col sm:flex-row justify-between text-sm font-bold border-b border-slate-300 pb-4 mb-4 gap-2">
          <div className="flex flex-col gap-1">
            <span className="text-red-800 uppercase tracking-wide">
              Customer Name:
            </span>
            <span className="text-lg">{bill.customerName}</span>
          </div>
          <div className="flex flex-col gap-1 sm:text-right">
            <span>
              <span className="text-red-800 uppercase">Bill No:</span>{" "}
              {bill.billNo}
            </span>
            <span>
              <span className="text-red-800 uppercase">Date:</span>{" "}
              {new Date(bill.date).toLocaleDateString("en-IN")}
            </span>
          </div>
        </div>

        {/* Items Table (Classic Look) */}
        <div className="border-2 border-red-800 rounded-sm overflow-hidden mb-6">
          <table className="w-full text-sm text-left">
            <thead className="bg-red-800 text-white">
              <tr>
                <th className="py-2 px-3 border-r border-red-700 uppercase">
                  Item
                </th>
                <th className="py-2 px-3 border-r border-red-700 uppercase text-center">
                  Bags
                </th>
                <th className="py-2 px-3 border-r border-red-700 uppercase text-right">
                  Weight
                </th>
                <th className="py-2 px-3 border-r border-red-700 uppercase text-right">
                  Rate
                </th>
                <th className="py-2 px-3 uppercase text-right">Amount</th>
              </tr>
            </thead>
            <tbody>
              {bill.items.map((item, index) => (
                <tr key={item._id || index} className="border-b border-red-200">
                  <td className="py-2 px-3 border-r border-red-200 font-semibold">
                    {item.itemName}
                  </td>
                  <td className="py-2 px-3 border-r border-red-200 text-center">
                    {item.bags}
                  </td>
                  <td className="py-2 px-3 border-r border-red-200 text-right">
                    {item.weight}
                  </td>
                  <td className="py-2 px-3 border-r border-red-200 text-right">
                    {item.rate}
                  </td>
                  <td className="py-2 px-3 text-right font-medium">
                    {item.amount.toFixed(2)}
                  </td>
                </tr>
              ))}
              {/* Empty rows to mimic classic paper format if items are few */}
              {bill.items.length < 5 &&
                [...Array(5 - bill.items.length)].map((_, i) => (
                  <tr
                    key={`empty-${i}`}
                    className="border-b border-red-200 h-8"
                  >
                    <td className="border-r border-red-200"></td>
                    <td className="border-r border-red-200"></td>
                    <td className="border-r border-red-200"></td>
                    <td className="border-r border-red-200"></td>
                    <td></td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>

        {/* Footer Calculations */}
        <div className="flex flex-col sm:flex-row justify-between items-end gap-6 text-sm">
          {/* Bank Details / Signature Space */}
          <div className="flex-1 w-full border border-slate-300 p-4 h-32 rounded-sm text-center flex items-center justify-center text-slate-400">
            [ Bank Accounts / Signature Space ]
          </div>

          {/* Calculation Table */}
          <div className="w-full sm:w-72 border-2 border-red-800 rounded-sm overflow-hidden">
            <div className="flex justify-between border-b border-red-200 p-2">
              <span className="font-semibold text-slate-600">SUB TOTAL</span>
              <span className="font-bold">{bill.subTotal?.toFixed(2)}</span>
            </div>
            <div className="flex justify-between border-b border-red-200 p-2">
              <span className="font-semibold text-slate-600">COMMISSION</span>
              <span className="font-bold">{bill.commission?.toFixed(2)}</span>
            </div>
            <div className="flex justify-between border-b border-red-200 p-2">
              <span className="font-semibold text-slate-600">MARKET FEE</span>
              <span className="font-bold">{bill.marketFee?.toFixed(2)}</span>
            </div>
            <div className="flex justify-between border-b border-red-200 p-2">
              <span className="font-semibold text-slate-600">HAMALI</span>
              <span className="font-bold">{bill.hamali?.toFixed(2)}</span>
            </div>
            <div className="flex justify-between border-b border-red-200 p-2">
              <span className="font-semibold text-slate-600">LEAIVY</span>
              <span className="font-bold">{bill.levy?.toFixed(2)}</span>
            </div>
            <div className="flex justify-between border-b border-red-200 p-2 bg-slate-50">
              <span className="font-semibold text-slate-600">NET AMOUNT</span>
              <span className="font-bold">{bill.netAmount?.toFixed(2)}</span>
            </div>
            <div className="flex justify-between border-b border-red-200 p-2">
              <span className="font-semibold text-slate-600">PREVIOUS BAL</span>
              <span className="font-bold">{bill.previousBal?.toFixed(2)}</span>
            </div>
            <div className="flex justify-between p-3 bg-red-800 text-white text-base">
              <span className="font-bold">TOTAL AMOUNT</span>
              <span className="font-extrabold text-lg">
                ₹{bill.totalAmount?.toLocaleString("en-IN")}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
