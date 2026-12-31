import type { Copy } from "./es.ts";
import type { Facts, NoteKey, VerdictKey, VerdictText } from "./types.ts";

const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const s = (n: number, one: string, many: string) => (n === 1 ? one : many);

const notes: Record<NoteKey, string> = {
  asleep: "Fell asleep on the keyboard.", lastTime: "It was not the last time.", final: "It was not final.",
  revert: "Regret, documented.", please: "Begging does not compile.", selfTypo: "Self-diagnosed.",
  temp: "Temporary is now permanent.", wip: "Still in progress.", shout: "Lower your voice.",
  fix: "Fixed what? Won't say.", vague: "Evasive.", test: "The patient self-experiments.",
  first: "They all start like this.", typo0: "Close.", typo1: "Breathe.", typo2: "That makes three.",
  late: "At {v}. Nobody asked.", novel: "{v} characters. This is a novel.",
  short0: "Brief. Too brief.", short1: "Saving ink.", short2: "Doctor's handwriting.",
};

const verdicts = (f: Facts): Record<VerdictKey, VerdictText> => {
  const day = DAYS[f.day];
  return {
    zero: { diagnosis: ["Imaginary", "patient"], label: "contributions", finding: "Zero visible contributions all year.",
      recipe: ["One commit on an empty stomach.", "If it is all private: confess.", "Drink water. That part is going well."], prognosis: "Prognosis: enviable." },
    births: { diagnosis: ["Chronic", "first-", "commitis"], label: "one-day repos", finding: `${f.born} new repos. ${f.dead} never made it past day one.`,
      recipe: ["Finish 1 repo before opening another.", "No domain shopping before breakfast.", "Visit the old repos on Sundays."], prognosis: "Prognosis: opens a new repo on Monday." },
    gap: { diagnosis: ["Voluntary", "hiber-", "nation"], label: "days, no pulse", finding: `${f.gap} days in a row without a single contribution.`,
      recipe: ["Wake up slowly. Read the diff.", "Try to remember which branch it was.", "Tell the team you are alive."], prognosis: "Prognosis: returns with a new framework." },
    restless: { diagnosis: ["Allergic", "to", "rest"], label: s(f.free, "day off", "days off"), finding: `${f.free} ${s(f.free, "day", "days")} off all year.`,
      recipe: ["Vacation: 1 week, taken orally.", "Look out the window twice a day.", "Sundays: look at the code, no touching."], prognosis: "Prognosis: commits during naps." },
    night: { diagnosis: ["Produc-", "tive", "insomnia"], label: "after midnight", finding: `${f.night} of recent commits happened after midnight.`,
      recipe: ["Close the laptop at 11 pm.", "The bug will still be there tomorrow.", "Count sheep, not issues."], prognosis: "Prognosis: deploys at 3:40 am." },
    weekend: { diagnosis: ["Acute", "weekend", "syndrome"], label: "on weekends", finding: `${f.weekend} of all activity lands on a weekend.`,
      recipe: ["Go outside once a week.", "Saturday: touch grass, topical use.", "Monday: pretend you rested."], prognosis: "Prognosis: works bank holidays too." },
    weekday: { diagnosis: ["Acute", "recurring", day], label: `on ${day}s`, finding: `${f.dayShare} of the year happened on a ${day}.`,
      recipe: [`Spread ${day} across the week.`, "Warm up before starting.", "Try another day. There are six."], prognosis: `Prognosis: relapses next ${day}.` },
    repos: { diagnosis: ["Severe", "multiple", "repositis"], label: "public repos", finding: `${f.repos} public repos. Somebody has to feed them.`,
      recipe: ["Archive 1 repo every night.", "Adopt a hobby without a README.", "Count repos only to fall asleep."], prognosis: "Prognosis: this is already a repo." },
    repeat: { diagnosis: ["Verbal", "copy-", "pastosis"], label: "same messages", finding: `Wrote “${f.repeatMsg}” ${f.repeatN} times.`,
      recipe: ["One new message every 8 hours.", "New verbs: 2 per week.", "Explain the why, in drops."], prognosis: "Prognosis: same as last time." },
    fixes: { diagnosis: ["Compul-", "sive", "fixosis"], label: "are fixes", finding: `${f.fixes} of recent commits fix something.`,
      recipe: ["Test before pushing.", "One test a day, with breakfast.", "Breathe between fixes."], prognosis: "Prognosis: a fix for the fix's fix." },
    readme: { diagnosis: ["Cosmetic", "readmitis"], label: "to the README", finding: `${f.readmes} recent commits went to the README.`,
      recipe: ["README: one edit every 8 hours.", "No more than 3 badges per repo.", "Add code, if tolerated."], prognosis: "Prognosis: changes the logo again." },
    fever: { diagnosis: ["One-day", "fever"], label: "in one day", finding: `${f.max} contributions on ${f.peakDate}. Then, silence.`,
      recipe: ["Lower the dose to 20 a day.", "Do not code with a fever.", "Save some for tomorrow."], prognosis: "Prognosis: another spike, no warning." },
    secret: { diagnosis: ["Severe", "work", "secretitis"], label: "public commits", finding: `${f.total} contributions. Hardly a commit in sight.`,
      recipe: ["Release 1 repo, however shy.", "Discuss work without an NDA.", "One gist a month, in public."], prognosis: "Prognosis: cannot comment on it." },
    low: { diagnosis: ["Mild", "commit-", "penia"], label: "contributions", finding: `${f.total} ${f.total === "1" ? "contribution" : "contributions"} in 365 days. Excellent self-care.`,
      recipe: ["One commit after every meal.", "Open the editor, even just to look.", "No rush. This is not a race."], prognosis: "Prognosis: will outlive us all." },
    common: { diagnosis: ["Common", "commitis"], label: "contributions", finding: `${f.total} contributions, no rare complications.`,
      recipe: ["Carry on, with more breaks.", "Stretch your back every hour.", "Close 3 tabs a day."], prognosis: "Prognosis: survives another year." },
  };
};

export const en: Copy = {
  locale: "en-US",
  days: DAYS,
  months: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
  title: "Commitis: your 2026 on GitHub, diagnosed",
  description: "We read your year on GitHub and hand you a medical record. Prescription included.",
  noJob: "Undisclosed",
  statNames: { total: "contributions", active: "active days", streak: "days in a row", free: "days off", repos: "public repos" },
  notes, verdicts,

  nav: { outbreak: "Outbreak", patients: "Patients" },
  hero: {
    lines: ["Your year", "in code", "needs a", "diagnosis."],
    lead: "We read your 2026 commits and hand you a medical record. Prescription included.",
    sheets: [
      { head: "Diagnosis", big: "Chronic\nfirst-\ncommitis", text: "Spreads on sight of an available domain." },
      { head: "Emergency room", big: "20", text: "fixes in 3 hours to get Prisma into Docker." },
      { head: "Allergies", big: "34", text: "minutes with Clerk. Then it was over." },
      { head: "Repetitive behavior", big: "×7", text: "the same README in 10 minutes." },
      { head: "Medical history", big: "22", text: "new repos. 17 never made it past day one." },
    ],
  },
  admit: {
    label: "GitHub username", placeholder: "your-username", button: "Diagnose", working: "Examining", stamp: "Admitted",
    hint: "No login, public data only. Just looking? Open", or: " or ",
    messages: {
      loading: "Reading vital signs…",
      ok: "Record ready.",
      missing: "No pulse: that user does not exist on GitHub.",
      org: "That is an organization. We only treat people.",
      busy: "GitHub did not answer, or we hit its limit. Try again in a few minutes.",
      invalid: "That does not look like a GitHub username. Use letters, numbers and hyphens.",
    },
  },
  tape: "Real commits from patient zero",
  symptoms: {
    fixes: "fixes in 3 hours", fixesText: "Saturday, June 20. The patient is trying to get Prisma into Docker. Nobody steps in.",
    minutes: "minutes, start to breakup",
    readme: "edits to one README", readmeText: "Ten minutes. A single file. Relapsed on December 27 with five more edits.",
  },
  outbreak: {
    title: "It's contagious", lead: (cities) => `cases in ${cities} cities. Spin the planet or tap a hotspot to see what they have.`,
    feed: "Latest cases", sample: "Sample data. No case is a real person.", globe: "Planet showing the outbreak's hotspots in 12 cities",
    cities: ["Mexico City", "Bogotá", "Buenos Aires", "São Paulo", "Madrid", "Lagos", "Nairobi", "Berlin", "Bangalore", "Jakarta", "Tokyo", "San Francisco"],
    cases: [
      ["Firstcommitis", "Opened a repo. Already bought the domain."],
      ["Readmitis", "Twelve edits. Zero code."],
      ["Friday fever", "Deployed at 5:58 pm."],
      ["Compulsive fixing", "fix, fix 2, fix for real."],
      ["Merge insomnia", "Conflict resolved at 4:12 am."],
      ["Rebranditis", "Third logo. First user pending."],
      ["Nervous forking", "Nine forks, never opened."],
      ["Acute dependency", "Installed 812 packages for one button."],
      ["Force push", "The main branch is under observation."],
      ["Refactoritis", "Everything changed. Nothing is different."],
      [".env amnesia", "Works on their machine."],
      ["Permanent WIP", "Branch open since March."],
    ],
  },
  archive: {
    title: "Patients on file", lead: "Records made from their public activity. The trace on each folder is their real 365 days.",
    vacant: "This spot is for your record", vacantText: "Leave your username at the front desk",
  },
  last: "The first step is giving your username.",
  legal: "Satire made with public GitHub data. The patients on file are a snapshot from December 31, 2026. Not affiliated with GitHub. Not medical advice.",
  back: "Back to the front desk",
  lost: { title: "No pulse.", text: "That user does not exist on GitHub, or is an organization.", action: "Try another username" },
  full: { title: "Waiting room full.", text: "GitHub did not answer, or we hit its request limit. Try again in a few minutes.", action: "Try again" },

  story: {
    tab: "Letter", cover: ["Medical", "record", "2026"], patient: "Patient", job: "Occupation", repos: "Repos", counting: "and counting",
    admitted: "Arrived", walkedIn: "on foot, unassisted", visiting: "just visiting", stamp: ["Confidential", "(it's public)"],
    sheet: "Page", prev: "Previous page", next: "Next page", pause: "Pause", resume: "Resume", close: "Close record",
    download: "Download diagnosis", again: "Replay", file: "diagnosis", diagnosis: "Diagnosis", recipe: "Prescription", credit: "Made with public GitHub data",
    folio: {
      blood: "Blood test", births: "Medical history", cardio: "Electrocardiogram", burst: "Emergency admission", fever: "Temperature", allergy: "Allergies",
      clock: "Body clock", week: "Weekly rhythm", repeat: "Repetitive behavior", streak: "Endurance", notes: "Writing test",
    },
    cardio: {
      title: "Your heart over 365 days",
      alt: (max, date) => `Contributions per day in 2026. Peak of ${max} on ${date}.`, altEmpty: "No contributions in 2026.",
      days: "days", flat: (from, to) => `without a pulse, from ${from} to ${to}.`,
      hiram: "Pronounced dead. Came back with Java.", waiting: "We are still waiting.", back: "Came back like nothing happened.",
    },
    blood: {
      title: "Blood type:", unknown: "Blood type: unknown", repos: (n) => `${n} ${s(n, "repo", "repos")}`,
      noSample: "No sample", noSampleText: "The lab wants another one.",
      foot: { none: "Does not bleed code. Curious.", many: "Universal syntax donor.", some: "Stable mix, for now.", one: "Suspiciously pure." },
    },
    births: {
      none: "new repos all year. A rare case of self-control.", blank: "No births to record", noneFoot: "The board wants to study this.",
      text: (n, dead) => `${s(n, "new repo", "new repos")} in a year. ${dead ? `${dead} never got another push after day one.` : "And all of them are still alive."}`,
      more: (n) => `And ${n} more in the waiting room.`, most: "Born healthy. Nobody visits.", some: "May they rest in public.", alive: "A large family, well looked after.",
    },
    burst: {
      text: (date, day, repo) => `commits in 3 hours. ${day}, ${date}. Culprit: ${repo}.`,
      hot: "“Almost,” the patient insists.", mild: "Walked in. Left on a stretcher.",
      hiram: "fixes in 3 hours to get Prisma into Docker. Saturday, June 20.",
    },
    fever: {
      text: (n, date, day) => `${s(n, "contribution", "contributions")} in one day. It was ${day}, ${date}.`, none: "contributions on the best day. Room temperature.",
      marks: ["Delirium", "Fever", "Warm", "Healthy"], hot: "Keep away from the keyboard.", warm: "Nothing a weekend can't cure.", cold: "Cold hands, quiet repo.",
    },
    clock: {
      title: "Critical hour:", alt: (h, n) => `Commits by hour. The busiest is ${h}:00, with ${n}.`, text: (n, of) => `${n} of the last ${of} public commits.`,
      foot: ["The patient swears they sleep.", "Early riser. No known cause.", "Office hours. Worrying.", "Right at lunchtime.", "Just as they were leaving.", "One last commit. Allegedly."],
    },
    week: {
      title: (day) => `Symptoms get worse on ${day}`, none: "Symptom-free all seven days", noneFoot: "A pleasure to see.",
      weekend: "Rest? Never heard of it.", calm: (day) => `${day}, meanwhile, barely registers.`, all: "No day is safe.",
    },
    repeat: { title: (n) => `The same message ${n} times`, date: (d, month) => `${month} ${d}`, many: "No thought involved. Pure reflex.", few: "The creativity went into the code." },
    streak: {
      title: (n) => `${s(n, "day", "days")} in a row glued to the keyboard`, alt: (n) => `${n} active days in 2026`,
      long: "Compulsive behavior. Do not interrupt.", week: "Lasted more than a week.", short: "Remarkably fast recovery.", none: "Total impulse control.",
    },
    notes: "Write a commit, please",
    hiram: {
      clerkIn: "April 23, 11:08", clerkOut: "April 23, 11:42", clerk: "minutes, start to breakup", clerkFoot: "Immediate reaction. Avoid auth SDKs before meals.",
      readme: "The same README 7 times in 10 minutes", readmeFoot: "Relapsed on December 27. Five more.",
      typos: "Spell “endpoint”, please", typoNotes: ["Close.", "Breathe.", "Pushed it twice.", "Wasn't even endpoint.", "Honesty, at last."],
    },
  },
};
