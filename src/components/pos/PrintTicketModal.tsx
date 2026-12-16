"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Download, ExternalLink, MessageCircle, Printer, X } from "lucide-react";
import { BillPaper, downloadOrderHtml, type PrintFormat } from "@/components/BillPaper";
import { buildWhatsAppShareUrl } from "@/lib/billing";
import type { KotTicket, OrderRecord, RestaurantSettings } from "@/types/restaurant";

export type PrintMode = "kot" | "bill";

interface PrintTicketModalProps {
  mode: PrintMode;
  order: OrderRecord;
  settings: RestaurantSettings;
  kotTicket?: KotTicket;
  onClose: () => void;
}

export function PrintTicketModal({
  mode,
  order,
  settings,
  kotTicket,
  onClose
}: PrintTicketModalProps) {
  const [format, setFormat] = useState<PrintFormat>("80mm");
  const [waPhone, setWaPhone] = useState(order.customerPhone || "");

  useEffect(() => {
    setWaPhone(order.customerPhone || "");
  }, [order.id, order.customerPhone]);

  useEffect(() => {
    const cleanup = () => {
      document.body.classList.remove("printing-ticket");
      document.body.classList.remove("printing-a4");
    };
    window.addEventListener("afterprint", cleanup);
    return () => {
      cleanup();
      window.removeEventListener("afterprint", cleanup);
    };
  }, []);

  const triggerPrint = () => {
    document.body.classList.add("printing-ticket");
    if (mode === "bill" && format === "a4") {
      document.body.classList.add("printing-a4");
    } else {
      document.body.classList.remove("printing-a4");
    }
    window.print();
  };

  const activeKotNo = kotTicket?.kotNo || order.kotNo;

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={mode === "kot" ? "Kitchen Order Ticket" : "Customer GST Bill"}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className={`modal-card ${mode === "bill" && format === "a4" ? "modal-card-a4" : ""}`}>
        <div className="modal-toolbar no-print">
          <div>
            <strong>
              {mode === "kot"
                ? `Kitchen Order Ticket — ${activeKotNo}`
                : `GST Bill — ${order.billNo}`}
            </strong>
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "0.45rem", alignItems: "center" }}>
            {mode === "bill" && (
              <div className="print-format-switch" role="group" aria-label="Print size">
                <button
                  type="button"
                  className={format === "80mm" ? "active" : ""}
                  onClick={() => setFormat("80mm")}
                >
                  80mm
                </button>
                <button
                  type="button"
                  className={format === "a4" ? "active" : ""}
                  onClick={() => setFormat("a4")}
                >
                  A4
                </button>
              </div>
            )}
            <button type="button" className="btn btn-sm btn-primary" onClick={triggerPrint}>
              <Printer size={14} aria-hidden="true" /> Print
            </button>
            <button
              type="button"
              className="btn btn-sm btn-outline"
              onClick={() => downloadOrderHtml(order, settings, mode, kotTicket)}
            >
              <Download size={14} aria-hidden="true" /> Download
            </button>
            <button
              type="button"
              className="btn btn-sm btn-outline"
              onClick={onClose}
              aria-label="Close modal"
            >
              <X size={14} />
            </button>
          </div>
        </div>

        <BillPaper
          mode={mode}
          order={order}
          settings={settings}
          format={mode === "bill" ? format : "80mm"}
          kotTicket={kotTicket}
        />

        {mode === "bill" && (
          <div className="modal-whatsapp-bar no-print">
            <input
              type="tel"
              className="pos-input"
              value={waPhone}
              onChange={(e) => setWaPhone(e.target.value)}
              placeholder="Customer WhatsApp (10-digit)"
              aria-label="Customer WhatsApp number"
            />
            <a
              href={buildWhatsAppShareUrl(order, settings, waPhone)}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-sm btn-wa-share"
            >
              <MessageCircle size={14} aria-hidden="true" />
              WhatsApp Bill
            </a>
            <Link
              href={`/bill?id=${encodeURIComponent(order.id)}`}
              className="btn btn-sm btn-outline"
              onClick={onClose}
            >
              <ExternalLink size={14} aria-hidden="true" />
              Bill Page
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
