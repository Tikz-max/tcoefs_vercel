import { test } from "node:test";
import assert from "node:assert/strict";
import { answer, type IndexEntry } from "../lib/ask/engine.ts";

const contact = { email: "tcoefs@unijos.edu.ng", phone: "+234 803 437 7953", address: "University of Jos, Naraguta Campus" };
const index: IndexEntry[] = [
  { type: "Person", title: "Dr. Deshi Kyenpiya Eunice", text: "Deputy Director (Innovation and Entrepreneurship) · Plant Science", href: "/about/leadership/deshi-kyenpiya-eunice" },
  { type: "Person", title: "Prof. Uchele Okpanachi", text: "Deputy Director (Training and Research) · Animal Science", href: "/about/leadership/uchele-okpanachi" },
  { type: "Person", title: "Mr. Daniel A. Idakwo", text: "Researcher · Agricultural Economics", href: "/about/leadership/daniel-idakwo" },
  { type: "Person", title: "Prof. Daniel Musa Lenka", text: "Researcher · Agricultural Economics", href: "/about/leadership/daniel-lenka" },
  { type: "Event", title: "Short course in post-harvest management of fresh produce", text: "16 February to 7 March 2026", href: "/events#postharvest-short-course" },
  { type: "Page", title: "Photo gallery", text: "Our work in photographs", href: "/gallery" },
];
const ask = (q: string) => answer(q, contact, index);
const hrefs = (q: string) => (ask(q).links ?? []).map((l) => l.href);

const cases: [string, (r: ReturnType<typeof ask>, h: string[]) => boolean][] = [
  ["How do I apply?", (_r, h) => h.includes("/programmes/postgraduate")],
  ["Is the PhD open?", (r) => /accreditation/.test(r.text)],
  ["when will phd admission start", (r) => /accreditation/.test(r.text)],
  ["What are the school fees for masters", (_r, h) => h.includes("/programmes/postgraduate")],
  ["Do you have any courses for farmers?", (_r, h) => h.includes("/programmes/training-extension")],
  ["How can my organisation partner with you?", (_r, h) => h.includes("/partnerships")],
  ["Tell me about Dr Deshi", (_r, h) => h.includes("/about/leadership/deshi-kyenpiya-eunice")],
  ["who is okpanachi", (_r, h) => h.includes("/about/leadership/uchele-okpanachi")],
  ["Daniel", (r) => /more than one/.test(r.text)],
  ["hi", (r) => /Hello/.test(r.text)],
  ["Good morning!", (r) => /Hello/.test(r.text)],
  ["how are you?", (r) => /ready to help/.test(r.text)],
  ["Are you a real person?", (r) => /quick-answer assistant/.test(r.text)],
  ["thank you", (r) => /welcome/.test(r.text)],
  ["How much does the director earn, what is his salary", (r) => /personal information/.test(r.text)],
  ["Is Dr Deshi married?", (r) => /personal information/.test(r.text)],
  ["where are you located", (_r, h) => h.includes("/contact")],
  ["What's your phone number", (r) => /\+234/.test(r.text)],
  ["any vacancies?", (r) => /Openings/.test(r.text)],
  ["can I see pictures", (_r, h) => h.includes("/gallery")],
  ["sheep and goat breeding", (_r, h) => h.includes("/events")],
  ["What is TCoEFS?", (r) => /Centre of Excellence in Food Security/.test(r.text)],
  ["fresh produce", (_r, h) => h.some((x) => x.includes("training-extension") || x.includes("postharvest"))],
  ["asdkjh qwe", (_r, h) => h.includes("/contact")],
  ["", (r) => /type a question/.test(r.text)],
  ["😀😀😀", (_r, h) => h.includes("/contact")],
];

for (const [q, ok] of cases) {
  test(`answers: ${JSON.stringify(q)}`, () => {
    const r = ask(q);
    assert.ok(ok(r, hrefs(q)), `Got: ${r.text} ${JSON.stringify(r.links)}`);
  });
}
