"use client";

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import CityInput from "@/components/CityInput";
import LoadingButton from "@/components/LoadingButton";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  lineCurrencies,
  lineStatuses,
  lineStatusLabels,
  transportModes,
} from "@/lib/line-options";
import { CreateLineValues, createLineSchema } from "@/lib/validations";

interface LineFormProps {
  defaultValues?: Partial<CreateLineValues>;
  submitLabel: string;
  onSubmit: (formData: FormData) => Promise<void>;
  lineId?: string;
}

const baseDefaultValues: CreateLineValues = {
  origin: "",
  destination: "",
  departureAt: "",
  transportMode: "Flight",
  capacityGrams: "1000",
  pricePerGram: "0.05",
  currency: "EUR",
  description: "",
  status: "open",
};

export default function LineForm({
  defaultValues,
  submitLabel,
  onSubmit,
  lineId,
}: Readonly<LineFormProps>) {
  const form = useForm<CreateLineValues>({
    resolver: zodResolver(createLineSchema),
    defaultValues: {
      ...baseDefaultValues,
      ...defaultValues,
    },
  });

  const {
    handleSubmit,
    control,
    reset,
    formState: { isSubmitting },
  } = form;

  useEffect(() => {
    if (defaultValues) {
      reset({
        ...baseDefaultValues,
        ...defaultValues,
      });
    }
  }, [defaultValues, reset]);

  async function submit(values: CreateLineValues) {
    const formData = new FormData();

    if (lineId) {
      formData.append("_id", lineId);
    }

    Object.entries(values).forEach(([key, value]) => {
      formData.append(key, value === undefined ? "" : String(value));
    });

    try {
      await onSubmit(formData);
    } catch (error) {
      console.error(error);
      toast.error(
        error instanceof Error
          ? error.message
          : "Unable to save this line. Please try again.",
      );
    }
  }

  return (
    <Form {...form}>
      <form
        className="space-y-5"
        noValidate
        onSubmit={handleSubmit(submit)}
      >
        <div className="space-y-5">
          <FormField
            control={control}
            name="origin"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Departure point</FormLabel>
                <FormControl>
                  <CityInput
                    ref={field.ref}
                    name={field.name}
                    value={field.value ?? ""}
                    onChange={(value) => field.onChange(value)}
                    onBlur={field.onBlur}
                    placeholder="Start typing a city, e.g. Paris"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={control}
            name="destination"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Arrival point</FormLabel>
                <FormControl>
                  <CityInput
                    ref={field.ref}
                    name={field.name}
                    value={field.value ?? ""}
                    onChange={(value) => field.onChange(value)}
                    onBlur={field.onBlur}
                    placeholder="Start typing a city, e.g. Algiers"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <div className="space-y-5">
          <FormField
            control={control}
            name="departureAt"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Departure date &amp; time</FormLabel>
                <FormControl>
                  <Input
                    {...field}
                    type="datetime-local"
                    value={field.value ?? ""}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={control}
            name="transportMode"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Transport mode</FormLabel>
                <Select onValueChange={field.onChange} value={field.value}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Select a transport mode" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {transportModes.map((mode) => (
                      <SelectItem key={mode} value={mode}>
                        {mode}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <div className="space-y-5">
          <FormField
            control={control}
            name="capacityGrams"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Available weight (grams)</FormLabel>
                <FormControl>
                  <Input
                    {...field}
                    type="number"
                    min={1}
                    step={1}
                    value={field.value ?? ""}
                    placeholder="1000"
                  />
                </FormControl>
                <FormDescription>
                  How many grams of cargo you can carry on this line.
                </FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={control}
            name="pricePerGram"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Price per gram</FormLabel>
                <FormControl>
                  <Input
                    {...field}
                    type="number"
                    min={0}
                    step="0.001"
                    value={field.value ?? ""}
                    placeholder="0.05"
                  />
                </FormControl>
                <FormDescription>
                  Amount charged for each gram shipped.
                </FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={control}
            name="currency"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Currency</FormLabel>
                <Select onValueChange={field.onChange} value={field.value}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Select a currency" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {lineCurrencies.map((currency) => (
                      <SelectItem key={currency} value={currency}>
                        {currency}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <FormField
          control={control}
          name="description"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Description (optional)</FormLabel>
              <FormControl>
                <Textarea
                  {...field}
                  value={field.value ?? ""}
                  className="min-h-32 resize-none"
                  placeholder="Add details about this line: departure terminal, accepted products, packaging rules, handling..."
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={control}
          name="status"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Status</FormLabel>
              <Select onValueChange={field.onChange} value={field.value}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Select a status" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {lineStatuses.map((status) => (
                    <SelectItem key={status} value={status}>
                      {lineStatusLabels[status]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />

        <LoadingButton type="submit" loading={isSubmitting}>
          {submitLabel}
        </LoadingButton>
      </form>
    </Form>
  );
}
