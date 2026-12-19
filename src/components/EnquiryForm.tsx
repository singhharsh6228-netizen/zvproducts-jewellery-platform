"use client";

import { useEffect, useState } from "react";
import { SITE } from "@/lib/site";

type Status = "idle" | "sending" | "sent" | "error";

export default function EnquiryForm({ products }: { products: string[] }) {
  const [form, setForm] = useState({
    name: "",
    phone: "",
    email: "",
    product: "",
    message: "",
  });
  const [status, setStatus] = useState<Status>("idle");
  const [feedback, setFeedback] = useState("");
  const [reference, setReference] = useState<number | null>(null);

  useEffect(() => {
    const p = new URLSearchParams(window.location.search).get("product");
    if (p && products.includes(p)) setForm((f) => ({ ...f, product: p }));
  }, [products]);

  function update(key: keyof typeof form, value: string) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  function validate() {
    if (form.name.trim().length < 2) return "Please enter your name.";
    if (!/^[0-9+\-\s()]{8,}$/.test(form.phone.trim())) return "Please enter a valid phone number.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) return "Please enter a valid email address.";
    if (form.message.trim().length < 8) return "Please write a short message so we can help you properly.";
    return null;
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const problem = validate();
    if (problem) {
      setStatus("error");
      setFeedback(problem);
      return;
    }
    setStatus("sending");
    setFeedback("");
    try {
      const res = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || "The enquiry could not be sent.");
      setReference(data.reference);
      setStatus("sent");
      setForm({ name: "", phone: "", email: "", product: "", message: "" });
    } catch (err) {
      setStatus("error");
      setFeedback(err instanceof Error ? err.message : "Something went wrong. Please try again.");
    }
  }

  if (status === "sent") {
    return (
      <div className="border border-gold/40 bg-satin/60 p-9">
        <p className="eyebrow">Enquiry received</p>
        <h2 className="mt-4 font-display text-[30px] leading-tight text-ink">
          Thank you — your enquiry is with us.
        </h2>
        <p className="mt-4 max-w-[52ch] text-[14px] leading-[1.8]">
          Your enquiry has been recorded securely and is visible only to the business. Reference
          number <span className="tnum text-ink">#{String(reference).padStart(4, "0")}</span>. We
          normally respond on call, WhatsApp or email.
        </p>
        <div className="mt-7 flex flex-wrap gap-3">
          <a href={SITE.whatsappUrl} target="_blank" rel="noopener noreferrer" className="btn btn-solid">
            Continue on WhatsApp
          </a>
          <a href={SITE.phoneHref} className="btn btn-ghost tnum">
            Call {SITE.phoneDisplay}
          </a>
          <button onClick={() => setStatus("idle")} className="btn btn-ghost">
            Send another enquiry
          </button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="border border-[color:var(--color-rule)] bg-paper p-8 sm:p-10" noValidate>
      <div className="grid gap-8 sm:grid-cols-2">
        <div>
          <label htmlFor="enq-name" className="label">
            Customer name
          </label>
          <input
            id="enq-name"
            className="field mt-2"
            value={form.name}
            onChange={(e) => update("name", e.target.value)}
            placeholder="Your full name"
            autoComplete="name"
          />
        </div>
        <div>
          <label htmlFor="enq-phone" className="label">
            Phone number
          </label>
          <input
            id="enq-phone"
            className="field tnum mt-2"
            value={form.phone}
            onChange={(e) => update("phone", e.target.value)}
            placeholder="Your contact number"
            autoComplete="tel"
            inputMode="tel"
          />
        </div>
        <div>
          <label htmlFor="enq-email" className="label">
            Email address
          </label>
          <input
            id="enq-email"
            className="field mt-2"
            value={form.email}
            onChange={(e) => update("email", e.target.value)}
            placeholder="you@example.com"
            autoComplete="email"
            inputMode="email"
          />
        </div>
        <div>
          <label htmlFor="enq-product" className="label">
            Product of interest
          </label>
          <select
            id="enq-product"
            className="field mt-2"
            value={form.product}
            onChange={(e) => update("product", e.target.value)}
          >
            <option value="">General enquiry</option>
            {products.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="mt-8">
        <label htmlFor="enq-message" className="label">
          Enquiry message
        </label>
        <textarea
          id="enq-message"
          className="field mt-2 min-h-[130px] resize-y"
          value={form.message}
          onChange={(e) => update("message", e.target.value)}
          placeholder="Tell us what you would like to know — price, availability, specifications, matching pieces or anything else."
        />
      </div>

      {status === "error" ? (
        <p role="alert" className="mt-5 border-l-2 border-lacquer bg-lacquer/5 px-4 py-3 text-[13px] text-lacquer">
          {feedback}
        </p>
      ) : null}

      <div className="mt-8 flex flex-wrap items-center gap-4">
        <button type="submit" className="btn btn-solid" disabled={status === "sending"}>
          {status === "sending" ? "Sending…" : "Send enquiry"}
        </button>
        <p className="text-[11.5px] leading-relaxed text-taupe-light">
          Your details are stored securely and are never published publicly.
        </p>
      </div>
    </form>
  );
}
