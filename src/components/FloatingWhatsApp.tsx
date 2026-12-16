"use client";

import { usePathname } from "next/navigation";
import { MessageCircle } from "lucide-react";

export function FloatingWhatsApp() {
  const pathname = usePathname();
  if (pathname?.startsWith("/pos") || pathname?.startsWith("/bill")) {
    return null;
  }

  return (
    <a
      href="https://wa.me/918130555206"
      target="_blank"
      rel="noopener noreferrer"
      className="floating-whatsapp hide-print"
      aria-label="Chat on WhatsApp with Shyam Rasoi"
      title="Order or enquire on WhatsApp"
    >
      <MessageCircle size={22} strokeWidth={2.2} aria-hidden="true" />
      <span className="floating-whatsapp-label">WhatsApp</span>
    </a>
  );
}
