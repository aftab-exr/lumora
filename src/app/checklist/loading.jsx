export default function ChecklistLoading() {
  return (
    <div className="mx-auto max-w-4xl space-y-4 p-4 sm:p-6 animate-pulse">
      <div className="h-14 rounded-xl border border-[#22252C] bg-[#111317]" />
      {[0, 1, 2, 3, 4].map((i) => (
        <div key={i} className="h-16 rounded-xl border border-[#22252C] bg-[#111317]" />
      ))}
    </div>
  );
}
