"use client";

import { useRef } from "react";
import Link from "next/link";
import FloatingNav from "@/components/common/FloatingNav";
import NavActions from "@/components/common/NavActions";
import { useIsOnScreen } from "@/hooks/useIsOnScreen";

export default function Navbar() {
  const headerRef = useRef<HTMLElement>(null);
  const isHeaderOnScreen = useIsOnScreen(headerRef);

  return (
    <>
      <header
        ref={headerRef}
        className="page-inset absolute inset-x-0 top-0 z-10 flex justify-between py-3"
      >
        <Link
          href="/"
          className="text-xl leading-11 font-extrabold tracking-[-0.04em]"
        >
          Bellog
        </Link>
        <NavActions />
      </header>
      <FloatingNav isVisible={!isHeaderOnScreen} />
    </>
  );
}
