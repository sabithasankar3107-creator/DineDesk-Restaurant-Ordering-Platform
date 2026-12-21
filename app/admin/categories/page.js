"use client";

import AdminCrudPage from "@/components/AdminCrudPage";

export default function AdminCategoriesPage() {
  return (
    <AdminCrudPage
      title="Categories"
      endpoint="/api/categories"
      listKey="categories"
      itemName="category"
      initial={{ name: "", description: "", isActive: true }}
      fields={[
        { key: "name", label: "Name", required: true },
        { key: "description", label: "Description", type: "textarea" },
        { key: "isActive", label: "Active", type: "checkbox" },
      ]}
      columns={[
        { label: "Name", render: (item) => <strong>{item.name}</strong> },
        { label: "Description", render: (item) => item.description || "—" },
        { label: "Items", render: (item) => item._count?.foodItems ?? 0 },
        { label: "Status", render: (item) => item.isActive ? "Active" : "Inactive" },
      ]}
    />
  );
}
