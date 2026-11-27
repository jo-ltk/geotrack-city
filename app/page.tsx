import { Dashboard } from "@/components/dashboard/dashboard";
import { AppHeader } from "@/components/layout/app-header";

export default function Home() {
  return (
    <>
      <AppHeader />
      <main className="flex w-full flex-1 flex-col">
        <Dashboard />
      </main>
    </>
  );
}
