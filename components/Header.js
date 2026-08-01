import { FRIENDS, FRIEND_COLORS } from "@/lib/friends";

export default function Header() {
  return (
    <header className="sticky top-0 z-20 bg-ink text-paper shadow-md">
      <div className="mx-auto max-w-2xl px-4 pt-4 pb-3">
        <div className="flex items-center gap-2">
          <span className="text-lg leading-none">✈</span>
          <h1 className="font-display text-lg font-semibold tracking-tight">
            Trip Split
          </h1>
        </div>
        <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1">
          {FRIENDS.map((name, i) => (
            <span key={name} className="flex items-center gap-2">
              <span className="flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-wider text-paper/80">
                <span
                  className="h-1.5 w-1.5 rounded-full"
                  style={{ backgroundColor: FRIEND_COLORS[name].bg }}
                />
                {name}
              </span>
              {i < FRIENDS.length - 1 && (
                <span className="text-paper/30">&middot;</span>
              )}
            </span>
          ))}
        </div>
      </div>
    </header>
  );
}
