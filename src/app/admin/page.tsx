import AdminApp from "@/components/admin/AdminApp";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Admin dashboard",
  description: "Secure ZVPRODUCTS administration: products, inventory, enquiries and AI knowledge.",
  robots: { index: false, follow: false },
};

export default function AdminPage() {
  return (
    <div className="paper-grain min-h-[80vh]">
      <AdminApp />
    </div>
  );
}
