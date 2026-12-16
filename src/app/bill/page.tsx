"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useMemo, useState } from "react";
import { ArrowLeft, Download, MessageCircle, Printer } from "lucide-react";
import { BillPaper, downloadOrderHtml, type PrintFormat } from "@/components/BillPaper";
import { useSyamStore } from "@/hooks/useSyamStore";
import { buildWhatsAppShareUrl } from "@/lib/billing";

function BillPageContent() {
  const { hydrated, orders, settings } = useSyamStore();
  const searchParams = useSearchParams();
  const orderId = searchParams.get("id");
  const billNo = searchParams.get("billNo");

  const [format, setFormat] = useState<PrintFormat>("80mm");
  const [waPhone, setWaPhone] = useState("");

  const order = useMemo(() => {
    if (orderId) return orders.find((o) => o.id === orderId) || null;
    if (billNo) return orders.find((o) => o.billNo === billNo) || null;
    return orders[0] || null;
  }, [orders, orderId, billNo]);

  useEffect(() => {
    if (order?.customerPhone) {
      setWaPhone(order.customerPhone);
    }
  }, [order?.id, order?.customerPhone]);

  useEffect(() => {
    const cleanup = () => {
      document.body.classList.remove("printing-bill-page");
      document.body.classList.remove("printing-a4");
    };
    window.addEventListener("afterprint", cleanup);
    return () => {
      cleanup();
      window.removeEventListener("afterprint", cleanup);
    };
  }, []);

  const handlePrint = () => {
    document.body.classList.add("printing-bill-page");
    if (format === "a4") {
      document.body.classList.add("printing-a4");
    } else {
      document.body.classList.remove("printing-a4");
    }
    window.print();
  };

  if (!hydrated) {
    return (
      <div style={{ padding: "3rem 1rem", textAlign: "center" }}>
        Loading GST Bill…
      </div>
    );
  }

  if (!order) {
    return (
      <main className="bill-page-shell">
        <div className="bill-empty-card">
          <h1>Bill Not Found</h1>
          <p>
            No bill matches this link in your browser storage. Place an order from the menu or create one in Staff POS.
          </p>
          <div style={{ display: "flex", gap: "0.75rem", justifyContent: "center", flexWrap: "wrap" }}>
            <Link href="/menu" className="btn btn-primary">
              Go to Menu
            </Link>
            <Link href="/pos" className="btn btn-outline">
              Open Staff POS
            </Link>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="bill-page-shell">
      <div className="bill-page-toolbar no-print">
        <div className="bill-page-nav">
          <Link href="/menu" className="btn btn-sm btn-outline">
            <ArrowLeft size={14} aria-hidden="true" />
            Menu
          </Link>
          <Link href="/pos" className="btn btn-sm btn-outline">
            Staff POS
          </Link>
        </div>

        <div className="bill-page-controls">
          <div className="print-format-switch" role="group" aria-label="Print width">
            <button
              type="button"
              className={format === "80mm" ? "active" : ""}
              onClick={() => setFormat("80mm")}
            >
              80mm Thermal
            </button>
            <button
              type="button"
              className={format === "a4" ? "active" : ""}
              onClick={() => setFormat("a4")}
            >
              A4 Invoice
            </button>
          </div>

          <button type="button" className="btn btn-sm btn-primary" onClick={handlePrint}>
            <Printer size={14} aria-hidden="true" />
            Print Bill
          </button>

          <button
            type="button"
            className="btn btn-sm btn-outline"
            onClick={() => downloadOrderHtml(order, settings, "bill")}
          >
            <Download size={14} aria-hidden="true" />
            Download
          </button>
        </div>
      </div>

      <div className="bill-page-whatsapp no-print">
        <input
          type="tel"
          className="pos-input"
          value={waPhone}
          onChange={(e) => setWaPhone(e.target.value)}
          placeholder="Customer WhatsApp number (e.g. 9876543210)"
          aria-label="Customer WhatsApp number"
        />
        <a
          href={buildWhatsAppShareUrl(order, settings, waPhone)}
          target="_blank"
          rel="noopener noreferrer"
          className="btn btn-sm btn-wa-share"
        >
          <MessageCircle size={15} aria-hidden="true" />
          Share on WhatsApp
        </a>
      </div>

      <div className="bill-page-paper-wrap">
        <BillPaper mode="bill" order={order} settings={settings} format={format} />
      </div>
    </main>
  );
}

export default function BillPage() {
  return (
    <Suspense fallback={<div style={{ padding: "2rem", textAlign: "center" }}>Loading Bill…</div>}>
      <BillPageContent />
    </Suspense>
  );
}
