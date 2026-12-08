import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";

export default function Page() {
  return (
    <main className="m-auto my-10 max-w-2xl space-y-5 px-3 text-center">
      <h1 className="text-3xl font-bold">Line updated!</h1>
      <p className="text-muted-foreground">
        Your changes have been saved. Customers will see the updated route the
        next time they browse lines.
      </p>
      <div className="flex flex-wrap items-center justify-center gap-3">
        <Link href="/lines" className={buttonVariants({ variant: "default" })}>
          Browse lines
        </Link>
        <Link
          href="/dashboard"
          className={buttonVariants({ variant: "outline" })}
        >
          Go to dashboard
        </Link>
      </div>
    </main>
  );
}
