import type { Metadata } from "next";
import { AboutPageView } from "@/components/AboutPageView";

export const metadata: Metadata = {
  title: "About Us | Shyam Rasoi — 100% Pure Vegetarian Kitchen",
  description:
    "Discover the story behind Shyam Rasoi in Sagarpur, New Delhi — 59+ pure vegetarian North Indian dishes, dedicated pure veg tandoors, and homestyle craft."
};

export default function AboutPage() {
  return <AboutPageView />;
}
