import type { Metadata } from "next";
import { AdminEditor } from "@/components/admin/admin-editor";

export const metadata: Metadata = {
  title: "Admin Studio — Relax Point",
  description: "Edit branding, text, theme colors, contact details, or reset the entire website.",
};

export default function AdminPage() {
  return (
    <div className="min-h-screen pt-20 bg-[#0E0A08]/88">
      <AdminEditor />
    </div>
  );
}
