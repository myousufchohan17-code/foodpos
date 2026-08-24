import * as XLSX from "xlsx";
import { formatCurrency, isSameDay } from "./format";

const FILE_NAME = "Reewali-Katakat-Business-Overview.xlsx";
const HANDLE_KEY = "reewali_excel_file_handle";

function openHandleDb() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open("reewali_excel", 1);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains("handles")) {
        db.createObjectStore("handles");
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function loadFileHandle() {
  try {
    const db = await openHandleDb();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction("handles", "readonly");
      const req = tx.objectStore("handles").get(HANDLE_KEY);
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => reject(req.error);
    });
  } catch {
    return null;
  }
}

async function saveFileHandle(handle) {
  try {
    const db = await openHandleDb();
    await new Promise((resolve, reject) => {
      const tx = db.transaction("handles", "readwrite");
      const req = tx.objectStore("handles").put(handle, HANDLE_KEY);
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
  } catch {
    // ignore
  }
}

function aoaToSheet(rows) {
  const sheet = XLSX.utils.aoa_to_sheet(rows);
  sheet["!cols"] = [
    { wch: 28 },
    { wch: 22 },
    { wch: 36 },
  ];
  return sheet;
}

export function buildBusinessOverviewWorkbook({
  stats,
  settings,
  orders,
  products,
  customers,
}) {
  const todayOrderCount = orders.filter((o) => isSameDay(o.createdAt)).length;
  const restaurant = settings.restaurantName || "Reewali Katakat";
  const currency = settings.currency || "PKR";
  const generatedAt = new Date().toLocaleString("en-PK");

  const overview = [
    ["Business Overview", restaurant],
    ["Live performance for", restaurant],
    ["Generated at", generatedAt],
    [],
    ["Metric", "Value", "Notes"],
    [
      "Total Sales",
      formatCurrency(stats.revenue, currency),
      `${stats.completedOrders} paid/completed`,
    ],
    [
      "Today's Sales",
      formatCurrency(stats.todaySales, currency),
      `${todayOrderCount} orders today`,
    ],
    [
      "Pending Orders",
      stats.pendingOrders,
      `${stats.totalOrders} total orders`,
    ],
    [
      "Outstanding",
      formatCurrency(stats.outstanding, currency),
      "Unpaid / partial balances",
    ],
    ["Customers", stats.customers, ""],
    ["Products", stats.products, ""],
    [
      "Paid Amount",
      formatCurrency(stats.paidAmount, currency),
      "",
    ],
    [
      "Low / Out Stock",
      stats.lowStock + stats.outOfStock,
      `${stats.lowStock} low, ${stats.outOfStock} out of stock`,
    ],
  ];

  const orderRows = [
    [
      "Order ID",
      "Invoice",
      "Customer",
      "Total",
      "Paid",
      "Status",
      "Payment",
      "Date",
    ],
    ...orders.map((order) => [
      order.id,
      order.invoiceNumber || "",
      order.customer || "",
      Number(order.total || 0),
      Number(order.paidAmount || 0),
      order.status || "",
      order.paymentStatus || "",
      order.date || "",
    ]),
  ];

  const productRows = [
    ["Name", "Category", "Price", "Stock", "Status", "Availability"],
    ...products.map((product) => [
      product.name,
      product.category,
      Number(product.price || 0),
      Number(product.stock || 0),
      product.status || "",
      product.availability || product.stockStatus || "",
    ]),
  ];

  const customerRows = [
    ["Name", "Phone", "Email", "Total Orders", "Total Spent"],
    ...customers.map((customer) => [
      customer.name,
      customer.phone || "",
      customer.email || "",
      Number(customer.totalOrders || 0),
      Number(customer.totalSpent || 0),
    ]),
  ];

  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(
    workbook,
    aoaToSheet(overview),
    "Business Overview"
  );
  XLSX.utils.book_append_sheet(
    workbook,
    XLSX.utils.aoa_to_sheet(orderRows),
    "Orders"
  );
  XLSX.utils.book_append_sheet(
    workbook,
    XLSX.utils.aoa_to_sheet(productRows),
    "Products"
  );
  XLSX.utils.book_append_sheet(
    workbook,
    XLSX.utils.aoa_to_sheet(customerRows),
    "Customers"
  );
  return workbook;
}

function workbookToArrayBuffer(workbook) {
  return XLSX.write(workbook, {
    bookType: "xlsx",
    type: "array",
  });
}

export function downloadBusinessOverviewExcel(data) {
  const workbook = buildBusinessOverviewWorkbook(data);
  XLSX.writeFile(workbook, FILE_NAME);
}

async function writeToHandle(handle, workbook) {
  const permission = await handle.requestPermission({ mode: "readwrite" });
  if (permission !== "granted") return false;
  const writable = await handle.createWritable();
  await writable.write(workbookToArrayBuffer(workbook));
  await writable.close();
  return true;
}

export async function updateBusinessOverviewExcel(data) {
  const workbook = buildBusinessOverviewWorkbook(data);
  const existing = await loadFileHandle();

  if (existing) {
    try {
      const written = await writeToHandle(existing, workbook);
      if (written) return { ok: true, mode: "updated" };
    } catch {
      // fall through to picker / download
    }
  }

  if (typeof window.showSaveFilePicker === "function") {
    try {
      const handle = await window.showSaveFilePicker({
        suggestedName: FILE_NAME,
        types: [
          {
            description: "Excel workbook",
            accept: {
              "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet":
                [".xlsx"],
            },
          },
        ],
      });
      await saveFileHandle(handle);
      await writeToHandle(handle, workbook);
      return { ok: true, mode: "linked" };
    } catch (error) {
      if (error?.name === "AbortError") {
        return { ok: false, mode: "cancelled" };
      }
    }
  }

  downloadBusinessOverviewExcel(data);
  return { ok: true, mode: "downloaded" };
}

export async function syncLinkedExcelFile(data) {
  const handle = await loadFileHandle();
  if (!handle) return false;
  try {
    const workbook = buildBusinessOverviewWorkbook(data);
    return await writeToHandle(handle, workbook);
  } catch {
    return false;
  }
}
