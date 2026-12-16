import { Suspense } from "react";
import { QrDigitalMenu } from "@/components/QrDigitalMenu";

export default function MenuPage() {
  return (
    <Suspense fallback={<div style={{ padding: "2rem", textAlign: "center" }}>Loading Shyam Rasoi Menu…</div>}>
      <QrDigitalMenu />
    </Suspense>
  );
}
