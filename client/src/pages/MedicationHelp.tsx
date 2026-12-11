import { Link, useLocation } from 'react-router'
import Icon from '../components/Icon'

const questions = [
  {
    id: 'study-medication',
    question: 'Where would I receive study medication?',
    answer: 'Enrolled participants attend their study visits at the biobank in Sarajevo. If your assigned group includes study medication, the study team provides it at the biobank.',
    href: '/recruiting',
    linkText: 'Browse recruiting studies',
  },
  {
    id: 'screening',
    question: 'What does a screening invitation mean?',
    answer: 'It means the study team wants to meet with you to check eligibility and explain the study. If you are eligible after screening, you can decide whether to enroll.',
    href: '/applications',
    linkText: 'Check your application status',
  },
  {
    id: 'application-info',
    question: 'What information does the application ask for?',
    answer: 'The form asks for your name, email address, age, diagnosis status, relevant medical history, and optional current medications. Use fictional information for every field in this classroom demo.',
    href: '/recruiting',
    linkText: 'Find a study and apply',
  },
  {
    id: 'check-or-cancel',
    question: 'How do I check or cancel my application?',
    answer: 'Log in as a patient and open My Applications. You can see the latest decision and cancel an active application. If the study team withdraws an invitation, the status updates there.',
    href: '/applications',
    linkText: 'Open My Applications',
  },
  {
    id: 'expenses',
    question: 'Will a study cover my time or travel expenses?',
    answer: 'Compensation varies by study. The study page shows what is offered and when, in a dedicated section. Eligibility is based on the study’s criteria.',
    href: '/recruiting',
    linkText: 'See recruiting study details',
  },
]

export default function MedicationHelp() {
  const topic = useLocation().hash.slice(1)

  return (
    <section className="container page-content narrow">
      <header className="page-heading">
        <h1>Questions &amp; answers</h1>
        <p>How applying, screening, and study visits work at Community Biobank.</p>
      </header>

      <div className="faq-list">
        {questions.map(({ id, question, answer, href, linkText }) => (
          <details className="animated-disclosure" key={id} id={id} open={topic === id || undefined}>
            <summary>{question}<Icon name="chevron" /></summary>
            <div className="faq-answer">
              <p>{answer}</p>
              <Link className="text-link inline-link" to={href}>{linkText}<Icon name="arrow" /></Link>
            </div>
          </details>
        ))}
      </div>
    </section>
  )
}
