"use client";

import { useState, type FormEvent } from "react";
import { Field, Input, Label, Select, Textarea } from "@/components/ui/form";
import { LANDING_WHATSAPP_URL } from "@/lib/site";

const general = "Give general feedback or idea";
const reasons = ["Request a new test / exam", "Report an error / correction", general];

export function FeedbackSection() {
  const [reason, setReason] = useState(reasons[0]);
  const [message, setMessage] = useState("");

  function openWhatsApp(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const name = String(data.get("name")).trim();
    const exam = String(data.get("exam")).trim();
    const text = [
      `Hi HATroom! I'm ${name}.`,
      `Request: ${reason}`,
      ...(exam ? [`Exam / Test: ${exam}`] : []),
      "",
      message.trim(),
    ].join("\n");
    window.open(`${LANDING_WHATSAPP_URL}?text=${encodeURIComponent(text)}`, "_blank", "noopener,noreferrer");
  }

  return (
    <section id="feedback" aria-labelledby="feedback-title" className="scroll-mt-20 bg-paper px-4 py-9 sm:px-6 md:py-12">
      <div className="mx-auto grid max-w-xl items-center gap-5 lg:max-w-5xl lg:grid-cols-[2fr_3fr] lg:gap-12">
        <div>
          <h2 id="feedback-title" className="text-2xl font-extrabold tracking-tight text-[#0b1a3a] sm:text-3xl">
            Feedback &amp; Suggestions
          </h2>
          <p className="mt-2 max-w-md text-[15px] leading-relaxed text-ink-soft">
            Have a test in mind or spotted an error? Message us directly on WhatsApp. We listen to every suggestion!
          </p>
        </div>
        <form onSubmit={openWhatsApp} className="min-w-0 space-y-3 rounded-2xl border border-line bg-surface p-4 shadow-card sm:p-5">
          <div className="grid gap-3 sm:grid-cols-[2fr_3fr]">
            <Field label="Your Name" htmlFor="feedback-name" className="min-w-0">
              <Input id="feedback-name" name="name" autoComplete="name" required pattern=".*\S.*" maxLength={80} />
            </Field>
            <Field label="I want to..." htmlFor="feedback-reason" className="min-w-0">
              <Select id="feedback-reason" value={reason} onChange={event => setReason(event.target.value)}>
                {reasons.map(item => <option key={item}>{item}</option>)}
              </Select>
            </Field>
          </div>
          <Field label={reason === general ? "Exam / Test Name (optional)" : "Exam / Test Name"} htmlFor="feedback-exam">
            <Input id="feedback-exam" name="exam" placeholder="e.g. HAT, USAT" required={reason !== general} pattern=".*\S.*" maxLength={120} />
          </Field>
          <div>
            <div className="mb-1.5 flex items-center justify-between gap-2">
              <Label htmlFor="feedback-message" className="mb-0">Message Details</Label>
              <span id="feedback-count" className="text-xs tabular-nums text-muted">{message.length}/500</span>
            </div>
            <Textarea id="feedback-message" className="block min-h-20" rows={3} required maxLength={500} aria-describedby="feedback-count"
              value={message} onChange={event => {
                setMessage(event.target.value);
                event.target.setCustomValidity(event.target.value.trim() ? "" : "Please enter your message.");
              }} />
          </div>
          <button type="submit" className="w-full rounded-xl bg-[#107744] px-4 py-2.5 font-bold text-white transition-colors hover:bg-[#095e34]">
            <span aria-hidden="true">📲</span> Message on WhatsApp
          </button>
        </form>
      </div>
    </section>
  );
}
