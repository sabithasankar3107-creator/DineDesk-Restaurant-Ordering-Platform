"use client";

import AdminCrudPage from "@/components/AdminCrudPage";

export default function AdminTablesPage() {
  return (
    <AdminCrudPage
      title="Tables"
      endpoint="/api/tables"
      listKey="tables"
      itemName="table"
      initial={{ tableNumber: "", capacity: 2, location: "", isActive: true }}
      fields={[
        { key: "tableNumber", label: "Table number", required: true },
        { key: "capacity", label: "Capacity", type: "number", min: 1, max: 30, required: true },
        { key: "location", label: "Location" },
        { key: "isActive", label: "Active", type: "checkbox" },
      ]}
      columns={[
        { label: "Table", render: (item) => <strong>{item.tableNumber}</strong> },
        { label: "Capacity", render: (item) => `${item.capacity} guests` },
        { label: "Location", render: (item) => item.location || "—" },
        { label: "Status", render: (item) => item.isActive ? "Active" : "Inactive" },
      ]}
      transform={(form) => ({ ...form, capacity: Number(form.capacity) })}
    />
  );
}
