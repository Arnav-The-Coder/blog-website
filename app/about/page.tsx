import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";

export const metadata = { title: "About" };

export default function AboutPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader />
      <main className="flex-1 mx-auto max-w-3xl px-6 py-20">
        <p className="font-mono text-xs uppercase tracking-widest text-slate-500 dark:text-slate-400 mb-4">
          ~/about
        </p>
        <h1 className="font-serif text-4xl sm:text-5xl font-medium tracking-tight text-slate-950 dark:text-slate-100 mb-8 leading-tight">
          A working journal.
        </h1>
        <div className="post-body">
          <p>
            Hey, I'm Arnav Kumar Upadhyay, a high school student in Orlando,
            Florida. This website is where I write about new concepts and topics
            I've learned from the projects I've engaged in. These posts discuss
            artificial intelligence, software, and other things in this realm.
            They are not supposed to be highly technical or jargon-heavy.
            Instead, their purpose is to provide an understanding of a concept
            in a very clear and simple way for anyone to understand. All of
            these posts are completely hand-written with no use of artificial
            intelligence. This keeps everything natural, which can be difficult
            to find these days. I hope this website gives you a clear idea of
            how concepts connect with the rest of the software realm from a
            unique perspective.
          </p>
          <p>
            Posts here are slow. Each one starts as a question and ends as
            something I understand. Most include a short quiz so you can check
            whether you got the same things out of it that I did. The best way
            to learn is to test your understanding, since your brain is just a
            muscle.
          </p>
          <p>
            If you&apos;re reading this and want to talk shop, I&apos;m always
            open.
          </p>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
