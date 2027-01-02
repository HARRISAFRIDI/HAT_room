import { LANDING_WHATSAPP_URL } from "@/lib/site";

export function ContactLinks({ className }: { className: string }) {
  const button = "grid size-12 place-items-center rounded-full text-white shadow-lg ring-2 ring-white/90 transition-transform motion-safe:hover:scale-105 focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-amber-400";
  return (
    <nav aria-label="Contact HATroom" className={`gap-3 ${className}`}>
      <a href={LANDING_WHATSAPP_URL} target="_blank" rel="noopener noreferrer"
        aria-label="Chat with HATroom on WhatsApp at 03315459913" title="WhatsApp · 03315459913"
        className={`${button} bg-[#128c50]`}>
        <svg aria-hidden="true" viewBox="0 0 24 24" className="size-7" fill="currentColor">
          <path fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round"
            d="M21.7 11.8a9.7 9.7 0 0 1-14.4 8.5L2 21.8l1.5-5.2a9.7 9.7 0 1 1 18.2-4.8Z" />
          <path d="M8.1 6.7c.3-.3.6-.3 1-.3h.5c.3 0 .5.1.6.5l1 2.4c.1.3.1.5-.1.8l-.9 1.1c-.2.2-.2.4 0 .7a8 8 0 0 0 3.7 3.1c.3.1.5.1.7-.2l1-1.3c.2-.3.5-.3.8-.2l2.2 1.1c.3.1.4.3.4.6 0 .9-.5 1.9-1.4 2.3-1.1.6-2.2.4-3.7-.2a13.4 13.4 0 0 1-6.6-6.2c-.8-1.6-.4-3.2.8-4.2Z" transform="translate(-.6 .1)" />
        </svg>
      </a>
      <a href="https://www.facebook.com/profile.php?id=61597319225784" target="_blank" rel="noopener noreferrer"
        aria-label="Visit HATroom on Facebook" title="Facebook"
        className={`${button} bg-[#0866ff]`}>
        <svg aria-hidden="true" viewBox="0 0 24 24" className="size-7" fill="currentColor">
          <path d="M14.4 23V13.1h3.4l.5-3.9h-3.9V6.7c0-1.1.3-1.9 2-1.9h2.1V1.3A25 25 0 0 0 15.4 1c-3.2 0-5.4 2-5.4 5.6v2.6H6.5v3.9H10V23z" />
        </svg>
      </a>
    </nav>
  );
}
