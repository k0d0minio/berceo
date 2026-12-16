import { common } from "@/content/common";
import { words } from "@/content/locale";

const t = words(common);

export default function Loading() {
  return (
    <div role="status" className="flex min-h-[40vh] items-center justify-center">
      <span
        aria-hidden="true"
        className="size-8 animate-spin rounded-full border-4 border-taupe/20 border-t-taupe"
      />
      <span className="sr-only">{t.chargement}</span>
    </div>
  );
}
