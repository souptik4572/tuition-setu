const PARENT = "ma|maa|mum|mummy|mom|mother|baba|papa|dad|father|abbu|ammu|ammi|parent|guardian|মা|বাবা|আম্মু|আব্বু|मम्मी|पापा";
// "Riya r Ma", "Riya's mother", "Riya-r baba", "রিয়ার মা", "Kabir ke papa", "Riya Ma"
const OF_CHILD = new RegExp(`^(.+?)(?:['’]s|[ -](?:r|er)|র|ের| (?:ki|ke|की|के))?[ -]+(?:${PARENT})$`, "iu");
const TITLE = /^(?:mr|mrs|ms|miss|dr|sri|smt|মিস্টার|মিসেস|শ্রী)\.?\s+\S/iu;

/** What a saved contact says: the student it's named after, or the parent's own name. */
export function readContactName(saved: string): { student: string } | { parent: string } | null {
  const name = saved.replace(/\s+/g, " ").trim();
  const child = OF_CHILD.exec(name)?.[1].trim();
  if (child && !TITLE.test(name)) return { student: child };
  return TITLE.test(name) ? { parent: name } : null;
}
