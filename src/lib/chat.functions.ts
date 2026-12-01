import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import type { Json } from "@/integrations/supabase/types";
import { z } from "zod";

export type SavedMessage = {
  id: string;
  role: "user" | "assistant" | "system" | "tool";
  content: string | null;
  parts: Json;
  createdAt: string;
};

export const listThreads = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data, error } = await context.supabase
      .from("threads")
      .select("id, title, created_at, updated_at")
      .eq("user_id", context.userId)
      .order("updated_at", { ascending: false });
    if (error) throw error;
    return { threads: data ?? [] };
  });

export const createThread = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { title?: string }) => input)
  .handler(async ({ data, context }) => {
    const { data: thread, error } = await context.supabase
      .from("threads")
      .insert({
        user_id: context.userId,
        title: data.title?.trim() || "New conversation",
      })
      .select("id, title, created_at, updated_at")
      .single();
    if (error) throw error;
    return thread;
  });

export const loadThreadMessages = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { threadId: string }) => input)
  .handler(async ({ data, context }) => {
    const { data: rows, error } = await context.supabase
      .from("messages")
      .select("id, role, content, parts, ai_message_id, created_at")
      .eq("thread_id", data.threadId)
      .eq("user_id", context.userId)
      .order("created_at", { ascending: true });
    if (error) throw error;

    const messages: SavedMessage[] = (rows ?? []).map((row) => ({
      id: row.ai_message_id || row.id,
      role: row.role as SavedMessage["role"],
      content: row.content || null,
      parts: row.parts ?? null,
      createdAt: row.created_at,
    }));

    return { messages };
  });

export const saveMessages = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(
    (input: {
      threadId: string;
      messages: Array<{
        id: string;
        role: SavedMessage["role"];
        content?: string;
        parts?: unknown;
      }>;
    }) => input,
  )
  .handler(async ({ data, context }) => {
    // Ensure thread exists (auto-create for client-generated IDs)
    const { data: thread } = await context.supabase
      .from("threads")
      .select("id")
      .eq("id", data.threadId)
      .eq("user_id", context.userId)
      .maybeSingle();

    if (!thread) {
      const { error: insertErr } = await context.supabase
        .from("threads")
        .insert({ id: data.threadId, user_id: context.userId, title: "New conversation" });
      if (insertErr) throw insertErr;
    }

    const rows = data.messages.map((m) => ({
      thread_id: data.threadId,
      user_id: context.userId,
      ai_message_id: m.id,
      role: m.role,
      content: m.content?.slice(0, 10000) || null,
      parts: Array.isArray(m.parts) ? m.parts : null,
    }));

    const { error } = await context.supabase.from("messages").insert(rows);
    if (error) throw error;
    return { ok: true };
  });

export const updateThreadTitle = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { threadId: string; title: string }) => input)
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase
      .from("threads")
      .update({ title: data.title.trim().slice(0, 120) })
      .eq("id", data.threadId)
      .eq("user_id", context.userId);
    if (error) throw error;
    return { ok: true };
  });

export const deleteThread = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => z.object({ threadId: z.string().uuid() }).parse(input))
  .handler(async ({ data, context }) => {
    // Delete associated messages first (restricted to authenticated user)
    const { error: msgError } = await context.supabase
      .from("messages")
      .delete()
      .eq("thread_id", data.threadId)
      .eq("user_id", context.userId);
    if (msgError) throw msgError;

    // Delete the thread itself (restricted to authenticated user + RLS)
    const { data: deleted, error } = await context.supabase
      .from("threads")
      .delete()
      .eq("id", data.threadId)
      .eq("user_id", context.userId)
      .select("id");
    if (error) throw error;
    if (!deleted || deleted.length === 0) {
      throw new Error("Conversation not found or permission denied.");
    }
    return { ok: true, deletedId: data.threadId };
  });
