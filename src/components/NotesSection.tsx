const PLACEHOLDER_NOTES = [
  { id: 1, title: 'Frase tipica #1', note: '[Da compilare: es. una sua frase o scusa storica]' },
  { id: 2, title: 'Frase tipica #2', note: '[Da compilare: es. una sua mania divertente]' },
  { id: 3, title: 'Frase tipica #3', note: '[Da compilare: es. un momento o battuta vostra]' },
  { id: 4, title: 'Regola d’oro', note: '[Da compilare: una regola ironica su di lei]' },
];

export function NotesSection() {
  return (
    <section className="bg-[#FFFDF9] border border-[#F6DCE0] rounded-2xl p-5 shadow-[0_4px_20px_rgba(124,90,94,0.06)]">
      <h2 className="font-heading text-2xl text-[#3A282A] leading-tight">
        Note su Giulia
      </h2>
      <p className="text-xs text-[#7C5A5E] mt-0.5 mb-4">
        Bozza layout — testi reali da inserire in seguito
      </p>

      <div className="space-y-2.5">
        {PLACEHOLDER_NOTES.map((item, idx) => (
          <div
            key={item.id}
            className="p-3.5 rounded-xl bg-[#FDF5F6] border border-[#F6DCE0] flex items-start gap-3"
          >
            <span className="font-heading italic text-lg text-[#C84B55] leading-none mt-0.5">
              {idx + 1}.
            </span>
            <div>
              <p className="text-xs font-semibold text-[#3A282A]">{item.title}</p>
              <p className="text-xs text-[#7C5A5E] mt-0.5 italic">{item.note}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
