import type { Words } from "./en";

// The hosted version has no laptop to look after, so the words that speak of one change.

export const hostedEn = (w: Words): Words => ({
  ...w,
  common: {
    ...w.common,
    cantReach: "Can't reach TuitionSetu",
    cantReachHelp: "Check your internet connection, then try again.",
    serverError: "Something went wrong. Try again.",
    changeAddress: "Change the address",
  },
  connect: { ...w.connect, help: "Type the address you were given for TuitionSetu.", steps: [], label: "TuitionSetu's address", bad: "Type the whole address, like example.com" },
  setup: { ...w.setup, step: (n) => `${n} of 3` },
  today: { ...w.today, cloud: (company) => `${company} reads your notes and writes your messages.` },
  capture: { ...w.capture, checkThese: ["Is this phone connected to the internet?"] },
  photo: { ...w.photo, privateCloud: (company) => `The photo is sent to ${company} to be read. It isn't kept.` },
  note: {
    ...w.note,
    timeout: "Reading it took too long, so I stopped.",
    cloudOff: (company) => `I can't use ${company} right now. I'll read this as soon as it's back.`,
    cloudModel: (company) => `I can't use ${company} right now. Try again later.`,
    cloudBusy: (company) => `${company} didn't answer. Try again in a few minutes.`,
  },
  settings: {
    ...w.settings,
    address: "TuitionSetu's address",
    deleteAllHelp: "Every student, note, mark and message is deleted. It can't be undone. Messages already sent stay in parents' WhatsApp. You can still sign in with your email and start again.",
    deleteAllContinue: "Continue",
  },
  ai: {
    ...w.ai,
    cloudOffHelp: "Your notes still save. Try again in a few minutes.",
    notOfferedHelp: (company) => `${company} can't be used for this right now.`,
  },
});

export const hostedBn = (w: Words): Words => ({
  ...w,
  common: {
    ...w.common,
    cantReach: "TuitionSetu-র সঙ্গে যোগাযোগ হচ্ছে না",
    cantReachHelp: "ইন্টারনেট আছে কি না দেখে আবার চেষ্টা করুন।",
    serverError: "কিছু একটা গোলমাল হয়েছে। আবার চেষ্টা করুন।",
    changeAddress: "ঠিকানা বদলান",
  },
  connect: { ...w.connect, help: "TuitionSetu-র যে ঠিকানা পেয়েছেন, সেটা লিখুন।", steps: [], label: "TuitionSetu-র ঠিকানা", bad: "পুরো ঠিকানাটা লিখুন, যেমন example.com" },
  setup: { ...w.setup, step: (n) => `3-এর ${n}` },
  today: { ...w.today, cloud: (company) => `${company} আপনার নোট পড়ে আর মেসেজ লেখে।` },
  capture: { ...w.capture, checkThese: ["এই ফোনে ইন্টারনেট আছে তো?"] },
  photo: { ...w.photo, privateCloud: (company) => `ছবিটা পড়ার জন্য ${company}-এর কাছে পাঠানো হয়। রাখা হয় না।` },
  note: {
    ...w.note,
    timeout: "পড়তে বেশি সময় লাগছিল, তাই থামিয়েছি।",
    cloudOff: (company) => `এখন ${company} ব্যবহার করা যাচ্ছে না। ঠিক হলেই এটা পড়ে নেব।`,
    cloudModel: (company) => `এখন ${company} ব্যবহার করা যাচ্ছে না। পরে আবার চেষ্টা করুন।`,
    cloudBusy: (company) => `${company} উত্তর দেয়নি। কয়েক মিনিট পরে আবার চেষ্টা করুন।`,
  },
  settings: {
    ...w.settings,
    address: "TuitionSetu-র ঠিকানা",
    deleteAllHelp: "সব ছাত্রছাত্রী, নোট, নম্বর আর মেসেজ মুছে যাবে। আর ফেরানো যাবে না। যে মেসেজ পাঠানো হয়ে গেছে, তা অভিভাবকদের WhatsApp-এ থাকবে। ইমেল দিয়ে সাইন ইন করে আবার শুরু করতে পারবেন।",
    deleteAllContinue: "এগিয়ে যান",
  },
  ai: {
    ...w.ai,
    cloudOffHelp: "নোট সেভ হবে। কয়েক মিনিট পরে আবার চেষ্টা করুন।",
    notOfferedHelp: (company) => `এখন এই কাজে ${company} ব্যবহার করা যাচ্ছে না।`,
  },
});
