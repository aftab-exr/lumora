export default function MoodLoading() {
  return (
    <div className="mx-auto max-w-6xl space-y-4 p-4 sm:p-6 animate-pulse">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <div key={i} className="h-24 rounded-xl border border-[#22252C] bg-[#111317]" />
        ))}
      </div>
      <div className="h-80 rounded-xl border border-[#22252C] bg-[#111317]" />
    </div>
  );
}
