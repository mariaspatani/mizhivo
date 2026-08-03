import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Reveal, SectionHeading } from "./motion";

const faqs = [
  {
    emoji: "🎈",
    q: "What ages is AbleVerse made for?",
    a: "Children from about 3 to 14. Activities adapt to developmental level rather than age, so every child starts exactly where they are.",
  },
  {
    emoji: "🔒",
    q: "Is my child's data safe?",
    a: "Yes. Progress data is private to your family and the professionals you invite, and it is never sold or used for advertising.",
  },
  {
    emoji: "🗣️",
    q: "Does it work for non-verbal children?",
    a: "Absolutely. Picture communication, switch access, sign videos and single-tap play mean a child can learn without speaking a word.",
  },
  {
    emoji: "👩‍⚕️",
    q: "Can our therapist join?",
    a: "Invite them from Therapist Connect. They get their own dashboard, shared goals and secure video sessions.",
  },
  {
    emoji: "🌙",
    q: "Can we reduce sounds, motion and brightness?",
    a: "Yes — dark mode, high contrast, calm mode, reduced motion, dyslexia-friendly text and text sizing are all one tap away.",
  },
  {
    emoji: "💛",
    q: "How much does it cost?",
    a: "Story Forest, Letter Garden and AI Buddy basics are always free. Family plans add therapy tools, reports and unlimited zones.",
  },
];

export function Faq() {
  return (
    <section id="faq" className="relative px-4 py-24">
      <div className="mx-auto max-w-4xl">
        <SectionHeading
          eyebrow="Questions"
          title="Everything you might wonder"
          subtitle="And if something is missing, AI Buddy or our team will happily answer."
        />
        <Reveal>
          <Accordion type="single" collapsible className="grid gap-5">
            {faqs.map((faq) => (
              <AccordionItem
                key={faq.q}
                value={faq.q}
                className="glass rounded-[1.5rem] border-none px-6"
              >
                <AccordionTrigger className="gap-4 py-6 text-left text-lg font-extrabold hover:no-underline sm:text-xl">
                  <span className="flex items-center gap-4">
                    <span className="text-2xl" aria-hidden="true">
                      {faq.emoji}
                    </span>
                    {faq.q}
                  </span>
                </AccordionTrigger>
                <AccordionContent className="pb-6 text-base leading-relaxed text-muted-foreground">
                  {faq.a}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </Reveal>
      </div>
    </section>
  );
}