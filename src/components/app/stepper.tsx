import { cn } from "@/lib/utils";
import { Check } from "lucide-react";

interface StepperProps {
  steps: string[];
  currentStep: number;
}

export default function Stepper({ steps, currentStep }: StepperProps) {
  return (
    <nav aria-label="Progress">
      <ol role="list" className="flex items-center gap-2 sm:gap-4">
        {steps.map((step, index) => (
          <li key={step} className="relative flex-1">
            {index < currentStep ? (
              // Completed step
              <div className="group flex w-full items-center">
                <span className="flex items-center px-0 py-2 text-sm font-medium">
                  <span className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-primary group-hover:bg-primary/90">
                    <Check className="h-6 w-6 text-primary-foreground" />
                  </span>
                  <span className="ml-4 hidden sm:block text-sm font-medium text-foreground">{step}</span>
                </span>
                {index < steps.length - 1 && <div className="absolute right-0 top-1/2 -z-10 h-0.5 w-[calc(100%-2.5rem+1rem)] -translate-y-1/2 bg-primary" />}
              </div>
            ) : index === currentStep ? (
              // Current step
              <div className="flex items-center px-0 py-2 text-sm font-medium" aria-current="step">
                <span className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full border-2 border-primary">
                  <span className="text-primary">{`0${index + 1}`}</span>
                </span>
                <span className="ml-4 hidden sm:block text-sm font-medium text-primary">{step}</span>
                {index < steps.length - 1 && <div className="absolute right-0 top-1/2 -z-10 h-0.5 w-[calc(100%-2.5rem+1rem)] -translate-y-1/2 bg-border" />}
              </div>
            ) : (
              // Upcoming step
              <div className="group flex w-full items-center">
                <span className="flex items-center px-0 py-2 text-sm font-medium">
                  <span className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full border-2 border-border group-hover:border-muted-foreground">
                    <span className="text-muted-foreground group-hover:text-foreground">{`0${index + 1}`}</span>
                  </span>
                  <span className="ml-4 hidden sm:block text-sm font-medium text-muted-foreground group-hover:text-foreground">{step}</span>
                </span>
                {index < steps.length - 1 && <div className="absolute right-0 top-1/2 -z-10 h-0.5 w-[calc(100%-2.5rem+1rem)] -translate-y-1/2 bg-border" />}
              </div>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
