import { Suspense } from "react";
import { CustomerWebsite } from "@/components/CustomerWebsite";

export default function HomePage() {
  return (
    <Suspense fallback={<div style={{ padding: "2rem", textAlign: "center" }}>Loading Shyam Rasoi…</div>}>
      <CustomerWebsite />
    </Suspense>
  );
}
