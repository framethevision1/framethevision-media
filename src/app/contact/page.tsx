"use client";

import { useRef, useState } from "react";
import { deliverContact } from "../../lib/contact";
import Image from "next/image";
import Link from "next/link";
import { Mail, Phone, MapPin, Clock, Send, ArrowRight } from "lucide-react";

export default function ContactPage() {
  const [status, setStatus] = useState<"ready" | "sending" | "sent" | "invalid" | "failed">("ready");
  const pending = useRef(false);
  const [fallback, setFallback] = useState("");

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (pending.current) return;
    const data = Object.fromEntries(new FormData(e.currentTarget));
    const body = [data.message, "", data.name, data.phone, data.email].join("\n");
    setFallback("mailto:framethevision1@gmail.com?subject=Website%20inquiry&body=" + encodeURIComponent(body));
    pending.current = true;
    setStatus("sending");
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        signal: AbortSignal.timeout(18000),
      });
      if (response.status === 400) {
        setStatus("invalid");
        return;
      }
      const result = await response.json();
      setStatus(response.ok && result.fields && await deliverContact(result.fields) ? "sent" : "failed");
    } catch {
      setStatus("failed");
    } finally {
      pending.current = false;
    }
  }

  return (
    <>
      {/* Hero with Photo */}
      <section className="relative min-h-[40vh] flex items-end overflow-hidden">
        <Image
          src="/photos/backyard.jpg"
          alt="Contact Us"
          fill
          className="object-cover"
          priority
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/40 to-black/20" />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-40 pb-12">
          <p className="text-gold text-sm font-semibold uppercase tracking-widest mb-4">
            Contact Us
          </p>
          <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold text-white">
            Let&apos;s Work Together
          </h1>
          <p className="mt-4 text-lg text-gray-200 max-w-2xl">
            Have a question or ready to book? We&apos;d love to hear from you.
          </p>
        </div>
      </section>

      {/* Contact Info Bar */}
      <section className="bg-cream border-b border-cream-dark">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-cream-dark">
            <div className="flex items-center gap-4 py-6 sm:px-6 first:pl-0">
              <div className="w-10 h-10 rounded-lg bg-gold/10 flex items-center justify-center flex-shrink-0">
                <Phone className="w-5 h-5 text-gold" />
              </div>
              <div>
                <p className="text-xs text-gray-body uppercase tracking-wider">Call Us</p>
                <a href="tel:+17606462321" className="text-sm font-medium text-brown hover:text-gold transition-colors">
                  (760) 646-2321
                </a>
              </div>
            </div>
            <div className="flex items-center gap-4 py-6 sm:px-6">
              <div className="w-10 h-10 rounded-lg bg-gold/10 flex items-center justify-center flex-shrink-0">
                <Mail className="w-5 h-5 text-gold" />
              </div>
              <div>
                <p className="text-xs text-gray-body uppercase tracking-wider">Email</p>
                <a href="mailto:framethevision1@gmail.com" className="text-sm font-medium text-brown hover:text-gold transition-colors">
                  framethevision1@gmail.com
                </a>
              </div>
            </div>
            <div className="flex items-center gap-4 py-6 sm:px-6">
              <div className="w-10 h-10 rounded-lg bg-gold/10 flex items-center justify-center flex-shrink-0">
                <MapPin className="w-5 h-5 text-gold" />
              </div>
              <div>
                <p className="text-xs text-gray-body uppercase tracking-wider">Location</p>
                <p className="text-sm font-medium text-brown">Victorville, CA</p>
              </div>
            </div>
            <div className="flex items-center gap-4 py-6 sm:px-6">
              <div className="w-10 h-10 rounded-lg bg-gold/10 flex items-center justify-center flex-shrink-0">
                <Clock className="w-5 h-5 text-gold" />
              </div>
              <div>
                <p className="text-xs text-gray-body uppercase tracking-wider">Hours</p>
                <p className="text-sm font-medium text-brown">Mon–Sat 7AM–7PM</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Form Section */}
      <section className="py-24 bg-cream">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <p className="text-gold text-sm font-semibold uppercase tracking-widest mb-3">
              Send a Message
            </p>
            <h2 className="text-3xl md:text-4xl font-bold text-brown">
              Get in Touch
            </h2>
            <p className="mt-4 text-gray-body">
              Leave your info and we&apos;ll get back to you within 24 hours.
            </p>
          </div>

          {status === "sent" ? (
            <div role="status" className="rounded-2xl bg-green-50 border border-green-200 p-12 text-center">
              <p className="text-2xl font-bold text-green-800">
                Thanks for getting in touch!
              </p>
              <p className="mt-3 text-green-700">
                We&apos;ll get back to you within 24 hours.
              </p>
              <Link
                href="/"
                className="mt-6 inline-flex items-center text-gold font-medium hover:text-gold-dark transition-colors"
              >
                Back to Home <ArrowRight className="ml-2 w-4 h-4" />
              </Link>
            </div>
          ) : (
            <form method="post" action="/api/contact" onSubmit={handleSubmit}
              onChange={() => { if (!pending.current) setStatus("ready"); }}
              aria-busy={status === "sending"} className="space-y-6">
              <input type="text" name="website" tabIndex={-1} autoComplete="off" hidden aria-hidden="true" />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <label htmlFor="contact-name" className="block text-sm font-medium text-brown mb-2">
                    Name
                  </label>
                  <input
                    id="contact-name" name="name" maxLength={100} readOnly={status === "sending"}
                    type="text"
                    required
                    className="w-full rounded-xl border border-cream-dark px-4 py-3.5 text-brown focus:border-gold focus:ring-1 focus:ring-gold outline-none transition-colors"
                    placeholder="Your name"
                  />
                </div>
                <div>
                  <label htmlFor="contact-phone" className="block text-sm font-medium text-brown mb-2">
                    Phone
                  </label>
                  <input
                    id="contact-phone" name="phone" maxLength={35} readOnly={status === "sending"}
                    type="tel"
                    required
                    className="w-full rounded-xl border border-cream-dark px-4 py-3.5 text-brown focus:border-gold focus:ring-1 focus:ring-gold outline-none transition-colors"
                    placeholder="(760) 555-1234"
                  />
                </div>
              </div>
              <div>
                <label htmlFor="contact-email" className="block text-sm font-medium text-brown mb-2">
                  Email
                </label>
                <input
                  id="contact-email" name="email" maxLength={254} readOnly={status === "sending"}
                  type="email"
                  required
                  className="w-full rounded-xl border border-cream-dark px-4 py-3.5 text-brown focus:border-gold focus:ring-1 focus:ring-gold outline-none transition-colors"
                  placeholder="you@email.com"
                />
              </div>
              <div>
                <label htmlFor="contact-message" className="block text-sm font-medium text-brown mb-2">
                  Message
                </label>
                <textarea
                  id="contact-message" name="message" maxLength={4000} readOnly={status === "sending"}
                  rows={5}
                  required
                  className="w-full rounded-xl border border-cream-dark px-4 py-3.5 text-brown focus:border-gold focus:ring-1 focus:ring-gold outline-none transition-colors resize-none"
                  placeholder="How can we help?"
                />
              </div>
              {status === "invalid" && (
                <p role="alert" className="text-brown">Please check your name, phone number, email address and message. Include at least seven digits in your phone number.</p>
              )}
              {status === "failed" && (
                <div role="alert" className="rounded-xl border border-gold p-5 text-brown">
                  We couldn&apos;t confirm your message was sent. Your details are still here.
                  Try again or <a className="underline font-semibold" href={fallback}>open your email app</a> and send your message to framethevision1@gmail.com.
                  You can also <a className="underline" href="tel:+17606462321">call (760) 646-2321</a>.
                </div>
              )}
              <div className="text-center pt-2">
                <button
                  type="submit" disabled={status === "sending"}
                  className="inline-flex items-center justify-center rounded-full bg-gold px-10 py-4 text-base font-semibold text-white hover:bg-gold-dark transition-colors"
                >
                  {status === "sending" ? "Sending…" : "Send Message"}
                  <Send className="ml-2 w-5 h-5" />
                </button>
              </div>
            </form>
          )}
        </div>
      </section>

      {/* CTA */}
      <section className="relative py-20 overflow-hidden">
        <Image
          src="/photos/front-exterior.jpg"
          alt=""
          fill
          className="object-cover"
        />
        <div className="absolute inset-0 bg-black/60" />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-2xl md:text-3xl font-bold text-white">
            Ready to Book Instead?
          </h2>
          <p className="mt-3 text-gray-300 max-w-lg mx-auto">
            Skip the wait — book your shoot directly and pick your date.
          </p>
          <div className="mt-8">
            <a
              href="/book"
              className="inline-flex items-center justify-center rounded-full bg-gold px-8 py-4 text-base font-semibold text-white hover:bg-gold-dark transition-colors"
            >
              Book Now
              <ArrowRight className="ml-2 w-5 h-5" />
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
