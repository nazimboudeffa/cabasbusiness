"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import LineForm from "@/components/LineForm";
import { toDateTimeLocal } from "@/lib/helpers";
import { CreateLineValues } from "@/lib/validations";
import { updateLine } from "../../actions";

export default function EditLinePage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const params = useParams();
  const slug = params?.slug as string;

  const [initialValues, setInitialValues] = useState<
    Partial<CreateLineValues> | undefined
  >();
  const [lineId, setLineId] = useState<string | undefined>();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (status === "loading") return;

    if (!session) {
      router.replace(
        `/auth/sign-in?callbackUrl=${encodeURIComponent(
          `/dashboard/lines/edit/${slug ?? ""}`,
        )}`,
      );
      return;
    }

    if (!slug) return;

    const fetchLine = async () => {
      setLoading(true);
      setError(null);

      try {
        const response = await fetch("/api/dashboard/line", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ slug }),
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error ?? "Line not found");
        }

        setLineId(data.line._id);
        setInitialValues({
          origin: data.line.origin,
          destination: data.line.destination,
          departureAt: toDateTimeLocal(data.line.departureAt),
          transportMode: data.line.transportMode,
          capacityGrams: String(data.line.capacityGrams),
          pricePerGram: String(data.line.pricePerGram),
          currency: data.line.currency,
          description: data.line.description ?? "",
          status: data.line.status,
        });
      } catch (err) {
        setError(err instanceof Error ? err.message : "Unknown error");
      } finally {
        setLoading(false);
      }
    };

    fetchLine();
  }, [session, status, slug, router]);

  if (status === "loading" || loading) {
    return <div className="p-4 text-center">Loading line...</div>;
  }

  if (!session) return null;

  if (error || !initialValues) {
    return (
      <div className="p-4 text-center text-red-600">
        {error ?? "Line not found"}
      </div>
    );
  }

  async function onSubmit(formData: FormData) {
    await updateLine(formData);
    router.push("/line-edited");
  }

  return (
    <main className="m-auto my-10 max-w-4xl space-y-10 px-3">
      <div className="space-y-3 text-center">
        <h1 className="text-4xl font-extrabold tracking-tight lg:text-5xl">
          Edit line
        </h1>
        <p className="text-muted-foreground">
          Update the route, schedule or pricing of your shipping line.
        </p>
      </div>
      <div className="rounded-lg border p-4 md:p-6">
        <LineForm
          defaultValues={initialValues}
          lineId={lineId}
          submitLabel="Save changes"
          onSubmit={onSubmit}
        />
      </div>
    </main>
  );
}
