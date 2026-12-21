"use client";

import AdminCrudPage from "@/components/AdminCrudPage";

export default function AdminFoodsPage() {
  return (
    <AdminCrudPage
      title="Food items"
      endpoint="/api/foods"
      listKey="items"
      itemName="food item"
      initial={{
        name: "",
        description: "",
        price: 0,
        categoryId: "",
        imageUrl: "",
        isAvailable: true,
        isVegetarian: true,
        isFeatured: false,
        offerPercent: 0,
      }}
      fields={[
        { key: "name", label: "Name", required: true },
        { key: "description", label: "Description", type: "textarea", required: true },
        { key: "price", label: "Price", type: "number", min: 0, step: "0.01", required: true },
        { key: "categoryId", label: "Category", type: "select", required: true, optionLabel: "name" },
        { key: "imageUrl", label: "Image URL", type: "url" },
        { key: "isAvailable", label: "Available", type: "checkbox" },
        { key: "isVegetarian", label: "Vegetarian", type: "checkbox" },
        { key: "isFeatured", label: "Featured", type: "checkbox" },
        { key: "offerPercent", label: "Offer percent", type: "number", min: 0, max: 90 },
      ]}
      related={{ endpoint: "/api/categories", key: "categories" }}
      columns={[
        { label: "Name", render: (item) => <strong>{item.name}</strong> },
        { label: "Category", render: (item) => item.category?.name },
        { label: "Price", render: (item) => `₹${Number(item.price).toFixed(2)}` },
        { label: "Status", render: (item) => item.isAvailable ? "Available" : "Unavailable" },
      ]}
      transform={(form) => ({
        ...form,
        price: Number(form.price),
        offerPercent: Number(form.offerPercent),
        imageUrl: form.imageUrl || "",
      })}
    />
  );
}
