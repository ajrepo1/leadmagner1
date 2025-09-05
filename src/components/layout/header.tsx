import { Icons } from "@/components/icons";

export default function AppHeader() {
  return (
    <header className="flex items-center gap-3 mb-8">
      <Icons.logo className="h-10 w-10 text-primary" />
      <h1 className="text-3xl sm:text-4xl font-headline font-bold text-foreground">
        Lead Magnet Forge
      </h1>
    </header>
  );
}
