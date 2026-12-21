export default function AboutPage() {
  return (
    <main className="page-shell">
      <div className="max-w-3xl">
        <p className="mb-3 text-sm font-bold uppercase tracking-widest text-orange-600">Our story</p>
        <h1 className="section-title">Good food brings people together.</h1>
        <p className="mt-6 text-lg leading-8 text-stone-600">DineDesk celebrates the flavours of India with a modern, welcoming dining experience. Our kitchen combines family recipes, seasonal produce and thoughtful hospitality.</p>
      </div>
      <div className="mt-12 grid gap-6 md:grid-cols-2">
        <img className="h-80 w-full rounded-3xl object-cover" src="https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1200&q=85" alt="DineDesk restaurant interior" />
        <div className="card p-8">
          <h2 className="text-2xl font-bold">Made with purpose</h2>
          <p className="mt-4 leading-7 text-stone-600">We source carefully, cook fresh and make dining effortless—from browsing the menu to reserving a table and tracking your order.</p>
          <p className="mt-4 leading-7 text-stone-600">DineDesk combines a premium restaurant experience with practical digital tools for guests and the team.</p>
        </div>
      </div>
    </main>
  );
}
