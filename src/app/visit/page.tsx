import type { Metadata } from "next";
import { VisitPageView } from "@/components/VisitPageView";

export const metadata: Metadata = {
  title: "Visit Us | Shyam Rasoi — Main Sagarpur, New Delhi",
  description:
    "Visit Shyam Rasoi at RZ-75F, Main Sagarpur, New Delhi 110046. View directions on Google Maps, opening hours, contact phone, and scan the Table QR menu."
};

export default function VisitPage() {
  return <VisitPageView />;
}
