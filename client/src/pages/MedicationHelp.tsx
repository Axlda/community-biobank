const questions = [
  {
    question: 'Where would I receive the study medication?',
    answer: 'In this project, Community Biobank is the site for study visits and for receiving study medication when it is part of your assigned group. The study team explains the schedule and what each visit involves.',
  },
  {
    question: 'Does an invitation mean I can pick up medication?',
    answer: 'An invitation means the study team wants to screen you. The team checks eligibility and explains the study before you decide whether to enroll.',
  },
  {
    question: 'What information do I need to apply?',
    answer: 'The application asks for age, diagnosis status, relevant medical history, and current medications if applicable. Use fictional information in this classroom demo.',
  },
  {
    question: 'How do I see or cancel my application?',
    answer: 'Open My Applications in the Trial Demo. You can withdraw a submitted application or decline an invitation there. If the reviewer cancels an invitation, the updated status appears in the same place.',
  },
]

export default function MedicationHelp() {
  return (
    <section className="max-w-3xl space-y-5" aria-labelledby="faq-title">
      <h1 id="faq-title" className="text-4xl font-semibold tracking-tight">
        Questions &amp; answers
      </h1>
      <p className="text-lg text-stone-700">
        How applying, screening, and study visits work at Community Biobank.
      </p>

      {questions.map(({ question, answer }) => (
        <details key={question} className="faq-item">
          <summary className="faq-question">{question}</summary>
          <p className="faq-answer px-5 pb-5 leading-relaxed text-stone-700 sm:px-6">
            {answer}
          </p>
        </details>
      ))}

      <div className="flex flex-wrap gap-4">
        <a
          className="rounded-md bg-emerald-900 px-4 py-2 font-medium text-white hover:bg-emerald-800"
          href="/studies"
        >
          Browse studies
        </a>
        <a className="rounded-md border border-stone-400 px-4 py-2 font-medium" href="/applications">
          Open trial demo
        </a>
      </div>
    </section>
  )
}