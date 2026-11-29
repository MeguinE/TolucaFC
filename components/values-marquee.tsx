const values = [
  "Disciplina",
  "Respeto",
  "Trabajo en equipo",
  "Compromiso",
  "Humildad",
  "Identidad",
];

function Row({ hidden }: { hidden?: boolean }) {
  return (
    <ul
      className="flex shrink-0 items-center"
      aria-hidden={hidden || undefined}
    >
      {values.map((v) => (
        <li
          key={v}
          className="flex items-center font-display text-3xl font-bold uppercase tracking-wide sm:text-4xl"
        >
          <span className="px-6 sm:px-10">{v}</span>
          <svg
            width="14"
            height="14"
            viewBox="0 0 14 14"
            aria-hidden
            className="shrink-0 fill-white/60"
          >
            <path d="M7 0 14 7 7 14 0 7z" />
          </svg>
        </li>
      ))}
    </ul>
  );
}

export default function ValuesMarquee() {
  return (
    <section
      aria-label="Nuestros valores"
      className="marquee relative overflow-hidden bg-rojo py-5 text-white"
    >
      <div className="marquee-track flex w-max">
        <Row />
        <Row hidden />
      </div>
    </section>
  );
}
