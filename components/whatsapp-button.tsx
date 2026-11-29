"use client";

const PHONE = "522721434901"; // +52 272 143 4901 sin espacios ni +
const MESSAGE = encodeURIComponent(
  "Hola, me interesa registrar a un jugador en Toluca Altas Montañas. ¿Me pueden dar más información?"
);

export default function WhatsAppButton() {
  return (
    <a
      href={`https://wa.me/${PHONE}?text=${MESSAGE}`}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Escribir por WhatsApp (se abre en una pestaña nueva)"
      className="fixed bottom-4 right-4 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-[#1FA855] shadow-[0_4px_14px_rgba(0,0,0,0.35)] transition-colors hover:bg-[#188645] sm:bottom-6 sm:right-6"
    >
      {/* Ícono WhatsApp SVG oficial */}
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 32 32"
        fill="white"
        aria-hidden="true"
        className="w-8 h-8"
      >
        <path d="M16.003 2.667C8.639 2.667 2.667 8.64 2.667 16c0 2.35.624 4.638 1.81 6.648L2.667 29.333l6.875-1.782A13.28 13.28 0 0 0 16.003 29.333C23.365 29.333 29.333 23.36 29.333 16S23.365 2.667 16.003 2.667zm0 24.267a11.01 11.01 0 0 1-5.614-1.536l-.403-.24-4.08 1.058 1.088-3.953-.263-.41A10.97 10.97 0 0 1 5.067 16c0-6.032 4.904-10.933 10.936-10.933C22.032 5.067 26.933 9.968 26.933 16c0 6.03-4.9 10.934-10.93 10.934zm5.993-8.19c-.328-.165-1.942-.957-2.243-1.066-.301-.11-.52-.165-.738.165-.218.328-.847 1.066-1.04 1.285-.19.22-.382.247-.71.082-.328-.165-1.386-.51-2.64-1.625-.976-.868-1.636-1.941-1.828-2.269-.19-.328-.02-.505.145-.668.148-.147.328-.383.492-.575.165-.192.22-.328.328-.547.11-.22.055-.41-.027-.575-.082-.165-.738-1.778-1.012-2.434-.266-.638-.537-.552-.738-.562l-.629-.012a1.207 1.207 0 0 0-.876.41c-.3.328-1.148 1.121-1.148 2.734s1.176 3.172 1.34 3.39c.165.22 2.315 3.535 5.61 4.957.784.338 1.396.54 1.873.692.787.25 1.502.215 2.068.13.63-.094 1.942-.794 2.216-1.56.274-.766.274-1.422.192-1.56-.082-.137-.3-.22-.628-.384z" />
      </svg>
    </a>
  );
}
