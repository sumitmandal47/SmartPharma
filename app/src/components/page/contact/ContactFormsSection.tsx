"use client";

import { useState, type FormEvent } from "react";
import {
  AlertCircle,
  Building2,
  Calendar,
  CheckCircle2,
  Loader2,
  Mail,
  MessageSquare,
  Phone,
  Send,
  User,
} from "lucide-react";

type FormTab = "inquiry" | "demo";

interface FormState {
  name: string;
  company: string;
  email: string;
  phone: string;
  businessType: string;
  preferredSlot: string;
  message: string;
}

const INITIAL_FORM: FormState = {
  name: "",
  company: "",
  email: "",
  phone: "",
  businessType: "Retail Pharmacy",
  preferredSlot: "Morning (10 AM – 1 PM IST)",
  message: "",
};

export default function ContactFormsSection() {
  const [activeTab, setActiveTab] = useState<FormTab>("inquiry");
  const [form, setForm] = useState<FormState>(INITIAL_FORM);
  const [errors, setErrors] = useState<Partial<Record<keyof FormState, string>>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState<{ mode: FormTab; name: string; email: string } | null>(null);

  const update = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: undefined }));
  };

  const validate = () => {
    const next: Partial<Record<keyof FormState, string>> = {};
    if (!form.name.trim()) next.name = "Full name is required.";
    if (!form.email.trim()) {
      next.email = "Email address is required.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      next.email = "Enter a valid email address.";
    }
    if (form.phone.trim()) {
      const digits = form.phone.replace(/\D/g, "");
      if (digits.length < 10 || digits.length > 15) next.phone = "Enter 10–15 valid digits.";
    }
    if (activeTab === "inquiry" && form.message.trim().length < 10) {
      next.message = "Please enter at least 10 characters.";
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setSubmitting(true);
    await new Promise((r) => setTimeout(r, 450));
    setSubmitting(false);
    setSubmitted({ mode: activeTab, name: form.name.trim(), email: form.email.trim() });
    setForm(INITIAL_FORM);
    setErrors({});
  };

  return (
    <section className="pb-16 pt-2 sm:pb-20">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        <div className="overflow-hidden rounded-3xl border border-[#DCE8F8] bg-white shadow-[0_24px_60px_-24px_rgba(10,36,83,0.18)] lg:grid lg:grid-cols-[0.9fr_1.1fr]">
          <div className="bg-gradient-to-br from-[#0A2453] via-[#0F3372] to-[#1565D8] p-8 text-white sm:p-10">
            <p className="text-xs font-extrabold uppercase tracking-[0.08em] text-[#93C5FD]">
              Choose Request Type
            </p>
            <h2 className="mt-2.5 text-[1.75rem] font-extrabold leading-tight">
              How would you like to connect?
            </h2>
            <p className="mt-3 text-[14.5px] leading-[1.6] text-sky-100/82">
              Switch between sending a general business inquiry or scheduling a live software walkthrough tailored to your pharmacy or wholesale setup.
            </p>

            <div className="mt-7 space-y-3">
              <button
                type="button"
                onClick={() => {
                  setActiveTab("inquiry");
                  setSubmitted(null);
                }}
                className={`flex w-full items-start gap-3 rounded-2xl p-4 text-left transition cursor-pointer ${
                  activeTab === "inquiry"
                    ? "bg-white text-[#0A2453] shadow-lg"
                    : "bg-white/10 text-white hover:bg-white/16"
                }`}
              >
                <MessageSquare size={20} className="mt-0.5 shrink-0" />
                <div>
                  <p className="text-[14.5px] font-extrabold">Business Inquiry Form</p>
                  <p className={`text-[12.5px] ${activeTab === "inquiry" ? "text-[#526582]" : "text-sky-100/75"}`}>
                    Pricing quotes, partnerships, or custom requirements
                  </p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => {
                  setActiveTab("demo");
                  setSubmitted(null);
                }}
                className={`flex w-full items-start gap-3 rounded-2xl p-4 text-left transition cursor-pointer ${
                  activeTab === "demo"
                    ? "bg-white text-[#0A2453] shadow-lg"
                    : "bg-white/10 text-white hover:bg-white/16"
                }`}
              >
                <Calendar size={20} className="mt-0.5 shrink-0" />
                <div>
                  <p className="text-[14.5px] font-extrabold">Request a Software Demo</p>
                  <p className={`text-[12.5px] ${activeTab === "demo" ? "text-[#526582]" : "text-sky-100/75"}`}>
                    Live walkthrough of billing, inventory &amp; medicine search
                  </p>
                </div>
              </button>
            </div>
          </div>

          <div className="p-7 sm:p-10">
            {submitted ? (
              <div role="status" className="flex flex-col items-center justify-center rounded-2xl border border-[#B7ECCB] bg-[#F1FBF5] px-6 py-12 text-center">
                <span className="flex h-14 w-14 items-center justify-center rounded-full bg-[#13A65E] text-white">
                  <CheckCircle2 size={28} />
                </span>
                <h3 className="mt-4 text-[1.45rem] font-extrabold text-[#0A2453]">
                  {submitted.mode === "demo" ? "Demo Request Validated" : "Inquiry Received"}
                </h3>
                <p className="mt-2 max-w-[420px] text-[14px] leading-[1.6] text-[#355547]">
                  Thank you, <span className="font-bold">{submitted.name}</span>. Your details for <span className="font-semibold">{submitted.email}</span> are ready. Connect your backend endpoint to send live notifications.
                </p>
                <button
                  type="button"
                  onClick={() => setSubmitted(null)}
                  className="mt-6 rounded-full bg-[#1565D8] px-6 py-2.5 text-[14px] font-bold text-white hover:bg-[#0E56C9] cursor-pointer"
                >
                  Submit Another Request
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-4">
                <h3 className="text-[1.4rem] font-extrabold text-[#0A2453]">
                  {activeTab === "demo" ? "Schedule a Live Product Walkthrough" : "Send a Business Inquiry"}
                </h3>
                <p className="text-[13.5px] text-[#526582]">
                  Fields marked with <span className="text-[#DC2626]">*</span> are required.
                </p>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="c-name" className="block text-[13px] font-bold text-[#0A2453]">Full Name *</label>
                    <div className="relative mt-1.5">
                      <User size={16} className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-[#6B82A3]" />
                      <input
                        id="c-name"
                        value={form.name}
                        onChange={(e) => update("name", e.target.value)}
                        placeholder="Your full name"
                        className="w-full rounded-xl border border-[#D4E3F6] bg-[#F9FCFF] py-2.5 pr-3.5 pl-10 text-[14px] text-[#0A2453] outline-none focus:border-[#1565D8] focus:bg-white"
                      />
                    </div>
                    {errors.name && <p className="mt-1 flex items-center gap-1 text-xs font-semibold text-[#DC2626]"><AlertCircle size={12} />{errors.name}</p>}
                  </div>
                  <div>
                    <label htmlFor="c-company" className="block text-[13px] font-bold text-[#0A2453]">Pharmacy / Company</label>
                    <div className="relative mt-1.5">
                      <Building2 size={16} className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-[#6B82A3]" />
                      <input
                        id="c-company"
                        value={form.company}
                        onChange={(e) => update("company", e.target.value)}
                        placeholder="Store or distributor name"
                        className="w-full rounded-xl border border-[#D4E3F6] bg-[#F9FCFF] py-2.5 pr-3.5 pl-10 text-[14px] text-[#0A2453] outline-none focus:border-[#1565D8] focus:bg-white"
                      />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="c-email" className="block text-[13px] font-bold text-[#0A2453]">Work Email *</label>
                    <div className="relative mt-1.5">
                      <Mail size={16} className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-[#6B82A3]" />
                      <input
                        id="c-email"
                        type="email"
                        value={form.email}
                        onChange={(e) => update("email", e.target.value)}
                        placeholder="you@pharmacy.com"
                        className="w-full rounded-xl border border-[#D4E3F6] bg-[#F9FCFF] py-2.5 pr-3.5 pl-10 text-[14px] text-[#0A2453] outline-none focus:border-[#1565D8] focus:bg-white"
                      />
                    </div>
                    {errors.email && <p className="mt-1 flex items-center gap-1 text-xs font-semibold text-[#DC2626]"><AlertCircle size={12} />{errors.email}</p>}
                  </div>
                  <div>
                    <label htmlFor="c-phone" className="block text-[13px] font-bold text-[#0A2453]">Phone Number</label>
                    <div className="relative mt-1.5">
                      <Phone size={16} className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-[#6B82A3]" />
                      <input
                        id="c-phone"
                        type="tel"
                        value={form.phone}
                        onChange={(e) => update("phone", e.target.value)}
                        placeholder="+91 98765 43210"
                        className="w-full rounded-xl border border-[#D4E3F6] bg-[#F9FCFF] py-2.5 pr-3.5 pl-10 text-[14px] text-[#0A2453] outline-none focus:border-[#1565D8] focus:bg-white"
                      />
                    </div>
                    {errors.phone && <p className="mt-1 flex items-center gap-1 text-xs font-semibold text-[#DC2626]"><AlertCircle size={12} />{errors.phone}</p>}
                  </div>
                </div>

                {activeTab === "demo" && (
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="c-type" className="block text-[13px] font-bold text-[#0A2453]">Business Type</label>
                      <select
                        id="c-type"
                        value={form.businessType}
                        onChange={(e) => update("businessType", e.target.value)}
                        className="mt-1.5 w-full rounded-xl border border-[#D4E3F6] bg-[#F9FCFF] px-3.5 py-2.5 text-[14px] text-[#0A2453] outline-none focus:border-[#1565D8]"
                      >
                        <option>Retail Pharmacy</option>
                        <option>Wholesale Distributor</option>
                        <option>Multi-Branch Chain</option>
                        <option>Multi-Company Group</option>
                      </select>
                    </div>
                    <div>
                      <label htmlFor="c-slot" className="block text-[13px] font-bold text-[#0A2453]">Preferred Time Slot</label>
                      <select
                        id="c-slot"
                        value={form.preferredSlot}
                        onChange={(e) => update("preferredSlot", e.target.value)}
                        className="mt-1.5 w-full rounded-xl border border-[#D4E3F6] bg-[#F9FCFF] px-3.5 py-2.5 text-[14px] text-[#0A2453] outline-none focus:border-[#1565D8]"
                      >
                        <option>Morning (10 AM – 1 PM IST)</option>
                        <option>Afternoon (2 PM – 5 PM IST)</option>
                        <option>Evening (5 PM – 7 PM IST)</option>
                      </select>
                    </div>
                  </div>
                )}

                <div>
                  <label htmlFor="c-msg" className="block text-[13px] font-bold text-[#0A2453]">
                    {activeTab === "demo" ? "Workflow Focus (Optional)" : "Message *"}
                  </label>
                  <textarea
                    id="c-msg"
                    rows={4}
                    value={form.message}
                    onChange={(e) => update("message", e.target.value)}
                    placeholder={
                      activeTab === "demo"
                        ? "Tell us how many branches or workflows you'd like covered..."
                        : "Share your questions about plans, onboarding, or custom needs..."
                    }
                    className="mt-1.5 w-full resize-y rounded-xl border border-[#D4E3F6] bg-[#F9FCFF] px-3.5 py-2.5 text-[14px] text-[#0A2453] outline-none focus:border-[#1565D8] focus:bg-white"
                  />
                  {errors.message && <p className="mt-1 flex items-center gap-1 text-xs font-semibold text-[#DC2626]"><AlertCircle size={12} />{errors.message}</p>}
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex h-[48px] w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#1565D8] to-[#1D74ED] px-6 text-[14.5px] font-bold text-white shadow-[0_10px_22px_-8px_rgba(21,101,216,0.55)] transition hover:brightness-105 disabled:opacity-75 cursor-pointer"
                >
                  {submitting ? (
                    <>
                      <Loader2 size={17} className="animate-spin" /> Sending...
                    </>
                  ) : (
                    <>
                      <Send size={15} />
                      {activeTab === "demo" ? "Request Software Demo" : "Send Business Inquiry"}
                    </>
                  )}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
