"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Building2,
  CheckCircle2,
  Clock,
  Headphones,
  Loader2,
  Mail,
  MapPin,
  MessageSquare,
  Phone,
  Send,
  ShieldCheck,
  Sparkles,
  User,
  type LucideIcon,
} from "lucide-react";

type InquiryTopic =
  | "Product Demo"
  | "Pricing & Plans"
  | "Technical Support"
  | "Partnership";

interface ContactFormValues {
  name: string;
  company: string;
  email: string;
  phone: string;
  topic: InquiryTopic;
  message: string;
  acceptedPolicy: boolean;
}

type ContactFormErrors = Partial<Record<keyof ContactFormValues, string>>;

interface ContactDetail {
  icon: LucideIcon;
  label: string;
  value: string;
  href?: string;
  hint: string;
}

const INITIAL_VALUES: ContactFormValues = {
  name: "",
  company: "",
  email: "",
  phone: "",
  topic: "Product Demo",
  message: "",
  acceptedPolicy: false,
};

const INQUIRY_TOPICS: readonly InquiryTopic[] = [
  "Product Demo",
  "Pricing & Plans",
  "Technical Support",
  "Partnership",
];

const CONTACT_DETAILS: readonly ContactDetail[] = [
  {
    icon: Mail,
    label: "Email Us",
    value: "support@smartpharmanetwork.com",
    href: "mailto:support@smartpharmanetwork.com",
    hint: "We typically reply within 1 business day",
  },
  {
    icon: Clock,
    label: "Business Hours",
    value: "Mon – Sat · 9:00 AM – 7:00 PM IST",
    hint: "Priority support available on Growth & Enterprise",
  },
  {
    icon: MapPin,
    label: "Coverage",
    value: "Infozy SMS · Pan-India Cloud Support",
    hint: "Remote onboarding & multi-branch setup",
  },
] as const;

const QUICK_HELP = [
  {
    icon: Sparkles,
    title: "Explore Features",
    desc: "See retail billing, wholesale ledgers, and medicine intelligence in action.",
    href: "/features",
    cta: "View Features",
  },
  {
    icon: ShieldCheck,
    title: "Compare Plans",
    desc: "Start with a 14-day free trial — no credit card required.",
    href: "/pricing",
    cta: "View Pricing",
  },
  {
    icon: Headphones,
    title: "Learn About Us",
    desc: "Discover how Infozy SMS connects pharmacies and stockists.",
    href: "/about",
    cta: "About Us",
  },
] as const;

export default function ContactForm() {
  const [values, setValues] = useState<ContactFormValues>(INITIAL_VALUES);
  const [errors, setErrors] = useState<ContactFormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedInfo, setSubmittedInfo] = useState<{
    name: string;
    email: string;
    topic: InquiryTopic;
  } | null>(null);

  const updateField = <K extends keyof ContactFormValues>(
    field: K,
    value: ContactFormValues[K]
  ) => {
    setValues((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const validate = (): boolean => {
    const nextErrors: ContactFormErrors = {};
    const trimmedName = values.name.trim();
    const trimmedEmail = values.email.trim();
    const trimmedPhone = values.phone.trim();
    const trimmedMessage = values.message.trim();

    if (!trimmedName) {
      nextErrors.name = "Full name is required.";
    } else if (trimmedName.length < 2) {
      nextErrors.name = "Please enter at least 2 characters.";
    }

    if (!trimmedEmail) {
      nextErrors.email = "Email address is required.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      nextErrors.email = "Please enter a valid email address.";
    }

    if (trimmedPhone) {
      const digitsOnly = trimmedPhone.replace(/\D/g, "");
      if (digitsOnly.length < 10 || digitsOnly.length > 15) {
        nextErrors.phone = "Please enter a valid phone number (10–15 digits).";
      }
    }

    if (!trimmedMessage) {
      nextErrors.message = "Please enter a short message.";
    } else if (trimmedMessage.length < 10) {
      nextErrors.message = "Message must be at least 10 characters.";
    }

    if (!values.acceptedPolicy) {
      nextErrors.acceptedPolicy =
        "Please agree to the Privacy Policy and Terms & Conditions.";
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!validate()) return;

    setIsSubmitting(true);
    await new Promise((resolve) => setTimeout(resolve, 500));
    setIsSubmitting(false);

    setSubmittedInfo({
      name: values.name.trim(),
      email: values.email.trim(),
      topic: values.topic,
    });
    setValues(INITIAL_VALUES);
    setErrors({});
  };

  return (
    <main className="relative overflow-x-clip bg-gradient-to-br from-[#F4F9FF] via-[#FBFDFF] to-[#E8F3FF] px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
      {/* Subtle decorative glows */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 top-12 h-72 w-72 rounded-full bg-[#1565D8]/10 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 bottom-12 h-80 w-80 rounded-full bg-[#6EE7B7]/18 blur-3xl"
      />

      <div className="relative z-10 mx-auto max-w-[1160px]">
        {/* Back Link + Page Heading */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: "easeOut" }}
          className="mx-auto max-w-[680px] text-center"
        >
          <Link
            href="/home"
            className="group inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[13.5px] font-semibold text-[#526582] transition-all hover:bg-white/80 hover:text-[#1565D8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1565D8] focus-visible:ring-offset-2"
          >
            <ArrowLeft
              size={15}
              className="transition-transform duration-200 group-hover:-translate-x-0.5"
            />
            Back to Home
          </Link>

          <div className="mt-5">
            <span className="inline-flex items-center rounded-full bg-[#C4F1D4] px-4 py-1.5 text-[12.5px] font-bold text-[#0E5B33]">
              We&apos;re Here to Help
            </span>
          </div>

          <h1 className="mt-4 text-[2.1rem] font-extrabold leading-[1.12] tracking-[-0.03em] text-[#0A2453] sm:text-[2.75rem]">
            Contact Smart Pharma Network
          </h1>

          <p className="mt-3 text-[15px] font-medium leading-[1.6] text-[#455A79] sm:text-[16px]">
            Have questions about pricing, multi-branch onboarding, or a live
            product demo? Send us a message and our team will help you get
            started.
          </p>
        </motion.div>

        {/* Main 2-Column Contact Card */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.06, ease: "easeOut" }}
          className="mt-10 grid overflow-hidden rounded-3xl border border-[#DCE8F8] bg-white shadow-[0_24px_60px_-22px_rgba(10,36,83,0.18)] lg:grid-cols-[0.95fr_1.15fr]"
        >
          {/* Left Navy Info Panel */}
          <div className="relative flex flex-col justify-between overflow-hidden bg-gradient-to-br from-[#0A2453] via-[#0F3372] to-[#1565D8] p-7 text-white sm:p-10">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-white/10 blur-2xl"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-20 -left-16 h-64 w-64 rounded-full bg-[#38BDF8]/18 blur-3xl"
            />

            <div className="relative">
              <span className="inline-flex items-center rounded-full bg-white/14 px-3.5 py-1 text-xs font-semibold tracking-wide text-sky-100 ring-1 ring-white/20">
                Powered by Infozy SMS
              </span>

              <h2 className="mt-5 text-[1.65rem] font-extrabold leading-[1.2] tracking-[-0.025em] sm:text-[1.9rem]">
                Let&apos;s grow your pharma business together
              </h2>
              <p className="mt-3 text-[14.5px] leading-relaxed text-sky-100/85">
                Whether you run a single medical store or a multi-branch
                distribution network, we&apos;ll tailor a walkthrough to your
                workflow.
              </p>

              <div className="mt-8 space-y-4">
                {CONTACT_DETAILS.map((item) => {
                  const Icon = item.icon;
                  return (
                    <div
                      key={item.label}
                      className="flex items-start gap-3.5 rounded-2xl bg-white/10 p-4 backdrop-blur-sm ring-1 ring-white/12"
                    >
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/15 text-[#93C5FD]">
                        <Icon size={20} strokeWidth={2} />
                      </span>
                      <div className="min-w-0">
                        <p className="text-xs font-semibold uppercase tracking-[0.04em] text-sky-200/85">
                          {item.label}
                        </p>
                        {item.href ? (
                          <a
                            href={item.href}
                            className="mt-0.5 block break-all text-sm font-bold text-white transition-colors hover:text-[#93C5FD]"
                          >
                            {item.value}
                          </a>
                        ) : (
                          <p className="mt-0.5 text-sm font-bold text-white">
                            {item.value}
                          </p>
                        )}
                        <p className="mt-0.5 text-xs text-sky-100/75">
                          {item.hint}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="relative mt-8 flex flex-col items-start justify-between gap-4 rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-sm sm:flex-row sm:items-center">
              <div>
                <p className="text-sm font-bold text-white">
                  Already a customer?
                </p>
                <p className="mt-0.5 text-xs text-sky-100/80">
                  Access your cloud dashboard anytime.
                </p>
              </div>
              <Link
                href="/login"
                className="group inline-flex shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-full bg-white px-5 py-2.5 text-[13px] font-extrabold text-[#0A2453] shadow-[0_8px_18px_-8px_rgba(0,0,0,0.4)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#EFF6FF] hover:shadow-[0_12px_22px_-8px_rgba(0,0,0,0.45)] active:translate-y-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#0F3372]"
              >
                Login
                <ArrowRight
                  size={14}
                  className="transition-transform duration-200 group-hover:translate-x-0.5"
                />
              </Link>
            </div>
          </div>

          {/* Right Form Panel */}
          <div className="flex flex-col justify-center p-6 sm:p-10">
            {submittedInfo ? (
              <div
                role="status"
                aria-live="polite"
                className="flex flex-col items-center rounded-2xl border border-[#B7ECCB] bg-[#F1FBF5] px-6 py-10 text-center"
              >
                <span className="flex h-14 w-14 items-center justify-center rounded-full bg-[#13A65E] text-white shadow-[0_10px_24px_-8px_rgba(19,166,94,0.6)]">
                  <CheckCircle2 size={28} strokeWidth={2.5} />
                </span>
                <h2 className="mt-5 text-[1.4rem] font-extrabold text-[#0A2453]">
                  Message Received
                </h2>
                <p className="mt-2 max-w-[420px] text-[14.5px] leading-relaxed text-[#355547]">
                  Thank you, <span className="font-bold">{submittedInfo.name}</span>. Your{" "}
                  <span className="font-bold">{submittedInfo.topic}</span> inquiry for{" "}
                  <span className="font-semibold">{submittedInfo.email}</span> has been
                  validated. Connect your backend contact API to deliver submissions.
                </p>
                <div className="mt-7 flex w-full flex-col items-center justify-center gap-3 sm:w-auto sm:flex-row">
                  <button
                    type="button"
                    onClick={() => setSubmittedInfo(null)}
                    className="inline-flex h-[46px] w-full items-center justify-center rounded-full bg-gradient-to-r from-[#1565D8] to-[#1D74ED] px-6 text-sm font-bold text-white shadow-[0_10px_22px_-8px_rgba(21,101,216,0.58)] transition-all duration-200 hover:-translate-y-0.5 hover:from-[#1258BE] hover:to-[#1868D6] active:translate-y-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1565D8] focus-visible:ring-offset-2 sm:w-auto cursor-pointer"
                  >
                    Send Another Message
                  </button>
                  <Link
                    href="/home"
                    className="inline-flex h-[46px] w-full items-center justify-center rounded-full border border-[#CFE2FA] bg-white px-6 text-sm font-bold text-[#0A2453] shadow-[0_4px_12px_-6px_rgba(10,36,83,0.14)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#9EC4F6] hover:bg-[#EEF5FF] active:translate-y-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1565D8] focus-visible:ring-offset-2 sm:w-auto"
                  >
                    Back to Home
                  </Link>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-5">
                <div>
                  <h2 className="text-[1.45rem] font-extrabold tracking-[-0.02em] text-[#0A2453]">
                    Send us a message
                  </h2>
                  <p className="mt-1 text-[14px] text-[#526582]">
                    Fields marked with <span className="text-[#DC2626]">*</span>{" "}
                    are required.
                  </p>
                </div>

                {/* Inquiry Topic Pills */}
                <div>
                  <span className="block text-[13px] font-bold text-[#0A2453]">
                    What can we help you with?
                  </span>
                  <div
                    role="group"
                    aria-label="Inquiry topic"
                    className="mt-2.5 grid grid-cols-2 gap-2.5"
                  >
                    {INQUIRY_TOPICS.map((topic) => {
                      const active = values.topic === topic;
                      return (
                        <button
                          key={topic}
                          type="button"
                          aria-pressed={active}
                          onClick={() => updateField("topic", topic)}
                          className={`inline-flex min-h-[42px] items-center justify-center rounded-xl border px-3.5 py-2 text-center text-[13px] font-bold transition-all duration-200 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1565D8] focus-visible:ring-offset-2 cursor-pointer ${
                            active
                              ? "border-[#1565D8] bg-[#1565D8] text-white shadow-[0_8px_18px_-8px_rgba(21,101,216,0.65)] ring-1 ring-[#1565D8]/20"
                              : "border-[#DCE8F8] bg-[#F4F9FF] text-[#1E3354] hover:-translate-y-px hover:border-[#9EC4F6] hover:bg-[#EEF5FF] hover:text-[#1565D8] hover:shadow-[0_4px_12px_-6px_rgba(21,101,216,0.22)]"
                          }`}
                        >
                          {topic}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Name + Company */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="contact-name"
                      className="block text-[13px] font-bold text-[#0A2453]"
                    >
                      Full Name <span className="text-[#DC2626]">*</span>
                    </label>
                    <div className="relative mt-1.5">
                      <User
                        size={17}
                        className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-[#6B82A3]"
                      />
                      <input
                        id="contact-name"
                        name="name"
                        type="text"
                        autoComplete="name"
                        value={values.name}
                        onChange={(e) => updateField("name", e.target.value)}
                        placeholder="e.g. Rajesh Sharma"
                        aria-invalid={Boolean(errors.name)}
                        aria-describedby={
                          errors.name ? "contact-name-error" : undefined
                        }
                        className={`w-full rounded-xl border bg-[#F9FCFF] py-2.5 pr-3.5 pl-10 text-[14px] font-medium text-[#0A2453] outline-none transition placeholder:text-[#7A8EA9] focus:bg-white focus:ring-2 ${
                          errors.name
                            ? "border-[#DC2626] focus:border-[#DC2626] focus:ring-[#DC2626]/20"
                            : "border-[#D4E3F6] focus:border-[#1565D8] focus:ring-[#1565D8]/20"
                        }`}
                      />
                    </div>
                    {errors.name && (
                      <p
                        id="contact-name-error"
                        className="mt-1.5 flex items-center gap-1 text-xs font-semibold text-[#DC2626]"
                      >
                        <AlertCircle size={13} />
                        {errors.name}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="contact-company"
                      className="block text-[13px] font-bold text-[#0A2453]"
                    >
                      Pharmacy / Company
                    </label>
                    <div className="relative mt-1.5">
                      <Building2
                        size={17}
                        className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-[#6B82A3]"
                      />
                      <input
                        id="contact-company"
                        name="company"
                        type="text"
                        autoComplete="organization"
                        value={values.company}
                        onChange={(e) => updateField("company", e.target.value)}
                        placeholder="e.g. Sharma Medicos"
                        className="w-full rounded-xl border border-[#D4E3F6] bg-[#F9FCFF] py-2.5 pr-3.5 pl-10 text-[14px] font-medium text-[#0A2453] outline-none transition placeholder:text-[#7A8EA9] focus:border-[#1565D8] focus:bg-white focus:ring-2 focus:ring-[#1565D8]/20"
                      />
                    </div>
                  </div>
                </div>

                {/* Email + Phone */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="contact-email"
                      className="block text-[13px] font-bold text-[#0A2453]"
                    >
                      Work Email <span className="text-[#DC2626]">*</span>
                    </label>
                    <div className="relative mt-1.5">
                      <Mail
                        size={17}
                        className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-[#6B82A3]"
                      />
                      <input
                        id="contact-email"
                        name="email"
                        type="email"
                        autoComplete="email"
                        value={values.email}
                        onChange={(e) => updateField("email", e.target.value)}
                        placeholder="you@pharmacy.com"
                        aria-invalid={Boolean(errors.email)}
                        aria-describedby={
                          errors.email ? "contact-email-error" : undefined
                        }
                        className={`w-full rounded-xl border bg-[#F9FCFF] py-2.5 pr-3.5 pl-10 text-[14px] font-medium text-[#0A2453] outline-none transition placeholder:text-[#7A8EA9] focus:bg-white focus:ring-2 ${
                          errors.email
                            ? "border-[#DC2626] focus:border-[#DC2626] focus:ring-[#DC2626]/20"
                            : "border-[#D4E3F6] focus:border-[#1565D8] focus:ring-[#1565D8]/20"
                        }`}
                      />
                    </div>
                    {errors.email && (
                      <p
                        id="contact-email-error"
                        className="mt-1.5 flex items-center gap-1 text-xs font-semibold text-[#DC2626]"
                      >
                        <AlertCircle size={13} />
                        {errors.email}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="contact-phone"
                      className="block text-[13px] font-bold text-[#0A2453]"
                    >
                      Phone Number
                    </label>
                    <div className="relative mt-1.5">
                      <Phone
                        size={17}
                        className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-[#6B82A3]"
                      />
                      <input
                        id="contact-phone"
                        name="phone"
                        type="tel"
                        autoComplete="tel"
                        value={values.phone}
                        onChange={(e) => updateField("phone", e.target.value)}
                        placeholder="+91 98765 43210"
                        aria-invalid={Boolean(errors.phone)}
                        aria-describedby={
                          errors.phone ? "contact-phone-error" : undefined
                        }
                        className={`w-full rounded-xl border bg-[#F9FCFF] py-2.5 pr-3.5 pl-10 text-[14px] font-medium text-[#0A2453] outline-none transition placeholder:text-[#7A8EA9] focus:bg-white focus:ring-2 ${
                          errors.phone
                            ? "border-[#DC2626] focus:border-[#DC2626] focus:ring-[#DC2626]/20"
                            : "border-[#D4E3F6] focus:border-[#1565D8] focus:ring-[#1565D8]/20"
                        }`}
                      />
                    </div>
                    {errors.phone && (
                      <p
                        id="contact-phone-error"
                        className="mt-1.5 flex items-center gap-1 text-xs font-semibold text-[#DC2626]"
                      >
                        <AlertCircle size={13} />
                        {errors.phone}
                      </p>
                    )}
                  </div>
                </div>

                {/* Message */}
                <div>
                  <label
                    htmlFor="contact-message"
                    className="block text-[13px] font-bold text-[#0A2453]"
                  >
                    Message <span className="text-[#DC2626]">*</span>
                  </label>
                  <div className="relative mt-1.5">
                    <MessageSquare
                      size={17}
                      className="pointer-events-none absolute top-3 left-3.5 text-[#6B82A3]"
                    />
                    <textarea
                      id="contact-message"
                      name="message"
                      rows={4}
                      value={values.message}
                      onChange={(e) => updateField("message", e.target.value)}
                      placeholder="Tell us about your branches, billing needs, or questions..."
                      aria-invalid={Boolean(errors.message)}
                      aria-describedby={
                        errors.message ? "contact-message-error" : undefined
                      }
                      className={`w-full resize-y rounded-xl border bg-[#F9FCFF] py-2.5 pr-3.5 pl-10 text-[14px] font-medium text-[#0A2453] outline-none transition placeholder:text-[#7A8EA9] focus:bg-white focus:ring-2 ${
                        errors.message
                          ? "border-[#DC2626] focus:border-[#DC2626] focus:ring-[#DC2626]/20"
                          : "border-[#D4E3F6] focus:border-[#1565D8] focus:ring-[#1565D8]/20"
                      }`}
                    />
                  </div>
                  {errors.message && (
                    <p
                      id="contact-message-error"
                      className="mt-1.5 flex items-center gap-1 text-xs font-semibold text-[#DC2626]"
                    >
                      <AlertCircle size={13} />
                      {errors.message}
                    </p>
                  )}
                </div>

                {/* Consent Checkbox */}
                <div>
                  <label
                    htmlFor="contact-policy"
                    className="flex cursor-pointer items-start gap-2.5 text-[13px] font-medium leading-[1.5] text-[#304769]"
                  >
                    <input
                      id="contact-policy"
                      name="acceptedPolicy"
                      type="checkbox"
                      checked={values.acceptedPolicy}
                      onChange={(e) =>
                        updateField("acceptedPolicy", e.target.checked)
                      }
                      aria-invalid={Boolean(errors.acceptedPolicy)}
                      aria-describedby={
                        errors.acceptedPolicy
                          ? "contact-policy-error"
                          : undefined
                      }
                      className={`mt-0.5 h-4 w-4 shrink-0 cursor-pointer rounded accent-[#1565D8] focus:ring-2 ${
                        errors.acceptedPolicy
                          ? "border-[#DC2626] focus:ring-[#DC2626]/20"
                          : "border-[#B6D2F7] text-[#1565D8] focus:ring-[#1565D8]/20"
                      }`}
                    />
                    <span>
                      I agree to the{" "}
                      <Link
                        href="/privacy-policy"
                        className="font-semibold text-[#1565D8] underline-offset-2 transition-colors hover:text-[#0E56C9] hover:underline"
                      >
                        Privacy Policy
                      </Link>{" "}
                      and{" "}
                      <Link
                        href="/terms-and-conditions"
                        className="font-semibold text-[#1565D8] underline-offset-2 transition-colors hover:text-[#0E56C9] hover:underline"
                      >
                        Terms &amp; Conditions
                      </Link>{" "}
                      and consent to be contacted regarding my inquiry.{" "}
                      <span className="text-[#DC2626]">*</span>
                    </span>
                  </label>
                  {errors.acceptedPolicy && (
                    <p
                      id="contact-policy-error"
                      className="mt-1.5 flex items-center gap-1 text-xs font-semibold text-[#DC2626]"
                    >
                      <AlertCircle size={13} />
                      {errors.acceptedPolicy}
                    </p>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="group inline-flex h-[50px] w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#1565D8] to-[#1D74ED] px-6 text-[15px] font-bold text-white shadow-[0_12px_24px_-8px_rgba(21,101,216,0.58)] transition-all duration-200 hover:-translate-y-0.5 hover:from-[#1258BE] hover:to-[#1868D6] hover:shadow-[0_16px_28px_-8px_rgba(21,101,216,0.68)] active:translate-y-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1565D8] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-75 disabled:shadow-none disabled:hover:translate-y-0 cursor-pointer"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 size={18} className="animate-spin" />
                      Sending Message...
                    </>
                  ) : (
                    <>
                      <Send
                        size={16}
                        className="transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                      />
                      Send Message
                    </>
                  )}
                </button>
              </form>
            )}
          </div>
        </motion.div>

        {/* Bottom Quick Help Cards */}
        <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-3 lg:gap-5">
          {QUICK_HELP.map((item, index) => {
            const Icon = item.icon;
            return (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: "some" }}
                transition={{
                  duration: 0.4,
                  delay: index * 0.06,
                  ease: "easeOut",
                }}
                className="flex flex-col justify-between rounded-2xl border border-[#DCE8F8] bg-white p-5 shadow-[0_10px_28px_-20px_rgba(10,36,83,0.18)] transition-all duration-300 hover:-translate-y-0.5 hover:border-[#A6C9F7]"
              >
                <div>
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EEF5FF] text-[#1565D8] ring-1 ring-[#DCE8F8]">
                    <Icon size={20} strokeWidth={2.1} />
                  </span>
                  <h3 className="mt-3.5 text-[15.5px] font-extrabold text-[#0A2453]">
                    {item.title}
                  </h3>
                  <p className="mt-1.5 text-[13.5px] leading-[1.55] text-[#455A79]">
                    {item.desc}
                  </p>
                </div>
                <Link
                  href={item.href}
                  className="group mt-4 inline-flex w-fit items-center gap-1.5 rounded-lg text-[13.5px] font-bold text-[#1565D8] transition-colors hover:text-[#0E56C9] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1565D8] focus-visible:ring-offset-2"
                >
                  {item.cta}
                  <ArrowRight
                    size={14}
                    className="transition-transform duration-200 group-hover:translate-x-0.5"
                  />
                </Link>
              </motion.div>
            );
          })}
        </div>
      </div>
    </main>
  );
}
