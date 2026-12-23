import type { Language, Tone } from "@/lib/mobile/contract";
import { assemble } from "@/lib/pipeline/assemble";
import { cycleRangeFor, formatRange, todayIn } from "@/lib/util/dates";
import { Bubble } from "./bubble";

const NAME: Record<Language, string> = { en: "Riya", bn: "রিয়া", hi: "रिया" };
const PARENT: Record<Language, string> = { en: "Mrs Sen", bn: "মিসেস সেন", hi: "श्रीमती सेन" };
const BODY: Record<Language, Record<Tone, string>> = {
  en: {
    warm: "Riya did really well this week! She got 14/20 in her chapter 5 test, and her practice is paying off.",
    neutral: "Riya got 14/20 in her chapter 5 test this week. She missed homework twice.",
    formal: "Riya obtained 14/20 in this week's chapter 5 assessment. Homework was not submitted on two occasions.",
  },
  bn: {
    warm: "রিয়া এই সপ্তাহে খুব ভালো করেছে! অধ্যায় 5-এর পরীক্ষায় 14/20 পেয়েছে, ওর অভ্যাস কাজে দিচ্ছে।",
    neutral: "রিয়া এই সপ্তাহে অধ্যায় 5-এর পরীক্ষায় 14/20 পেয়েছে। দু’দিন হোমওয়ার্ক করেনি।",
    formal: "এই সপ্তাহের অধ্যায় 5-এর মূল্যায়নে রিয়া 14/20 নম্বর পেয়েছে। দু’দিন হোমওয়ার্ক জমা দেয়নি।",
  },
  hi: {
    warm: "रिया ने इस हफ़्ते बहुत अच्छा किया! अध्याय 5 के टेस्ट में 14/20 मिले, उसका अभ्यास रंग ला रहा है।",
    neutral: "रिया को इस हफ़्ते अध्याय 5 के टेस्ट में 14/20 मिले। दो दिन होमवर्क नहीं किया।",
    formal: "इस सप्ताह अध्याय 5 के मूल्यांकन में रिया को 14/20 अंक प्राप्त हुए। दो दिन गृहकार्य जमा नहीं हुआ।",
  },
};

/** A made-up message that changes as the teacher chooses. */
export function MessagePreview({ language, tone, signature }: { language: Language; tone: Tone; signature: string }) {
  const { from, to } = cycleRangeFor(todayIn("Asia/Kolkata"));
  const { message } = assemble({ language, studentName: NAME[language], parentName: PARENT[language], range: formatRange(from, to, language), body: BODY[language][tone], feeLine: false, signature: signature || "…" });
  return <Bubble message={message} language={language} />;
}
