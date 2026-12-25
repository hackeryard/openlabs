"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  Send,
  User,
  Mail,
  MessageSquare,
  AlertCircle,
  Bug,
  CreditCard,
  Lightbulb,
  GraduationCap,
  HelpCircle,
} from "lucide-react";
import { useAuth } from "@/components/AuthProvider";

const TOPICS = [
  { id: "general", label: "General Help", icon: HelpCircle },
  { id: "billing", label: "Payment / Order", icon: CreditCard },
  { id: "bug", label: "Bug Report", icon: Bug },
  { id: "feature", label: "Lab Request", icon: Lightbulb },
  { id: "partnership", label: "Schools / LMS", icon: GraduationCap },
] as const;

export default function ContactForm() {
  const { user } = useAuth();
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "general",
    orderRef: "",
    message: "",
  });
  const [submittedId, setSubmittedId] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!user) return;
    setFormData((prev) => ({
      ...prev,
      name: prev.name || user.name || "",
      email: prev.email || user.email || "",
    }));
  }, [user]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const topicParam = params.get("topic");
    const orderParam = params.get("orderId");
    if (topicParam && TOPICS.some((t) => t.id === topicParam)) {
      setFormData((prev) => ({
        ...prev,
        subject: topicParam,
        orderRef: orderParam || prev.orderRef,
      }));
    } else if (orderParam) {
      setFormData((prev) => ({
        ...prev,
        subject: "billing",
        orderRef: orderParam,
      }));
    }
  }, []);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setError("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSending(true);
    setError("");

    const finalMessage =
      formData.subject === "billing" && formData.orderRef.trim()
        ? `[Razorpay Order/Payment Ref: ${formData.orderRef.trim()}]\n\n${formData.message}`
        : formData.message;

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: formData.name,
          email: formData.email,
          subject: formData.subject,
          message: finalMessage,
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || "Failed to send message");
      }

      setSubmittedId(data.contactId || null);
      setSubmitted(true);
    } catch {
      setError(
        "Failed to transmit message. Please try again or email us directly at support@openlabs.org.in."
      );
    } finally {
      setSending(false);
    }
  };

  if (submitted) {
    return (
      <div
        className="rounded-2xl border border-emerald-500/30 bg-emerald-500/5 p-8 sm:p-10 text-center space-y-4"
        role="status"
        aria-live="polite"
      >
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-emerald-500/30 bg-emerald-500/10 shadow-sm">
          <CheckCircle2 className="h-8 w-8 text-emerald-500" aria-hidden="true" />
        </div>
        <div className="space-y-1.5">
          <h3 className="text-xl font-black text-foreground">Message Received</h3>
          {submittedId && (
            <p className="text-[11px] font-mono font-bold text-primary">
              Reference ID: {submittedId}
            </p>
          )}
          <p className="text-xs sm:text-sm text-muted-foreground max-w-md mx-auto leading-relaxed">
            Thank you for reaching out. Our engineering &amp; support desk will review your submission and reply within 24 business hours.
          </p>
        </div>
        <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => {
              setSubmitted(false);
              setSubmittedId(null);
              setFormData((prev) => ({
                ...prev,
                orderRef: "",
                message: "",
              }));
            }}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-border bg-card hover:bg-accent text-foreground font-bold text-xs shadow-xs transition-all cursor-pointer"
          >
            <span>Send Another Message</span>
          </button>
          <Link
            href="/pricing#payment-history"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary/10 hover:bg-primary/20 border border-primary/25 text-primary font-bold text-xs transition-all"
          >
            <span>View Order Receipts</span>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {error && (
        <div
          className="flex items-center gap-2 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-xs text-red-600 dark:text-red-400"
          role="alert"
        >
          <AlertCircle size={14} className="shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Visual Topic Pills */}
      <div className="space-y-2">
        <span className="text-xs font-black uppercase tracking-wider text-muted-foreground block">
          1. Select Topic
        </span>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2">
          {TOPICS.map((t) => {
            const Icon = t.icon;
            const active = formData.subject === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setFormData((prev) => ({ ...prev, subject: t.id }))}
                className={`flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-xl text-[11px] font-bold border transition cursor-pointer ${
                  active
                    ? "bg-primary text-primary-foreground border-primary shadow-xs"
                    : "bg-muted/35 text-muted-foreground border-border hover:text-foreground hover:bg-muted/60"
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">{t.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label
            htmlFor="contact-name"
            className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-muted-foreground"
          >
            <User size={12} className="text-primary" />
            <span>Your Name</span>
          </label>
          <input
            id="contact-name"
            name="name"
            value={formData.name}
            onChange={handleChange}
            required
            autoComplete="name"
            placeholder="Ada Lovelace"
            className="w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm text-foreground shadow-xs transition-all placeholder:text-muted-foreground/60 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
          />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="contact-email"
            className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-muted-foreground"
          >
            <Mail size={12} className="text-primary" />
            <span>Email Address</span>
          </label>
          <input
            id="contact-email"
            name="email"
            type="email"
            value={formData.email}
            onChange={handleChange}
            required
            autoComplete="email"
            placeholder="ada@openlabs.org.in"
            className="w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm text-foreground shadow-xs transition-all placeholder:text-muted-foreground/60 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
          />
        </div>
      </div>

      {formData.subject === "billing" && (
        <div className="space-y-1.5 rounded-xl border border-primary/25 bg-primary/5 p-3.5">
          <label
            htmlFor="contact-order"
            className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-primary"
          >
            <CreditCard size={12} />
            <span>Razorpay Order ID (Optional)</span>
          </label>
          <input
            id="contact-order"
            name="orderRef"
            value={formData.orderRef}
            onChange={handleChange}
            placeholder="e.g. order_UFW..."
            className="w-full rounded-xl border border-border bg-background px-3.5 py-2 text-xs font-mono text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
          />
          <p className="text-[11px] text-muted-foreground">
            Tip: You can also try{" "}
            <Link href="/pricing#payment-history" className="text-primary font-bold hover:underline">
              Verify &amp; Restore
            </Link>{" "}
            under Pricing first for instant automated activation.
          </p>
        </div>
      )}

      <div className="space-y-1.5">
        <label
          htmlFor="contact-message"
          className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-muted-foreground"
        >
          <MessageSquare size={12} className="text-primary" />
          <span>Message</span>
        </label>
        <textarea
          id="contact-message"
          name="message"
          value={formData.message}
          onChange={handleChange}
          required
          rows={5}
          placeholder={
            formData.subject === "bug"
              ? "Please include the lab URL, browser/device, and exact steps to reproduce..."
              : formData.subject === "billing"
              ? "Describe your payment or refund question (include Order ID / UPI date if available)..."
              : "Describe your inquiry, school partnership, or new lab request..."
          }
          className="w-full resize-none rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm text-foreground shadow-xs transition-all placeholder:text-muted-foreground/60 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 leading-relaxed"
        />
      </div>

      <button
        type="submit"
        disabled={sending}
        className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl bg-primary px-6 py-3 font-bold text-xs sm:text-sm text-primary-foreground shadow-sm transition-all hover:bg-primary/90 hover:scale-[1.01] focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 disabled:opacity-60 cursor-pointer"
      >
        {sending ? (
          <>
            <span
              className="h-4 w-4 rounded-full border-2 border-primary-foreground/30 border-t-primary-foreground animate-spin"
              aria-hidden="true"
            />
            <span>Sending Message...</span>
          </>
        ) : (
          <>
            <span>Send Message</span>
            <Send size={15} aria-hidden="true" />
          </>
        )}
      </button>
    </form>
  );
}
