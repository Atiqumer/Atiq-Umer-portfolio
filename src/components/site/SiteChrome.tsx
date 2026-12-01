/** Fixed brand mark around the device. */
export function SiteChrome({ onHome }: { onHome: () => void }) {
  return (
    <>
      <button onClick={onHome} className="absolute left-5 top-5 z-50 font-display text-[22px] text-ink md:left-7">
        Atiq Umer
      </button>
    </>
  );
}
