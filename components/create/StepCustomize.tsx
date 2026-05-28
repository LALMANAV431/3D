"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Plus, MapPin, Trash2 } from "lucide-react";
import { GradientButton } from "@/components/ui/GradientButton";

const schema = z.object({
  title: z.string().min(3, "Title is required").max(80),
  description: z.string().max(500).optional(),
  visibility: z.enum(["public", "private", "password"]),
  password: z.string().optional(),
  primaryColor: z.string().regex(/^#[0-9a-fA-F]{6}$/, "Hex like #6366f1"),
});

export type CustomizeValues = z.infer<typeof schema>;

interface StepCustomizeProps {
  defaults?: Partial<CustomizeValues>;
  onContinue: (values: CustomizeValues, hotspots: string[]) => void;
}

export function StepCustomize({ defaults, onContinue }: StepCustomizeProps) {
  const [hotspots, setHotspots] = useState<string[]>([]);
  const [hotspotInput, setHotspotInput] = useState("");

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<CustomizeValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      title: "",
      description: "",
      visibility: "public",
      primaryColor: "#6366f1",
      ...defaults,
    },
  });

  const visibility = watch("visibility");

  const addHotspot = () => {
    const v = hotspotInput.trim();
    if (!v) return;
    setHotspots((h) => [...h, v]);
    setHotspotInput("");
  };

  return (
    <motion.form
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      transition={{ duration: 0.25 }}
      onSubmit={handleSubmit((v) => onContinue(v, hotspots))}
      className="grid gap-8 lg:grid-cols-[1.4fr_1fr]"
    >
      <div className="space-y-6">
        <div>
          <h2 className="font-display text-2xl font-bold tracking-tight">
            Customize your tour
          </h2>
          <p className="mt-1 text-muted-foreground">
            Add a title, share settings, hotspots, and your brand colour.
          </p>
        </div>

        <Field label="Tour title" error={errors.title?.message}>
          <input
            type="text"
            placeholder="Villa Marina · 4BHK Penthouse"
            {...register("title")}
            className={inputClass}
          />
        </Field>

        <Field label="Description (optional)" error={errors.description?.message}>
          <textarea
            rows={3}
            placeholder="Sea-facing penthouse with panoramic views and a private terrace…"
            {...register("description")}
            className={inputClass + " resize-y"}
          />
        </Field>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Visibility">
            <select {...register("visibility")} className={inputClass}>
              <option value="public">Public</option>
              <option value="private">Private</option>
              <option value="password">Password protected</option>
            </select>
          </Field>
          <Field label="Brand colour" error={errors.primaryColor?.message}>
            <div className="flex items-center gap-2">
              <input
                type="color"
                {...register("primaryColor")}
                className="h-10 w-10 cursor-pointer rounded-lg border border-border bg-transparent"
                aria-label="Brand colour"
              />
              <input
                type="text"
                {...register("primaryColor")}
                className={inputClass}
              />
            </div>
          </Field>
        </div>

        {visibility === "password" && (
          <Field label="Password" error={errors.password?.message}>
            <input
              type="password"
              placeholder="Set a password viewers must enter"
              {...register("password")}
              className={inputClass}
            />
          </Field>
        )}

        <div>
          <label className="mb-1.5 block text-sm font-medium">
            Hotspots
          </label>
          <p className="text-xs text-muted-foreground">
            Add quick info pins. You can position them in the 3D viewer later.
          </p>
          <div className="mt-3 flex gap-2">
            <input
              type="text"
              value={hotspotInput}
              onChange={(e) => setHotspotInput(e.target.value)}
              placeholder="e.g. Living room with sea view"
              className={inputClass}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  addHotspot();
                }
              }}
            />
            <button
              type="button"
              onClick={addHotspot}
              className="inline-flex items-center gap-1 rounded-xl border border-border bg-card px-3 text-sm font-medium hover:bg-muted"
            >
              <Plus className="h-4 w-4" /> Add
            </button>
          </div>
          {hotspots.length > 0 && (
            <ul className="mt-3 flex flex-wrap gap-2">
              {hotspots.map((h, i) => (
                <li
                  key={`${h}-${i}`}
                  className="inline-flex items-center gap-1.5 rounded-full bg-brand-gradient-soft px-3 py-1 text-xs"
                >
                  <MapPin className="h-3 w-3 text-brand-violet" />
                  {h}
                  <button
                    type="button"
                    onClick={() =>
                      setHotspots((arr) => arr.filter((_, idx) => idx !== i))
                    }
                    aria-label={`Remove hotspot ${h}`}
                    className="ml-1 rounded-full p-0.5 text-muted-foreground hover:text-foreground"
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="flex justify-end pt-4">
          <GradientButton type="submit" loading={isSubmitting}>
            Continue to preview
          </GradientButton>
        </div>
      </div>

      <aside className="rounded-2xl border border-border bg-card p-6">
        <h3 className="font-semibold">Live preview</h3>
        <div className="mt-4 aspect-[4/3] overflow-hidden rounded-xl border border-border bg-gradient-to-br from-indigo-500/15 via-violet-500/10 to-emerald-500/10 grid place-items-center">
          <div className="text-center">
            <p className="font-display text-lg font-semibold">
              {watch("title") || "Your tour title"}
            </p>
            <p className="mt-1 text-xs text-muted-foreground line-clamp-2 max-w-[18rem]">
              {watch("description") || "Description appears here…"}
            </p>
          </div>
        </div>
        <p className="mt-4 text-xs text-muted-foreground">
          Branding and hotspots are applied in real time once you publish.
        </p>
      </aside>
    </motion.form>
  );
}

const inputClass =
  "w-full rounded-xl border border-border bg-background px-3 py-2.5 text-sm transition-colors focus:border-brand-indigo focus:outline-none focus:ring-2 focus:ring-brand-indigo/30";

function Field({
  label,
  error,
  children,
}: {
  label: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-medium">{label}</span>
      {children}
      {error && (
        <span className="mt-1 block text-xs text-red-500">{error}</span>
      )}
    </label>
  );
}
