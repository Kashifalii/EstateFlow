"use client";

import { useActionState, useEffect } from "react";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  upsertPropertyAction,
  type PropertyActionState,
} from "@/features/properties/actions";
import { AuthSubmitButton } from "@/features/auth/components/auth-form-state";

type Initial = Partial<{
  id: string;
  title: string;
  description: string | null;
  price: number;
  currency: string;
  type: string;
  bedrooms: number | null;
  bathrooms: number | null;
  area_sqft: number | null;
  address_line1: string | null;
  city: string;
  country: string;
  lat: number | null;
  lng: number | null;
  status: "draft" | "published" | "archived";
}>;

export function PropertyForm({ initial }: { initial?: Initial }) {
  const [state, formAction] = useActionState<
    PropertyActionState | null,
    FormData
  >(upsertPropertyAction, null);

  useEffect(() => {
    if (!state) return;
    if (state.ok) toast.success("Saved.");
    else toast.error(state.message);
  }, [state]);

  return (
    <form action={formAction} className="space-y-4">
      {initial?.id ? (
        <input type="hidden" name="id" value={initial.id} />
      ) : null}

      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2 md:col-span-2">
          <label className="text-sm font-medium">Title</label>
          <Input name="title" defaultValue={initial?.title ?? ""} required />
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium">Price</label>
          <Input
            name="price"
            defaultValue={initial?.price ?? ""}
            required
            inputMode="decimal"
          />
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium">Currency</label>
          <Input name="currency" defaultValue={initial?.currency ?? "USD"} />
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium">Type</label>
          <Input name="type" defaultValue={initial?.type ?? "house"} required />
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium">Bedrooms</label>
          <Input name="bedrooms" defaultValue={initial?.bedrooms ?? ""} />
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium">Bathrooms</label>
          <Input name="bathrooms" defaultValue={initial?.bathrooms ?? ""} />
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium">Area (sqft)</label>
          <Input name="area_sqft" defaultValue={initial?.area_sqft ?? ""} />
        </div>

        <div className="space-y-2 md:col-span-2">
          <label className="text-sm font-medium">Address line</label>
          <Input
            name="address_line1"
            defaultValue={initial?.address_line1 ?? ""}
          />
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium">City</label>
          <Input name="city" defaultValue={initial?.city ?? ""} required />
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium">Country</label>
          <Input
            name="country"
            defaultValue={initial?.country ?? ""}
            required
          />
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium">Latitude</label>
          <Input name="lat" defaultValue={initial?.lat ?? ""} />
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium">Longitude</label>
          <Input name="lng" defaultValue={initial?.lng ?? ""} />
        </div>

        <div className="space-y-2 md:col-span-2">
          <label className="text-sm font-medium">Status</label>
          <Input
            name="status"
            defaultValue={initial?.status ?? "draft"}
            placeholder="draft | published | archived"
          />
        </div>

        {/* ✅ IMAGE UPLOAD */}
        <div className="space-y-2 md:col-span-2">
          <label className="text-sm font-medium">Property Image</label>
          <input
            type="file"
            name="image"
            accept="image/*"
            className="block w-full text-sm"
          />
        </div>
      </div>

      <div className="space-y-2">
        <label className="text-sm font-medium">Description</label>
        <Textarea
          name="description"
          defaultValue={initial?.description ?? ""}
        />
      </div>

      <AuthSubmitButton label="Save property" />

      {/* Autofill UI fix */}
      <style jsx global>{`
        input:-webkit-autofill,
        textarea:-webkit-autofill {
          -webkit-box-shadow: 0 0 0px 1000px hsl(var(--background)) inset !important;
          -webkit-text-fill-color: hsl(var(--foreground)) !important;
          caret-color: hsl(var(--foreground)) !important;
        }
      `}</style>
    </form>
  );
}
