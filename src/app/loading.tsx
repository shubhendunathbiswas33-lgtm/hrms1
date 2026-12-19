import PageLoader from "@/components/PageLoader";

// Shown by Next.js while a page is being loaded or compiled
export default function Loading() {
  return <><div className="top-progress" /><PageLoader /></>;
}
