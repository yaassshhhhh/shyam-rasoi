"use client";

import { formatINR } from "@/lib/billing";
import type { KotTicket, OrderRecord, RestaurantSettings } from "@/types/restaurant";

export type PrintFormat = "80mm" | "a4";

interface BillPaperProps {
  mode: "bill" | "kot";
  order: OrderRecord;
  settings: RestaurantSettings;
  format?: PrintFormat;
  kotTicket?: KotTicket;
}

function escapeHtml(input: string): string {
  return input
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function downloadOrderHtml(
  order: OrderRecord,
  settings: RestaurantSettings,
  mode: "bill" | "kot",
  kotTicket?: KotTicket
): void {
  const halfGst = (order.totals.gstRate / 2).toFixed(2).replace(/\.?0+$/, "");
  const roundOff = order.totals.roundOff ?? 0;
  const activeKot = kotTicket || order.kots?.[order.kots.length - 1];
  const kotNo = activeKot?.kotNo || order.kotNo;
  const kotItems = activeKot?.items || order.items;
  const kotTime = activeKot?.createdAt || order.createdAt;

  const title = mode === "kot" ? `${kotNo} - ${settings.name}` : `${order.billNo} - ${settings.name}`;
  const body =
    mode === "kot"
      ? `
        <div class="center">
          <h2>${escapeHtml(settings.name)}</h2>
          <p><strong>*** KITCHEN ORDER TICKET (KOT) ***</strong></p>
        </div>
        <hr />
        <p><strong>KOT #:</strong> ${escapeHtml(kotNo)}</p>
        <p><strong>Time:</strong> ${escapeHtml(kotTime)}</p>
        <p><strong>Type:</strong> ${escapeHtml(order.orderType)}${
          order.orderType === "Dine-In" ? ` | Table ${escapeHtml(order.tableNo)}` : ""
        }</p>
        <p><strong>Guest:</strong> ${escapeHtml(order.customerName)}</p>
        <hr />
        <table>
          <thead><tr><th align="left">ITEM</th><th align="left">PORTION</th><th align="right">QTY</th></tr></thead>
          <tbody>
            ${kotItems
              .map(
                (it) => `<tr>
                  <td>${escapeHtml(it.name)}${
                    it.specialInstruction
                      ? `<div class="note">Note: ${escapeHtml(it.specialInstruction)}</div>`
                      : ""
                  }</td>
                  <td>${escapeHtml(it.portion || "Regular")}</td>
                  <td align="right"><strong>${it.qty}</strong></td>
                </tr>`
              )
              .join("")}
          </tbody>
        </table>
        ${
          activeKot?.notes || order.notes
            ? `<hr /><p><strong>KITCHEN NOTE:</strong> ${escapeHtml(activeKot?.notes || order.notes)}</p>`
            : ""
        }
        <hr />
        <p class="center">PURE VEG KITCHEN • NO PRICES ON KOT</p>
      `
      : `
        <div class="center">
          <h2>${escapeHtml(settings.name)}</h2>
          <p>100% Pure Vegetarian Restaurant</p>
          <p>${escapeHtml(settings.address)}</p>
          <p>Ph: ${escapeHtml(settings.phone)}</p>
          <p>FSSAI Lic: ${escapeHtml(settings.fssai)} | GSTIN: ${escapeHtml(
            settings.gstin || "Applied For"
          )}</p>
        </div>
        <hr />
        <p><strong>TAX INVOICE:</strong> ${escapeHtml(order.billNo)}</p>
        <p><strong>Date &amp; Time:</strong> ${escapeHtml(order.createdAt)}</p>
        <p><strong>Order Type:</strong> ${escapeHtml(order.orderType)}${
          order.orderType === "Dine-In" ? ` | Table ${escapeHtml(order.tableNo)}` : ""
        }</p>
        <p><strong>Customer:</strong> ${escapeHtml(order.customerName)}${
          order.customerPhone ? ` (${escapeHtml(order.customerPhone)})` : ""
        }</p>
        ${
          order.deliveryAddress
            ? `<p><strong>Address:</strong> ${escapeHtml(order.deliveryAddress)}</p>`
            : ""
        }
        ${
          order.paymentMethod
            ? `<p><strong>Payment Mode:</strong> ${escapeHtml(order.paymentMethod)}</p>`
            : ""
        }
        <hr />
        <table>
          <thead>
            <tr>
              <th align="left">Item</th>
              <th align="left">Portion</th>
              <th align="right">Qty</th>
              <th align="right">Rate</th>
              <th align="right">Amount</th>
            </tr>
          </thead>
          <tbody>
            ${order.items
              .map(
                (it) => `<tr>
                  <td>${escapeHtml(it.name)}</td>
                  <td>${escapeHtml(it.portion || "Regular")}</td>
                  <td align="right">${it.qty}</td>
                  <td align="right">${it.price.toFixed(2)}</td>
                  <td align="right">${(it.price * it.qty).toFixed(2)}</td>
                </tr>`
              )
              .join("")}
          </tbody>
        </table>
        <hr />
        <table>
          <tbody>
            <tr><td>Subtotal</td><td align="right">${escapeHtml(formatINR(order.totals.subtotal))}</td></tr>
            ${
              order.totals.discount > 0
                ? `<tr><td>Discount ${
                    order.totals.couponCode ? `(${escapeHtml(order.totals.couponCode)})` : ""
                  }</td><td align="right">- ${escapeHtml(formatINR(order.totals.discount))}</td></tr>`
                : ""
            }
            <tr><td>CGST (${halfGst}%)</td><td align="right">${escapeHtml(formatINR(order.totals.cgst))}</td></tr>
            <tr><td>SGST (${halfGst}%)</td><td align="right">${escapeHtml(formatINR(order.totals.sgst))}</td></tr>
            ${
              roundOff !== 0
                ? `<tr><td>Round-off</td><td align="right">${roundOff > 0 ? "+" : "-"}${escapeHtml(
                    formatINR(Math.abs(roundOff))
                  )}</td></tr>`
                : ""
            }
            <tr><td><strong>GRAND TOTAL</strong></td><td align="right"><strong>${escapeHtml(
              formatINR(order.totals.grandTotal)
            )}</strong></td></tr>
          </tbody>
        </table>
        <hr />
        <p class="center"><strong>Thank you, visit again!</strong><br />${escapeHtml(settings.domain)}</p>
      `;

  const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>${escapeHtml(title)}</title>
  <style>
    body { font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; color: #000; background: #fff; margin: 24px auto; max-width: 420px; font-size: 13px; line-height: 1.45; }
    h2 { margin: 0 0 4px; font-size: 18px; }
    p { margin: 2px 0; }
    hr { border: none; border-top: 1px dashed #000; margin: 8px 0; }
    table { width: 100%; border-collapse: collapse; }
    th, td { padding: 3px 2px; font-size: 12px; vertical-align: top; }
    .center { text-align: center; }
    .note { font-size: 11px; font-style: italic; }
  </style>
</head>
<body>${body}</body>
</html>`;

  const blob = new Blob([html], { type: "text/html;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${mode === "kot" ? kotNo : order.billNo}.html`;
  a.click();
  URL.revokeObjectURL(url);
}

export function BillPaper({
  mode,
  order,
  settings,
  format = "80mm",
  kotTicket
}: BillPaperProps) {
  const halfGst = (order.totals.gstRate / 2).toFixed(2).replace(/\.?0+$/, "");
  const roundOff = order.totals.roundOff ?? 0;

  if (mode === "kot") {
    const activeKot = kotTicket || order.kots?.[order.kots.length - 1];
    const kotNo = activeKot?.kotNo || order.kotNo;
    const kotItems = activeKot?.items || order.items;
    const kotTime = activeKot?.createdAt || order.createdAt;
    const kotNote = activeKot?.notes || order.notes;

    return (
      <div className="receipt-paper receipt-80mm">
        <div className="receipt-center">
          <strong style={{ fontSize: "15px" }}>{settings.name}</strong>
          <br />
          <strong>*** KITCHEN ORDER TICKET (KOT) ***</strong>
        </div>
        <hr className="receipt-hr" />
        <div>
          <strong>KOT #:</strong> {kotNo}
        </div>
        <div>
          <strong>Time:</strong> {kotTime}
        </div>
        <div>
          <strong>Type:</strong> {order.orderType}{" "}
          {order.orderType === "Dine-In" ? `| Table ${order.tableNo}` : ""}
        </div>
        {order.waiterName && (
          <div>
            <strong>Source / Waiter:</strong> {order.waiterName}
          </div>
        )}
        <div>
          <strong>Guest:</strong> {order.customerName}
        </div>
        <hr className="receipt-hr" />
        <table className="receipt-table">
          <thead>
            <tr>
              <th style={{ textAlign: "left" }}>ITEM</th>
              <th style={{ textAlign: "left" }}>PORTION</th>
              <th className="receipt-right">QTY</th>
            </tr>
          </thead>
          <tbody>
            {kotItems.map((it, idx) => (
              <tr key={`${it.id}-${it.portion}-${idx}`}>
                <td>
                  <div>{it.name}</div>
                  {it.specialInstruction && (
                    <div className="receipt-kot-note">
                      ★ {it.specialInstruction}
                    </div>
                  )}
                </td>
                <td>{it.portion || "Regular"}</td>
                <td className="receipt-right">
                  <strong>{it.qty}</strong>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {kotNote && (
          <>
            <hr className="receipt-hr" />
            <div>
              <strong>KITCHEN NOTE:</strong> {kotNote}
            </div>
          </>
        )}
        <hr className="receipt-hr" />
        <div className="receipt-center">PURE VEG KITCHEN • NO PRICES ON KOT</div>
      </div>
    );
  }

  const allKotNumbers =
    order.kots && order.kots.length > 0
      ? order.kots.map((k) => k.kotNo).join(", ")
      : order.kotNo;

  return (
    <div className={`receipt-paper ${format === "a4" ? "receipt-a4" : "receipt-80mm"}`}>
      <div className="receipt-center">
        <strong style={{ fontSize: format === "a4" ? "20px" : "16px" }}>
          {settings.name}
        </strong>
        <br />
        <span>100% Pure Vegetarian Restaurant</span>
        <br />
        <span>{settings.address}</span>
        <br />
        <span>Ph: {settings.phone}</span>
        <br />
        <span>
          FSSAI Lic: {settings.fssai} | GSTIN: {settings.gstin || "GSTIN Placeholder"}
        </span>
      </div>

      <hr className="receipt-hr" />

      <div className="receipt-meta-grid">
        <div>
          <strong>TAX INVOICE:</strong> {order.billNo}
        </div>
        <div>
          <strong>KOT Ref:</strong> {allKotNumbers}
        </div>
        <div>
          <strong>Date &amp; Time:</strong> {order.createdAt}
        </div>
        <div>
          <strong>Order Type:</strong> {order.orderType}
          {order.orderType === "Dine-In" ? ` | Table ${order.tableNo}` : ""}
        </div>
        <div>
          <strong>Customer:</strong> {order.customerName}
          {order.customerPhone ? ` (${order.customerPhone})` : ""}
        </div>
        {order.deliveryAddress && (
          <div>
            <strong>Address:</strong> {order.deliveryAddress}
          </div>
        )}
        {order.paymentMethod && (
          <div>
            <strong>Payment:</strong> {order.paymentMethod}
          </div>
        )}
      </div>

      <hr className="receipt-hr" />

      <table className="receipt-table">
        <thead>
          <tr>
            <th style={{ textAlign: "left" }}>Item</th>
            <th style={{ textAlign: "left" }}>Portion</th>
            <th className="receipt-right">Qty</th>
            <th className="receipt-right">Rate</th>
            <th className="receipt-right">Amount</th>
          </tr>
        </thead>
        <tbody>
          {order.items.map((it, idx) => (
            <tr key={`${it.id}-${it.portion}-${idx}`}>
              <td>
                <div>{it.name}</div>
                {it.specialInstruction && (
                  <div className="receipt-item-subnote">{it.specialInstruction}</div>
                )}
              </td>
              <td>{it.portion || "Regular"}</td>
              <td className="receipt-right">{it.qty}</td>
              <td className="receipt-right">{it.price}</td>
              <td className="receipt-right">{(it.price * it.qty).toFixed(2)}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <hr className="receipt-hr" />

      <table className="receipt-table">
        <tbody>
          <tr>
            <td>Subtotal</td>
            <td className="receipt-right">{formatINR(order.totals.subtotal)}</td>
          </tr>
          {order.totals.discount > 0 && (
            <tr>
              <td>
                Discount{" "}
                {order.totals.couponCode ? `(${order.totals.couponCode})` : ""}
              </td>
              <td className="receipt-right">- {formatINR(order.totals.discount)}</td>
            </tr>
          )}
          <tr>
            <td>CGST @ {halfGst}%</td>
            <td className="receipt-right">{formatINR(order.totals.cgst)}</td>
          </tr>
          <tr>
            <td>SGST @ {halfGst}%</td>
            <td className="receipt-right">{formatINR(order.totals.sgst)}</td>
          </tr>
          {roundOff !== 0 && (
            <tr>
              <td>Round-off</td>
              <td className="receipt-right">
                {roundOff > 0 ? "+" : "-"}
                {formatINR(Math.abs(roundOff))}
              </td>
            </tr>
          )}
          <tr className="receipt-grand-row">
            <td>
              <strong>GRAND TOTAL</strong>
            </td>
            <td className="receipt-right">
              <strong>{formatINR(order.totals.grandTotal)}</strong>
            </td>
          </tr>
        </tbody>
      </table>

      <hr className="receipt-hr" />

      <div className="receipt-center">
        <strong>Thank you, visit again!</strong>
        <br />
        <span>{settings.domain}</span>
      </div>
    </div>
  );
}
