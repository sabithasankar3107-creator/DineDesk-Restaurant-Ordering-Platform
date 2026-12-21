export default function StatusBadge({ status }) {
  const styles = {
    PENDING: "bg-amber-100 text-amber-800",
    CONFIRMED: "bg-blue-100 text-blue-800",
    PREPARING: "bg-violet-100 text-violet-800",
    READY: "bg-teal-100 text-teal-800",
    OUT_FOR_DELIVERY: "bg-cyan-100 text-cyan-800",
    DELIVERED: "bg-green-100 text-green-800",
    APPROVED: "bg-green-100 text-green-800",
    REJECTED: "bg-red-100 text-red-800",
    CANCELLED: "bg-red-100 text-red-800",
    PAID: "bg-green-100 text-green-800",
  };
  return (
    <span className={`rounded-full px-3 py-1 text-xs font-bold ${styles[status] || "bg-stone-100 text-stone-700"}`}>
      {status?.replaceAll("_", " ")}
    </span>
  );
}
