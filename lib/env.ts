import { z } from "zod";

function isPlaceholder(value: string) {
  const normalized = value.trim().toLowerCase();
  return (
    normalized.includes("your-project-ref") ||
    normalized.includes("your_supabase_anon_key") ||
    normalized.includes("your_supabase_service_role_key") ||
    normalized.includes("your_groq_api_key")
  );
}

const requiredString = (name: string) =>
  z
    .string()
    .min(1, `${name} is required`)
    .refine((value) => !isPlaceholder(value), {
      message: `${name} is still using a placeholder value`
    });

const requiredUrl = (name: string) =>
  z
    .string()
    .url(`${name} must be a valid URL`)
    .refine((value) => !isPlaceholder(value), {
      message: `${name} is still using a placeholder value`
    });

const serverSchema = z.object({
  SUPABASE_URL: requiredUrl("SUPABASE_URL"),
  SUPABASE_ANON_KEY: requiredString("SUPABASE_ANON_KEY"),
  SUPABASE_SERVICE_ROLE_KEY: z
    .string()
    .min(1)
    .refine((value) => !isPlaceholder(value), {
      message: "SUPABASE_SERVICE_ROLE_KEY is still using a placeholder value"
    })
    .optional(),
  GROQ_API_KEY: z
    .string()
    .min(1)
    .refine((value) => !isPlaceholder(value), {
      message: "GROQ_API_KEY is still using a placeholder value"
    })
    .optional()
});

const clientSchema = z.object({
  NEXT_PUBLIC_SUPABASE_URL: requiredUrl("NEXT_PUBLIC_SUPABASE_URL"),
  NEXT_PUBLIC_SUPABASE_ANON_KEY: requiredString("NEXT_PUBLIC_SUPABASE_ANON_KEY")
});

function parse<T extends z.ZodTypeAny>(schema: T, data: unknown) {
  const res = schema.safeParse(data);
  if (!res.success) {
    const msg = res.error.issues
      .map((i) => `${i.path.join(".")}: ${i.message}`)
      .join("\n");
    throw new Error(`Invalid environment variables:\n${msg}`);
  }
  return res.data as z.infer<T>;
}

export const envServer = parse(serverSchema, {
  SUPABASE_URL: process.env.SUPABASE_URL,
  SUPABASE_ANON_KEY: process.env.SUPABASE_ANON_KEY,
  SUPABASE_SERVICE_ROLE_KEY: process.env.SUPABASE_SERVICE_ROLE_KEY,
  GROQ_API_KEY: process.env.GROQ_API_KEY
});

export const envClient = parse(clientSchema, {
  NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL,
  NEXT_PUBLIC_SUPABASE_ANON_KEY: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
});

