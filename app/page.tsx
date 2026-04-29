import { RunForm } from "@/components/run-form";

export default function HomePage() {
  return (
    <main>
      <section className="hero">
        <p className="eyebrow">ReqRun example repo</p>
        <h1>Next.js route handler using ReqRun as the reliability layer.</h1>
        <p className="lede">
          This starter accepts app input in a Next.js App Router project, submits the OpenAI-compatible request through
          ReqRun, and lets you poll the durable request id later.
        </p>
      </section>
      <RunForm />
    </main>
  );
}
