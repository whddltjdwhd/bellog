import Link from "next/link";
import NavActions from "@/components/common/NavActions";

interface FloatingNavProps {
  isVisible: boolean;
}

export default function FloatingNav({ isVisible }: FloatingNavProps) {
  return (
    <nav
      aria-label="떠 있는 메뉴"
      className={`fixed top-4 left-1/2 z-40 flex -translate-x-1/2 items-center gap-4 rounded-full border border-border bg-background/80 px-5 shadow-lg backdrop-blur-xl transition-[opacity,translate,visibility] duration-300 ease-in-out motion-reduce:transition-none ${
        isVisible ? "" : "invisible -translate-y-4 opacity-0"
      }`}
    >
      <Link
        href="/"
        className="text-[17px] leading-11 font-extrabold tracking-[-0.04em]"
      >
        Bellog
      </Link>
      <NavActions />
    </nav>
  );
}
