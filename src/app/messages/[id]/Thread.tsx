"use client";

import { useEffect, useRef, useState } from "react";
import FormError from "@/components/FormError";
import { createClient } from "@/lib/supabase/client";

type Msg = { id: string; sender_id: string; body: string; created_at: string };

export default function Thread({
  conversationId,
  userId,
  initial,
}: {
  conversationId: string;
  userId: string;
  initial: Msg[];
}) {
  const [messages, setMessages] = useState<Msg[]>(initial);
  // Only messages that arrive while the chat is open animate in.
  const [opened] = useState(() => new Set(initial.map((m) => m.id)));
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const [failed, setFailed] = useState(false);
  const list = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const supabase = createClient();
    const channel = supabase
      .channel(`messages:${conversationId}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "messages",
          filter: `conversation_id=eq.${conversationId}`,
        },
        (payload) => {
          const m = payload.new as Msg;
          setMessages((prev) => (prev.some((p) => p.id === m.id) ? prev : [...prev, m]));
        },
      )
      .subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
  }, [conversationId]);

  useEffect(() => {
    // Scroll only the message list, not the whole page.
    list.current?.scrollTo({ top: list.current.scrollHeight });
  }, [messages.length]);

  async function send(e: React.FormEvent) {
    e.preventDefault();
    const body = text.trim();
    if (!body) return;
    setSending(true);
    setFailed(false);
    const supabase = createClient();
    const { data } = await supabase
      .from("messages")
      .insert({ conversation_id: conversationId, sender_id: userId, body })
      .select("id, sender_id, body, created_at")
      .single();
    if (data) {
      setMessages((prev) => (prev.some((p) => p.id === data.id) ? prev : [...prev, data]));
      setText("");
    } else {
      setFailed(true);
    }
    setSending(false);
  }

  return (
    <div className="mt-5 flex flex-col rounded-sm border border-line bg-field">
      <div ref={list} className="flex h-[55vh] flex-col gap-2 overflow-y-auto overscroll-contain p-4">
        {messages.length === 0 && (
          <p className="m-auto text-soft">Say hi and ask about pickup.</p>
        )}
        {messages.map((m) => {
          const mine = m.sender_id === userId;
          return (
            <div
              key={m.id}
              className={`max-w-[80%] rounded-lg px-3.5 py-2 whitespace-pre-wrap wrap-anywhere ${
                mine ? "origin-bottom-right self-end bg-accent text-on-accent" : "origin-bottom-left self-start bg-fill"
              } ${opened.has(m.id) ? "" : "message-in"}`}
            >
              {m.body}
            </div>
          );
        })}
      </div>
      {failed && (
        <div className="px-4 pb-3">
          <FormError>Your message didn&apos;t send. Try again.</FormError>
        </div>
      )}
      <form onSubmit={send} className="flex gap-2 border-t border-line p-3">
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          maxLength={2000}
          aria-label="Message"
          placeholder="Write a message"
          autoComplete="off"
          className="field min-w-0 flex-1"
        />
        <button
          disabled={sending || !text.trim()}
          className="btn"
        >
          Send
        </button>
      </form>
    </div>
  );
}
