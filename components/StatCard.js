export default function StatCard({ label, value, icon: Icon, tone = "orange" }) {
  const tones = {
    orange: "bg-orange-100 text-orange-700",
    green: "bg-green-100 text-green-700",
    blue: "bg-blue-100 text-blue-700",
    purple: "bg-purple-100 text-purple-700",
  };
  return (
    <div className="card p-5">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-stone-500">{label}</p>
          <p className="mt-2 text-3xl font-bold text-stone-900">{value}</p>
        </div>
        <div className={`grid h-12 w-12 place-items-center rounded-2xl ${tones[tone]}`}>
          <Icon size={23} />
        </div>
      </div>
    </div>
  );
}
