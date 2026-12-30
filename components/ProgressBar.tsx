"use client";

import { useState, useEffect, type ReactNode } from "react";
import { AppProgressBar as ProgressBar } from "next-nprogress-bar";
import { usePathname } from "next/navigation";

export default function Providers({ children }: { children: ReactNode }) {
  const [isMounted, setIsMounted] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    setIsMounted(true);
  }, []);

  return (
    <>
      {isMounted && (
        <ProgressBar
          key={pathname}
          height="4px"
          color="#2563EB"
          options={{ showSpinner: false }}
          shallowRouting
        />
      )}
      {children}
    </>
  );
}
