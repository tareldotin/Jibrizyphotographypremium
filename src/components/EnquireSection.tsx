import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  CheckCircle2,
  Mail,
  MapPin,
  MessageSquare,
  Phone,
} from 'lucide-react';
import type { EnquiryItem } from '../data/photos';
import { useStudio } from '../context/useStudio';
import { HybridText } from './HybridText';

interface EnquireSectionProps {
  onOpenBooking: () => void;
}

const INQUIRY_TYPES: EnquiryItem['inquiryType'][] = [
  'General Question',
  'Rates & Packages',
  'Event Coverage',
  'Brand Collaboration',
];

export const EnquireSection: React.FC<EnquireSectionProps> = ({ onOpenBooking }) => {
  const { settings, submitEnquiry } = useStudio();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [inquiryType, setInquiryType] =
    useState<EnquiryItem['inquiryType']>('Rates & Packages');
  const [message, setMessage] = useState('');
  const [sentTicket, setSentTicket] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) return;
    const saved = await submitEnquiry({
      name: name.trim(),
      email: email.trim(),
      phone: phone.trim(),
      inquiryType,
      message: message.trim(),
    });
    setSentTicket(saved.id);
    setName('');
    setEmail('');
    setPhone('');
    setMessage('');
  };

  return (
    <section
      id="enquire"
      className="relative py-24 sm:py-32 px-4 sm:px-8 bg-[#06070a] border-t border-white/8 overflow-hidden"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 top-1/2 -translate-y-1/2 w-[460px] h-[460px] rounded-full blur-[150px] opacity-15"
        style={{ background: 'radial-gradient(circle, #8CFF1A 0%, transparent 70%)' }}
      />

      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
        {/* Left Studio Info */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.65 }}
          className="lg:col-span-5 space-y-6"
        >
          <div>
            <div className="inline-flex items-center gap-2 font-mono-tech text-[11px] tracking-[0.22em] text-[#8CFF1A] uppercase mb-3">
              <MessageSquare className="w-3.5 h-3.5" />
              <span>Direct Studio Desk // Enquire</span>
            </div>
            <h2 className="font-display text-3xl sm:text-5xl font-medium tracking-tight text-white leading-[1.08]">
              <HybridText text="Start an *Enquiry*" />
            </h2>
            <p className="mt-4 text-sm sm:text-base text-[#8B909A] leading-relaxed">
              Have questions about custom rates, wedding availability, travel shoots, or studio rentals? Send us a direct message or lock in your shoot date.
            </p>
          </div>

          <div className="space-y-3 pt-2">
            <div className="p-4 rounded-2xl bg-[#0b0d11] border border-white/10 flex items-center gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-[#8CFF1A]/10 border border-[#8CFF1A]/35 flex items-center justify-center text-[#8CFF1A]">
                <Mail className="w-4 h-4" />
              </div>
              <div>
                <div className="font-mono-tech text-[10px] tracking-widest text-white/45">
                  STUDIO EMAIL
                </div>
                <div className="text-sm text-white font-medium">{settings.email}</div>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-[#0b0d11] border border-white/10 flex items-center gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-[#8CFF1A]/10 border border-[#8CFF1A]/35 flex items-center justify-center text-[#8CFF1A]">
                <Phone className="w-4 h-4" />
              </div>
              <div>
                <div className="font-mono-tech text-[10px] tracking-widest text-white/45">
                  DIRECT / WHATSAPP
                </div>
                <div className="text-sm text-white font-medium">{settings.phone}</div>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-[#0b0d11] border border-white/10 flex items-center gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-[#8CFF1A]/10 border border-[#8CFF1A]/35 flex items-center justify-center text-[#8CFF1A]">
                <MapPin className="w-4 h-4" />
              </div>
              <div>
                <div className="font-mono-tech text-[10px] tracking-widest text-white/45">
                  BASE &amp; TRAVEL
                </div>
                <div className="text-sm text-white font-medium">{settings.locations}</div>
              </div>
            </div>
          </div>

          <div className="pt-2">
            <button
              type="button"
              onClick={onOpenBooking}
              className="text-xs font-mono-tech tracking-wider text-[#8CFF1A] hover:underline inline-flex items-center gap-1.5 cursor-pointer"
            >
              <span>Ready with a specific shoot date? Open Book Shoot</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </motion.div>

        {/* Right Interactive Enquiry Form */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.65 }}
          className="lg:col-span-7"
        >
          <div className="p-6 sm:p-9 rounded-3xl bg-[#0b0d11] border border-white/12 shadow-[0_24px_80px_rgba(0,0,0,0.65)]">
            {!sentTicket ? (
              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block font-mono-tech text-[10px] tracking-[0.18em] text-white/55 uppercase mb-1.5">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Your name"
                      className="w-full px-4 py-3 rounded-xl bg-white/[0.04] border border-white/12 text-sm text-white placeholder:text-white/30 focus:outline-none focus:border-[#8CFF1A]/70 transition-colors"
                    />
                  </div>
                  <div>
                    <label className="block font-mono-tech text-[10px] tracking-[0.18em] text-white/55 uppercase mb-1.5">
                      Email Address *
                    </label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@domain.com"
                      className="w-full px-4 py-3 rounded-xl bg-white/[0.04] border border-white/12 text-sm text-white placeholder:text-white/30 focus:outline-none focus:border-[#8CFF1A]/70 transition-colors"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block font-mono-tech text-[10px] tracking-[0.18em] text-white/55 uppercase mb-1.5">
                      Phone / WhatsApp
                    </label>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+1 555 000 0000"
                      className="w-full px-4 py-3 rounded-xl bg-white/[0.04] border border-white/12 text-sm text-white placeholder:text-white/30 focus:outline-none focus:border-[#8CFF1A]/70 transition-colors"
                    />
                  </div>
                  <div>
                    <label className="block font-mono-tech text-[10px] tracking-[0.18em] text-white/55 uppercase mb-1.5">
                      Inquiry Type
                    </label>
                    <select
                      value={inquiryType}
                      onChange={(e) =>
                        setInquiryType(e.target.value as EnquiryItem['inquiryType'])
                      }
                      className="w-full px-4 py-3 rounded-xl bg-[#111419] border border-white/12 text-sm text-white focus:outline-none focus:border-[#8CFF1A]/70 transition-colors"
                    >
                      {INQUIRY_TYPES.map((t) => (
                        <option key={t} value={t}>
                          {t}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block font-mono-tech text-[10px] tracking-[0.18em] text-white/55 uppercase mb-1.5">
                    Message / Shoot Details *
                  </label>
                  <textarea
                    rows={4}
                    required
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Tell us about the vibe, project scope, dates, or rate questions..."
                    className="w-full px-4 py-3 rounded-xl bg-white/[0.04] border border-white/12 text-sm text-white placeholder:text-white/30 focus:outline-none focus:border-[#8CFF1A]/70 transition-colors resize-none"
                  />
                </div>

                <button
                  type="submit"
                  data-cursor="ENQUIRE"
                  className="w-full py-3.5 rounded-full bg-[#8CFF1A] hover:bg-[#a6ff4d] text-black text-sm font-medium flex items-center justify-center gap-2 shadow-[0_0_28px_rgba(140,255,26,0.3)] transition-all cursor-pointer"
                >
                  <span>Send Enquiry to {settings.brandName}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>
            ) : (
              <div className="py-10 text-center space-y-4">
                <div className="w-14 h-14 mx-auto rounded-full bg-[#8CFF1A]/15 border border-[#8CFF1A]/50 flex items-center justify-center text-[#8CFF1A]">
                  <CheckCircle2 className="w-7 h-7" />
                </div>
                <div className="font-mono-tech text-[11px] tracking-[0.2em] text-[#8CFF1A]">
                  ENQUIRY RECEIVED // {sentTicket.toUpperCase()}
                </div>
                <h3 className="font-display text-2xl font-medium text-white">
                  Message Logged in Studio Inbox
                </h3>
                <p className="text-sm text-[#8B909A] max-w-md mx-auto">
                  Thank you for reaching out to {settings.brandName}. Your enquiry is saved directly in our Studio Admin Inbox and we will reply shortly.
                </p>
                <button
                  type="button"
                  onClick={() => setSentTicket(null)}
                  className="laser-pill-btn px-6 py-2.5 rounded-full text-xs font-medium text-white cursor-pointer"
                >
                  Send Another Enquiry
                </button>
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </section>
  );
};
