"use client";

import { useTheme } from "next-themes";
import { Moon, Sun } from "lucide-react";

const ICON_CLASS = "size-[17px] transition-opacity duration-200 ease-in-out";

export default function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();

  return (
    <button
      type="button"
      aria-label="밝은 화면과 어두운 화면 바꾸기"
      title="밝은 화면과 어두운 화면 바꾸기"
      onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
      className="flex h-11 cursor-pointer items-center gap-2 px-2.5"
    >
      <Sun aria-hidden className={`${ICON_CLASS} dark:opacity-[.42]`} />
      <span
        aria-hidden
        className="relative h-5 w-9 rounded-full bg-foreground/48 transition-colors duration-200 ease-in-out after:absolute after:top-0.5 after:left-0.5 after:size-4 after:rounded-full after:bg-background after:transition-transform after:duration-200 after:ease-in-out dark:bg-primary dark:after:translate-x-4"
      />
      <Moon
        aria-hidden
        className={`${ICON_CLASS} opacity-[.42] dark:opacity-100`}
      />
    </button>
  );
}
