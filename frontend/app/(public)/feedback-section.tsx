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
    <section id="feedback" aria-labelledby="feedback-title" className="scroll-mt-20 bg-forest-50 py-16 md:py-24">
      <div className="container-page grid items-center gap-8 lg:grid-cols-[2fr_3fr] lg:gap-16">
        <div>
          <h2 id="feedback-title" className="text-3xl font-extrabold tracking-tight text-[#0b1a3a] md:text-4xl">
            Feedback &amp; Suggestions
          </h2>
          <p className="mt-4 max-w-md leading-relaxed text-ink-soft">
            Have a test in mind or spotted an error? Message us directly on WhatsApp. We listen to every suggestion!
          </p>
        </div>
        <form onSubmit={openWhatsApp} className="min-w-0 space-y-5 rounded-3xl border border-line bg-white p-5 shadow-card sm:p-8">
          <div className="grid gap-5 sm:grid-cols-2">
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
            <Label htmlFor="feedback-message">Message Details</Label>
            <Textarea id="feedback-message" rows={4} required maxLength={500} aria-describedby="feedback-count"
              value={message} onChange={event => {
                setMessage(event.target.value);
                event.target.setCustomValidity(event.target.value.trim() ? "" : "Please enter your message.");
              }} />
            <p id="feedback-count" className="text-right text-xs tabular-nums text-muted">{message.length}/500</p>
          </div>
          <button type="submit" className="w-full rounded-xl bg-[#107744] px-4 py-3 font-bold text-white transition-colors hover:bg-[#095e34]">
            <span aria-hidden="true">📲</span> Message on WhatsApp
          </button>
        </form>
      </div>
    </section>
  );
}
