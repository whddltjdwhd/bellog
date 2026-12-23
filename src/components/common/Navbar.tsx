import Link from "next/link";
import { List } from "lucide-react";
import ThemeToggle from "@/components/ui/ThemeToggle";

export default function Navbar() {
  return (
    <header className="page-inset absolute inset-x-0 top-0 z-10 flex justify-between py-3">
      <Link href="/" className="text-xl leading-11 font-extrabold tracking-[-0.04em]">
        Bellog
      </Link>
      <div className="-mr-2.5 flex items-center gap-1">
        <Link
          href="/#posts"
          aria-label="글 목록"
          title="글 목록"
          className="grid size-11 place-items-center text-muted-foreground hover:text-foreground"
        >
          <List aria-hidden className="size-5" />
        </Link>
        <ThemeToggle />
      </div>
    </header>
  );
}
