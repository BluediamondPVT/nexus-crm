// src/app/dashboard/bills/page.jsx
"use client";
import { useState, useEffect } from "react";
import axios from "axios";
import {
  flexRender,
  getCoreRowModel,
  getSortedRowModel,
  useReactTable,
} from "@tanstack/react-table";
import Link from "next/link";
import * as XLSX from "xlsx"; // 🔥 Excel Import
import {
  Plus,
  Receipt,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  Edit,
  Trash2,
  AlertCircle,
  X,
  Eye,
  Download,
} from "lucide-react";

export default function BillsPage() {
  const [data, setData] = useState([]);
  const [sorting, setSorting] = useState([]);

  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [billToDelete, setBillToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    fetchBills();
  }, []);

  const fetchBills = async () => {
    try {
      const res = await axios.get("/api/bills");
      if (res.data.success) setData(res.data.data);
    } catch (error) {
      console.error("Failed to fetch bills");
    }
  };

  // 🔥 EXCEL DOWNLOAD LOGIC
  const exportToExcel = () => {
    if (data.length === 0) return alert("No data to export!");

    // Data format karna Excel ke liye
    const excelData = data.map((bill) => ({
      "Bill No": bill.billNo,
      Date: new Date(bill.date).toLocaleDateString("en-IN"),
      "Customer Name": bill.customerName,
      "Total Bags": bill.totalBags,
      "Total Weight (KG)": bill.totalWeight,
      "Sub Total (₹)": bill.subTotal,
      "Commission (₹)": bill.commission,
      "Market Fee (₹)": bill.marketFee,
      "Hamali (₹)": bill.hamali,
      "Levy (₹)": bill.levy,
      "Net Amount (₹)": bill.netAmount,
      "Previous Balance (₹)": bill.previousBal,
      "Total Amount (₹)": bill.totalAmount,
    }));

    const worksheet = XLSX.utils.json_to_sheet(excelData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "All Bills");
    XLSX.writeFile(
      workbook,
      `NexusCRM_Bills_${new Date().toISOString().split("T")[0]}.xlsx`,
    );
  };

  const openDeleteModal = (bill) => {
    setBillToDelete(bill);
    setIsDeleteModalOpen(true);
  };

  const closeDeleteModal = () => {
    setIsDeleteModalOpen(false);
    setBillToDelete(null);
  };

  const handleDelete = async () => {
    if (!billToDelete) return;
    setIsDeleting(true);
    try {
      await axios.delete(`/api/bills/${billToDelete._id}`);
      setData(data.filter((bill) => bill._id !== billToDelete._id));
      closeDeleteModal();
    } catch (error) {
      alert("Failed to delete the bill.");
    } finally {
      setIsDeleting(false);
    }
  };

  const columns = [
    {
      accessorKey: "billNo",
      header: "Bill No",
      cell: (info) => (
        <span className="font-semibold text-slate-900 bg-slate-100 px-2 py-1 rounded-md text-sm">
          {info.getValue()}
        </span>
      ),
    },
    {
      accessorKey: "customerName",
      header: "Customer Name",
      cell: (info) => (
        <span className="font-medium text-slate-700">{info.getValue()}</span>
      ),
    },
    {
      accessorKey: "totalBags",
      header: "Bags",
      cell: (info) => (
        <span className="text-slate-600 font-medium">
          {info.getValue() || 0}
        </span>
      ),
    },
    {
      accessorKey: "totalAmount",
      header: "Total Amount",
      cell: (info) => {
        const amount = info.getValue() || info.row.original.netAmount || 0;
        return (
          <span className="font-bold text-blue-600">
            ₹{amount.toLocaleString("en-IN")}
          </span>
        );
      },
    },
    {
      accessorKey: "date",
      header: "Date",
      cell: (info) => {
        const date = new Date(info.getValue());
        return (
          <span className="text-slate-500 text-sm">
            {date.toLocaleDateString("en-IN", {
              day: "2-digit",
              month: "short",
              year: "numeric",
            })}
          </span>
        );
      },
    },
    {
      id: "actions",
      header: "",
      cell: ({ row }) => {
        const bill = row.original;
        return (
          <div className="flex items-center justify-end gap-1 pr-4">
            {/* 🔥 VIEW BUTTON */}
            <Link
              href={`/dashboard/bills/${bill._id}/view`}
              className="p-2 text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors"
              title="View & Print Bill"
            >
              <Eye className="w-4 h-4" />
            </Link>
            <Link
              href={`/dashboard/bills/${bill._id}`}
              className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
              title="Edit Bill"
            >
              <Edit className="w-4 h-4" />
            </Link>
            <button
              onClick={() => openDeleteModal(bill)}
              className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
              title="Delete Bill"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        );
      },
    },
  ];

  const table = useReactTable({
    data,
    columns,
    state: { sorting },
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
  });

  return (
    <div className="min-h-screen bg-slate-50/50 p-4 md:p-8 lg:p-12 relative">
      <div className="max-w-7xl mx-auto">
        {/* HEADER SECTION */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
          <div className="flex items-center gap-3">
            <div className="bg-white p-2.5 rounded-xl shadow-sm border border-slate-200">
              <Receipt className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
                All Bills
              </h1>
              <p className="text-slate-500 text-sm mt-0.5">
                Manage and track your APMC receipts
              </p>
            </div>
          </div>

          {/* 🔥 BUTTONS: EXCEL & CREATE */}
          <div className="flex items-center gap-3 w-full sm:w-auto">
            <button
              onClick={exportToExcel}
              className="flex-1 sm:flex-none flex justify-center items-center gap-2 bg-white text-slate-700 border border-slate-200 px-5 py-2.5 rounded-xl font-semibold hover:bg-slate-50 transition-all shadow-sm"
            >
              <Download className="w-4 h-4" />
              <span>Excel</span>
            </button>
            <Link
              href="/dashboard/bills/new"
              className="flex-1 sm:flex-none flex justify-center items-center gap-2 bg-blue-600 text-white px-5 py-2.5 rounded-xl font-semibold hover:bg-blue-700 shadow-[0_4px_14px_0_rgb(37,99,235,0.39)] hover:-translate-y-0.5 transition-all"
            >
              <Plus className="w-5 h-5" />
              <span>Create Bill</span>
            </Link>
          </div>
        </div>

        {/* TABLE CONTAINER */}
        <div className="bg-white rounded-2xl shadow-[0_2px_20px_rgb(0,0,0,0.04)] border border-slate-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left whitespace-nowrap">
              <thead className="bg-slate-50 border-b border-slate-100">
                {table.getHeaderGroups().map((headerGroup) => (
                  <tr key={headerGroup.id}>
                    {headerGroup.headers.map((header) => (
                      <th
                        key={header.id}
                        onClick={header.column.getToggleSortingHandler()}
                        className="p-5 text-xs font-bold text-slate-500 uppercase tracking-wider cursor-pointer hover:bg-slate-100/50 transition-colors select-none group"
                      >
                        <div className="flex items-center gap-2">
                          {flexRender(
                            header.column.columnDef.header,
                            header.getContext(),
                          )}
                          {header.column.id !== "actions" && (
                            <div className="w-4 h-4 flex items-center justify-center">
                              {{
                                asc: (
                                  <ArrowUp className="w-4 h-4 text-blue-600" />
                                ),
                                desc: (
                                  <ArrowDown className="w-4 h-4 text-blue-600" />
                                ),
                              }[header.column.getIsSorted()] ?? (
                                <ArrowUpDown className="w-4 h-4 text-slate-300 opacity-0 group-hover:opacity-100 transition-opacity" />
                              )}
                            </div>
                          )}
                        </div>
                      </th>
                    ))}
                  </tr>
                ))}
              </thead>
              <tbody className="divide-y divide-slate-50">
                {table.getRowModel().rows.length > 0 ? (
                  table.getRowModel().rows.map((row) => (
                    <tr
                      key={row.id}
                      className="hover:bg-slate-50/80 transition-colors group"
                    >
                      {row.getVisibleCells().map((cell) => (
                        <td
                          key={cell.id}
                          className="p-5 text-sm text-slate-800"
                        >
                          {flexRender(
                            cell.column.columnDef.cell,
                            cell.getContext(),
                          )}
                        </td>
                      ))}
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td
                      colSpan={columns.length}
                      className="p-12 text-center text-slate-500"
                    >
                      <div className="flex flex-col items-center justify-center gap-3">
                        <Receipt className="w-12 h-12 text-slate-200" />
                        <p className="text-base font-medium">No bills found</p>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          <div className="bg-slate-50 border-t border-slate-100 p-4 text-xs font-medium text-slate-500 flex justify-between items-center">
            <span>Showing {table.getRowModel().rows.length} bills</span>
          </div>
        </div>
      </div>

      {/* Delete Modal (Same as before) */}
      {isDeleteModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden">
            <div className="flex justify-between items-center p-5 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <div className="bg-red-100 p-2 rounded-full text-red-600">
                  <AlertCircle className="w-5 h-5" />
                </div>
                <h3 className="font-bold text-slate-900 text-lg">
                  Delete Bill?
                </h3>
              </div>
              <button
                onClick={closeDeleteModal}
                className="text-slate-400 hover:text-slate-600 hover:bg-slate-100 p-1.5 rounded-lg transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6">
              <p className="text-slate-600 mb-2">
                Are you sure you want to delete this bill?
              </p>
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                <p className="text-sm font-semibold text-slate-900">
                  Bill No:{" "}
                  <span className="text-blue-600">{billToDelete?.billNo}</span>
                </p>
                <p className="text-sm text-slate-600 mt-1">
                  Customer: {billToDelete?.customerName}
                </p>
                <p className="text-sm text-slate-600 mt-1">
                  Amount: ₹{billToDelete?.totalAmount?.toLocaleString("en-IN")}
                </p>
              </div>
            </div>
            <div className="p-5 bg-slate-50 border-t border-slate-100 flex justify-end gap-3">
              <button
                onClick={closeDeleteModal}
                disabled={isDeleting}
                className="px-5 py-2.5 text-sm font-bold text-slate-600 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                disabled={isDeleting}
                className="px-5 py-2.5 text-sm font-bold text-white bg-red-600 rounded-xl hover:bg-red-700 transition-all"
              >
                {isDeleting ? "Deleting..." : "Yes, Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
