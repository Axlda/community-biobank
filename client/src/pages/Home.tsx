import FadeContent from '../components/FadeContent'
export default function Home() {
  return (
    <FadeContent trigger="mount" duration={0.8} delay={0.2}>
      <section className="max-w-3xl py-10 sm:py-16" aria-labelledby="home-title">
        <p className="font-medium text-emerald-800">
          Sarajevo, Bosnia and Herzegovina
        </p>
        <h1
          id="home-title"
          className="mt-3 text-4xl font-semibold tracking-tight sm:text-6xl"
        >
          Help with medication costs and a guide to health research
        </h1>
        <p className="mt-5 max-w-xl text-lg leading-relaxed text-stone-700">
          Find out where to ask about medication costs, or learn what taking
          part in a research study could involve.
        </p>
      </section>

      <div className="grid gap-5 md:grid-cols-2">
        <section className="rounded-xl border border-stone-300 bg-white p-6 sm:p-8">
          <h2 className="text-2xl font-semibold">Medication help</h2>
          <p className="mt-3 leading-relaxed text-stone-700">
            Find resources you can use without an account or taking part in research.
          </p>
          <a
            href="/medication-help"
            className="mt-6 inline-block rounded-md bg-emerald-900 px-4 py-2.5 font-medium text-white hover:bg-emerald-800"
          >
            Find medication help
          </a>
        </section>

        <section className="rounded-xl border border-stone-300 bg-white p-6 sm:p-8">
          <h2 className="text-2xl font-semibold">Research studies</h2>
          <p className="mt-3 leading-relaxed text-stone-700">
            Learn about sample donation, clinical trials, and the costs to ask
            about before deciding whether to participate.
          </p>
          <a
            href="/studies"
            className="mt-6 inline-block rounded-md border border-emerald-900 px-4 py-2.5 font-medium text-emerald-900 hover:bg-emerald-50"
          >
            Explore research studies
          </a>
        </section>
      </div>

      <section className="mt-12 border-t border-stone-300 pt-8">
        <h2 className="text-2xl font-semibold">Taking part is your choice</h2>
        <p className="mt-3 max-w-xl leading-relaxed text-stone-700">
          You can browse medication resources without joining a study.
          If a study interests you, you can ask the team for more information
          and decide whether to take part later.
        </p>
      </section>
    </FadeContent>
  )
}