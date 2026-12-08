"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import LineForm from "@/components/LineForm";
import { CreateLineValues } from "@/lib/validations";
import { createLine } from "../actions";

const defaultValues: Partial<CreateLineValues> = {
  status: "open",
};

export default function NewLinePage() {
  const { data: session, status } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (status === "loading") return;

    if (!session) {
      router.replace(
        `/auth/sign-in?callbackUrl=${encodeURIComponent(
          "/dashboard/lines/new",
        )}`,
      );
    }
  }, [session, status, router]);

  if (status === "loading") return null;
  if (!session) return null;

  async function onSubmit(formData: FormData) {
    await createLine(formData);
    router.push("/line-submitted");
  }

  return (
    <main className="m-auto my-10 max-w-4xl space-y-10 px-3">
      <div className="space-y-3 text-center">
        <h1 className="text-4xl font-extrabold tracking-tight lg:text-5xl">
          Launch a line
        </h1>
        <p className="text-muted-foreground">
          Offer a shipping route to customers. Choose where you leave from,
          where you arrive, when you travel and how much cargo you can carry.
        </p>
      </div>
      <div className="rounded-lg border p-4 md:p-6">
        <LineForm
          defaultValues={defaultValues}
          submitLabel="Launch line"
          onSubmit={onSubmit}
        />
      </div>
    </main>
  );
}
