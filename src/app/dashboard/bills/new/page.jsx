// src/app/dashboard/bills/new/page.jsx
"use client";
import { useState, useEffect } from "react";
import { useForm, useFieldArray } from "react-hook-form";
import { useRouter } from "next/navigation";
import axios from "axios";
import { Trash2, Plus, Receipt } from "lucide-react";

export default function CreateBillPage() {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);

  // 🚀 FIX: Default 0 ki jagah empty strings ("") use kiye hain
  const { register, control, handleSubmit, watch, setValue } = useForm({
    defaultValues: {
      customerName: "",
      items: [{ itemName: "", bags: "", weight: "", rate: "", amount: "" }],
      commission: "",
      marketFee: 161.8, // Fixed market rules
      hamali: "",
      levy: 93.6,
      previousBal: "",
      subTotal: "",
      totalBags: "",
      totalWeight: "",
      netAmount: "",
      totalAmount: "",
    },
  });

  const { fields, append, remove } = useFieldArray({ control, name: "items" });

  const itemsWatch = watch("items");
  const subTotalWatch = watch("subTotal") || 0;
  const commissionWatch = watch("commission") || 0;
  const marketFeeWatch = watch("marketFee") || 0;
  const hamaliWatch = watch("hamali") || 0;
  const levyWatch = watch("levy") || 0;
  const previousBalWatch = watch("previousBal") || 0;

  const displayTotalBags = watch("totalBags") || "";
  const displayTotalWeight = watch("totalWeight") || "";
  const displaySubTotal = watch("subTotal") || "";

  useEffect(() => {
    let subTotal = 0;
    let totalBags = 0;
    let totalWeight = 0;

    itemsWatch.forEach((item, index) => {
      const weight = parseFloat(item.weight) || 0;
      const rate = parseFloat(item.rate) || 0;

      const amount = (weight / 10) * rate;

      // Zero ki jagah blank dikhane ka logic
      const displayAmount = amount > 0 ? Number(amount.toFixed(2)) : "";

      if (item.amount !== displayAmount) {
        setValue(`items.${index}.amount`, displayAmount);
      }

      subTotal += amount;
      totalBags += parseFloat(item.bags) || 0;
      totalWeight += weight;
    });

    setValue("subTotal", subTotal > 0 ? Number(subTotal.toFixed(2)) : "");
    setValue("totalBags", totalBags > 0 ? Number(totalBags.toFixed(2)) : "");
    setValue(
      "totalWeight",
      totalWeight > 0 ? Number(totalWeight.toFixed(2)) : "",
    );

    const comm = parseFloat(commissionWatch) || 0;
    const mFee = parseFloat(marketFeeWatch) || 0;
    const ham = parseFloat(hamaliWatch) || 0;
    const lev = parseFloat(levyWatch) || 0;
    const prevBal = parseFloat(previousBalWatch) || 0;

    const rawNetAmount = subTotal + comm + mFee + ham + lev;
    const roundedNetAmount = Math.round(rawNetAmount);
    const rawTotalAmount = roundedNetAmount + prevBal;

    setValue("netAmount", roundedNetAmount > 0 ? roundedNetAmount : "");
    setValue("totalAmount", rawTotalAmount > 0 ? rawTotalAmount : "");
  }, [
    itemsWatch,
    commissionWatch,
    marketFeeWatch,
    hamaliWatch,
    levyWatch,
    previousBalWatch,
    setValue,
  ]);

  const handleAutoCommission = () => {
    const calculatedComm = (parseFloat(subTotalWatch) || 0) * 0.06;
    setValue(
      "commission",
      calculatedComm > 0 ? Number(calculatedComm.toFixed(2)) : "",
    );
  };

  const onSubmit = async (data) => {
    setIsSubmitting(true);
    try {
      await axios.post("/api/bills", data);
      router.push("/dashboard/bills");
    } catch (error) {
      alert("Error saving bill!");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50/50 p-4 md:p-8 lg:p-12">
      <div className="max-w-6xl mx-auto bg-white rounded-2xl shadow-[0_2px_20px_rgb(0,0,0,0.04)] border border-slate-100 overflow-hidden">
        {/* PAGE HEADER */}
        <div className="bg-slate-900 px-8 py-6 flex items-center gap-3">
          <div className="bg-blue-500/20 p-2 rounded-lg">
            <Receipt className="w-6 h-6 text-blue-400" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-white">Create New Bill</h2>
            <p className="text-slate-400 text-sm mt-1">
              Generate APMC Mandi receipt & calculate totals
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="p-8 space-y-8">
          {/* CUSTOMER INFO */}
          <div className="max-w-md">
            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
              Customer Name
            </label>
            <input
              {...register("customerName", { required: true })}
              className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all outline-none text-slate-800 font-medium placeholder:text-slate-400"
              placeholder="e.g., ARIF BABAMIYA"
            />
          </div>

          {/* ITEMS TABLE */}
          <div className="border border-slate-200 rounded-xl overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left whitespace-nowrap">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 text-xs font-bold uppercase tracking-wider">
                  <tr>
                    <th className="p-4 w-1/4">Item Name</th>
                    <th className="p-4 w-32">Bags</th>
                    <th className="p-4 w-32">Weight (KG)</th>
                    <th className="p-4 w-32">Rate (/10kg)</th>
                    <th className="p-4 text-right">Amount</th>
                    <th className="p-4 w-16 text-center">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {fields.map((field, index) => (
                    <tr
                      key={field.id}
                      className="hover:bg-slate-50/50 transition-colors"
                    >
                      <td className="p-3">
                        <input
                          placeholder="Item..."
                          {...register(`items.${index}.itemName`)}
                          className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none text-sm transition-all"
                        />
                      </td>
                      <td className="p-3">
                        <input
                          type="number"
                          step="any"
                          placeholder="0"
                          {...register(`items.${index}.bags`)}
                          className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none text-sm transition-all"
                        />
                      </td>
                      <td className="p-3">
                        <input
                          type="number"
                          step="any"
                          placeholder="0"
                          {...register(`items.${index}.weight`)}
                          className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none text-sm transition-all"
                        />
                      </td>
                      <td className="p-3">
                        <input
                          type="number"
                          step="any"
                          placeholder="0"
                          {...register(`items.${index}.rate`)}
                          className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none text-sm transition-all"
                        />
                      </td>
                      <td className="p-3 text-right">
                        <input
                          readOnly
                          placeholder="0.00"
                          {...register(`items.${index}.amount`)}
                          className="w-full text-right bg-transparent outline-none font-semibold text-slate-700"
                        />
                      </td>
                      <td className="p-3 text-center">
                        <button
                          type="button"
                          onClick={() => remove(index)}
                          className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>

                <tfoot className="bg-slate-50 font-bold border-t border-slate-200 text-slate-700 text-sm">
                  <tr>
                    <td className="p-4 text-right uppercase tracking-wider text-slate-500 text-xs">
                      Total
                    </td>
                    <td className="p-4 text-blue-600">{displayTotalBags}</td>
                    <td className="p-4 text-blue-600">{displayTotalWeight}</td>
                    <td className="p-4"></td>
                    <td className="p-4 text-right text-slate-900 text-base">
                      {displaySubTotal}
                    </td>
                    <td className="p-4"></td>
                  </tr>
                </tfoot>
              </table>
            </div>

            <button
              type="button"
              onClick={() =>
                append({
                  itemName: "",
                  bags: "",
                  weight: "",
                  rate: "",
                  amount: "",
                })
              }
              className="w-full py-3 bg-white text-sm font-semibold text-blue-600 border-t border-slate-200 hover:bg-blue-50 transition-colors flex items-center justify-center gap-2"
            >
              <Plus className="w-4 h-4" /> Add Row
            </button>
          </div>

          {/* FOOTER TOTALS (Editable & Clean UI) */}
          <div className="flex justify-end pt-4">
            <div className="w-full md:w-96 border border-slate-200 rounded-xl overflow-hidden bg-white shadow-sm text-sm">
              <div className="flex justify-between items-center p-3 border-b border-slate-100">
                <span className="font-semibold text-slate-500 uppercase tracking-wider text-xs pl-2">
                  Sub Total
                </span>
                <input
                  readOnly
                  placeholder="0.00"
                  {...register("subTotal")}
                  className="text-right bg-transparent w-32 font-bold outline-none text-slate-800 pr-2"
                />
              </div>

              <div className="flex justify-between items-center p-3 border-b border-slate-100 bg-slate-50/50">
                <span className="font-semibold text-slate-500 uppercase tracking-wider text-xs pl-2">
                  Commission
                </span>
                <div className="flex items-center gap-3 pr-2">
                  <button
                    type="button"
                    onClick={handleAutoCommission}
                    className="text-[10px] font-bold bg-white border border-slate-200 text-slate-600 px-2 py-1 rounded hover:bg-slate-100 shadow-sm transition-all"
                  >
                    6% AUTO
                  </button>
                  <input
                    type="number"
                    step="any"
                    placeholder="0"
                    {...register("commission")}
                    className="text-right bg-transparent border-b border-slate-300 w-20 outline-none font-semibold text-slate-800 focus:border-blue-500"
                  />
                </div>
              </div>

              <div className="flex justify-between items-center p-3 border-b border-slate-100">
                <span className="font-semibold text-slate-500 uppercase tracking-wider text-xs pl-2">
                  Market Fee
                </span>
                <input
                  type="number"
                  step="any"
                  placeholder="0"
                  {...register("marketFee")}
                  className="text-right border border-slate-200 w-24 rounded-lg px-3 py-1.5 mr-2 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all"
                />
              </div>

              <div className="flex justify-between items-center p-3 border-b border-slate-100">
                <span className="font-semibold text-slate-500 uppercase tracking-wider text-xs pl-2">
                  Hamali
                </span>
                <input
                  type="number"
                  step="any"
                  placeholder="0"
                  {...register("hamali")}
                  className="text-right border border-slate-200 w-24 rounded-lg px-3 py-1.5 mr-2 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all"
                />
              </div>

              <div className="flex justify-between items-center p-3 border-b border-slate-100">
                <span className="font-semibold text-slate-500 uppercase tracking-wider text-xs pl-2">
                  Leaivy
                </span>
                <input
                  type="number"
                  step="any"
                  placeholder="0"
                  {...register("levy")}
                  className="text-right border border-slate-200 w-24 rounded-lg px-3 py-1.5 mr-2 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all"
                />
              </div>

              <div className="flex justify-between items-center p-3 border-b border-slate-100 bg-blue-50/50">
                <span className="font-semibold text-blue-800 uppercase tracking-wider text-xs pl-2">
                  Net Amount
                </span>
                <input
                  readOnly
                  placeholder="0"
                  {...register("netAmount")}
                  className="text-right bg-transparent w-32 outline-none font-bold text-blue-900 pr-2"
                />
              </div>

              <div className="flex justify-between items-center p-3 border-b border-slate-100">
                <span className="font-semibold text-slate-500 uppercase tracking-wider text-xs pl-2">
                  Previous Bal
                </span>
                <input
                  type="number"
                  step="any"
                  placeholder="0"
                  {...register("previousBal")}
                  className="text-right border border-slate-200 w-24 rounded-lg px-3 py-1.5 mr-2 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all"
                />
              </div>

              <div className="flex justify-between items-center p-5 bg-slate-900 text-white">
                <span className="font-bold tracking-wider text-sm pl-1 uppercase text-slate-300">
                  Total Amount
                </span>
                <input
                  readOnly
                  placeholder="0"
                  {...register("totalAmount")}
                  className="text-right bg-transparent w-40 outline-none font-bold text-2xl pr-1"
                />
              </div>
            </div>
          </div>

          <div className="flex justify-end pt-4">
            <button
              disabled={isSubmitting}
              type="submit"
              className="w-full md:w-96 py-4 bg-blue-600 text-white font-bold rounded-xl hover:bg-blue-700 shadow-[0_4px_14px_0_rgb(37,99,235,0.39)] hover:shadow-[0_6px_20px_rgba(37,99,235,0.23)] hover:-translate-y-0.5 transition-all disabled:opacity-70 disabled:hover:translate-y-0"
            >
              {isSubmitting ? "Generating Bill..." : "Generate Final Bill"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
