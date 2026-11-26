"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import { Target as TargetIcon } from "lucide-react";
import BackupMenu from "@/components/BackupMenu";
import { ThemeToggle } from "@/components/ThemeToggle";

// Data lives in the browser's storage, so the tracker only renders on the device.
const Tracker = dynamic(() => import("@/components/Tracker"), { ssr: false });

export default function Home() {
  // Bumped after a backup restore so the tracker re-reads storage.
  const [dataVersion, setDataVersion] = useState(0);

  return (
    <main className="min-h-dvh pt-[max(0.75rem,env(safe-area-inset-top))] pb-[calc(5.5rem+env(safe-area-inset-bottom))] sm:pb-[max(1rem,env(safe-area-inset-bottom))] pl-[max(0.75rem,env(safe-area-inset-left))] pr-[max(0.75rem,env(safe-area-inset-right))] sm:px-4">
      <div className="max-w-7xl mx-auto space-y-4 sm:space-y-6">
        <header className="flex bg-backgroundSecondary/60 p-3 sm:p-4 rounded-xl items-center justify-between gap-3 border border-borderPrimary">
          <div className="flex items-center gap-3 min-w-0">
            <div className="bg-secondary/10 p-1.5 sm:p-2 rounded-xl shrink-0">
              <TargetIcon className="w-6 h-6 sm:w-8 sm:h-8 text-secondary" />
            </div>
            <div className="flex flex-col min-w-0">
              <h1 className="text-xl sm:text-3xl font-bold tracking-tight truncate">
                Progress Tracker
              </h1>
              <p className="text-textSecondary text-xs sm:text-sm leading-tight truncate">
                Stay consistent, track your daily habits.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1 shrink-0">
            <BackupMenu onImported={() => setDataVersion((v) => v + 1)} />
            <ThemeToggle />
          </div>
        </header>

        <Tracker key={dataVersion} />
      </div>
    </main>
  );
}
