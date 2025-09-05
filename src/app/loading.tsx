import { LoaderCircle } from "lucide-react";

export default function Loading() {
  return (
    <div className="flex justify-center items-center w-full h-full min-h-[400px]">
      <LoaderCircle className="h-16 w-16 animate-spin text-primary" />
    </div>
  );
}
