import type { Metadata } from 'next';
import ContactForm from '@/components/ContactForm';
import { IconCalendar, IconInstagram, IconMail, IconPhone, IconPin, IconTikTok, IconWhatsApp } from '@/components/Icons';
import {
  instagramUrl,
  studioAddress,
  studioBookingNote,
  studioEmail,
  studioInstagram,
  studioPhone,
  studioPhoneHref,
  studioTikTok,
  tiktokUrl,
  whatsappDisplay,
  whatsappNumber,
} from '@/lib/config';

export const metadata: Metadata = {
  title: 'Contact',
  description:
    'Contact Williams Photography, Port Harcourt, Rivers State — booking inquiries, custom editorial campaigns, videography add-ons and group bookings. WhatsApp quick-chat available.',
};

export default function ContactPage() {
  const waHref = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(
    'Hello Williams Photography! I would like to make a booking inquiry.'
  )}`;

  return (
    <div className="bg-alabaster py-section-lg text-on-alabaster">
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-gutter-xl px-gutter-md md:px-gutter-xl lg:grid-cols-12">
        <div className="flex flex-col gap-gutter-lg lg:col-span-5">
          <p className="eyebrow text-champagne-deep">Contact Us</p>
          <h1 className="font-headline text-headline-lg-mobile uppercase md:text-headline-lg">
            Book the Studio Directly
          </h1>
          <p className="max-w-prose font-body text-body-md text-muted-light">
            Questions about packages, custom editorial campaigns, videography add-ons or group
            bookings? Reach Williams directly — WhatsApp is fastest.
          </p>
          <div className="flex flex-col gap-gutter-md border-t border-outline-light pt-gutter-lg">
            <div className="flex items-start gap-gutter-md">
              <IconPin className="mt-0.5 h-5 w-5 text-champagne-deep" />
              <div>
                <p className="field-label">Location</p>
                <p className="font-body text-body-md text-muted-light">{studioAddress}</p>
                <p className="mt-gutter-xs font-body text-body-md text-muted-light">{studioBookingNote}</p>
              </div>
            </div>
            <div className="flex items-start gap-gutter-md">
              <IconWhatsApp className="mt-0.5 h-5 w-5 text-champagne-deep" />
              <div>
                <p className="field-label">WhatsApp</p>
                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-body text-body-md text-muted-light underline-offset-4 hover:underline"
                >
                  {whatsappDisplay}
                </a>
              </div>
            </div>
            <div className="flex items-start gap-gutter-md">
              <IconPhone className="mt-0.5 h-5 w-5 text-champagne-deep" />
              <div>
                <p className="field-label">Call / Phone</p>
                <a href={studioPhoneHref} className="font-body text-body-md text-muted-light underline-offset-4 hover:underline">
                  {studioPhone}
                </a>
              </div>
            </div>
            <div className="flex items-start gap-gutter-md">
              <IconMail className="mt-0.5 h-5 w-5 text-champagne-deep" />
              <div>
                <p className="field-label">Email</p>
                <a href={`mailto:${studioEmail}`} className="font-body text-body-md text-muted-light underline-offset-4 hover:underline">
                  {studioEmail}
                </a>
              </div>
            </div>
            <div className="flex items-start gap-gutter-md">
              <IconInstagram className="mt-0.5 h-5 w-5 text-champagne-deep" />
              <div>
                <p className="field-label">Instagram</p>
                <a
                  href={instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-body text-body-md text-muted-light underline-offset-4 hover:underline"
                >
                  {studioInstagram}
                </a>
              </div>
            </div>
            <div className="flex items-start gap-gutter-md">
              <IconTikTok className="mt-0.5 h-5 w-5 text-champagne-deep" />
              <div>
                <p className="field-label">TikTok</p>
                <a
                  href={tiktokUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-body text-body-md text-muted-light underline-offset-4 hover:underline"
                >
                  {studioTikTok}
                </a>
              </div>
            </div>
            <div className="flex items-start gap-gutter-md">
              <IconCalendar className="mt-0.5 h-5 w-5 text-champagne-deep" />
              <div>
                <p className="field-label">Session Hours</p>
                <p className="font-body text-body-md text-muted-light">Mon – Sat · 9:00 AM – 6:00 PM</p>
              </div>
            </div>
          </div>
          <a href={waHref} target="_blank" rel="noopener noreferrer" className="btn-dark self-start">
            <IconWhatsApp className="h-4 w-4" /> WhatsApp Quick-Chat
          </a>
        </div>
        <div className="lg:col-span-7">
          <ContactForm />
        </div>
      </div>
    </div>
  );
}