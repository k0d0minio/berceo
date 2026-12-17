import { notFound } from "next/navigation";

/* An unknown address inside the space: its `not-found.tsx` shows the page in the space's frame. */
export default function UnknownPage() {
  notFound();
}
