import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, Sparkles } from "lucide-react";

import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/coming-soon")({
  head: () => ({
    meta: [{ title: "Coming Soon | HF Care" }],
  }),
  component: ComingSoon,
});

function ComingSoon() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <div className="mx-auto mb-6 flex size-14 items-center justify-center rounded-full bg-primary/10 text-primary">
          <Sparkles className="size-6" />
        </div>
        <h1 className="text-3xl font-semibold tracking-tight text-foreground">Coming soon</h1>
        <p className="mt-3 text-sm text-muted-foreground">
          We&apos;re still building this page. Check back soon, or head back to explore the rest
          of HF Care.
        </p>
        <div className="mt-8">
          <Button asChild>
            <Link to="/">
              <ArrowLeft className="size-4" />
              Back to home
            </Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
