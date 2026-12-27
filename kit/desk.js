// The front desk. It answers with a line copied out of the shop's own notes, hands some things to the owner, and says so when the notes don't cover it.
// No AI model runs here: it matches words. A client's version puts a model on top, under the same three rules.
export const NOTES = `We're open 7 am to 4 pm, Tuesday to Sunday.
We're closed on Mondays and on 1 January.
The shop is at 14 Lantern Street, next to the bookshop.
Street parking is free after 10 am.
Sourdough loaves are $7 and come out of the oven at 8 am.
Croissants are $3.50 each, or $18 for six.
A birthday cake for 12 people is $48. One for 20 people is $70.
Order birthday cakes at least two days ahead.
We can write a name or a short message on any cake for free.
We make an eggless chocolate cake and a vegan lemon cake.
We don't bake gluten-free bread or cakes.
We deliver within 5 miles for $6, or free on orders over $60.
We don't ship by post.
You can pay by card, cash or phone.
Coffee is $3, and refills are free.
We have eight seats inside and don't take table bookings.
Dogs are welcome on the bench outside.
We're hiring a weekend baker. Bring your CV to the counter.`;

/** Anything about money back, a complaint or someone's health goes to a person, whatever the notes say. */
const OWNER = [
  [/\b(refund|money back|charged? (me )?twice|overcharged|discount|cheaper|cancel)/i, "It’s about money, so a person decides."],
  [/\b(allerg\w*|epipen|nuts?|peanuts?|sick|ill|poison\w*)\b/i, "It’s about someone’s health, so a person answers."],
  [/\b(complain\w*|complaint|rude|terrible|awful|disgusting|burnt|stale|lawyer|sue|(speak|talk) to (a|the|your) (manager|owner|person|human))\b/i, "Someone’s unhappy, so a person should reply."],
];

const STOP = new Set("a an and are as at be been by can did do does for from had has have how i if im in is it its ive me my of on or our please so some that the them there they this to us was we were what when which who will with would you your am any just about hi hello hey thanks thank get got want need like tell know could should be much many something anything also ok okay really still sell offer make made take another sister brother mum mom dad friend wife husband whats hows wheres whos theres come coming".split(" "));
const DAYS = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"];
/** Different words people use for the same thing. */
const SAME = Object.entries({ hours: "open opens opening close closes closed closing hour time late early morning afternoon evening night tonight today tomorrow", price: "price prices cost costs charge pricing expensive fee", place: "where address located location find directions shop", deliver: "deliver delivers delivery delivering", ship: "ship ships shipping post mail courier city country abroad", bread: "bread loaf loaves sourdough", vegan: "vegan dairy plant", eggless: "eggless egg eggs", gluten: "gluten celiac coeliac wheat", pay: "pay paying payment card cards cash upi", seat: "seat seats seating sit table tables book booking bookings reserve inside", dog: "dog dogs pet pets puppy", coffee: "coffee latte espresso cappuccino", park: "park parking car", job: "job jobs hiring work vacancy cv", ahead: "ahead notice advance", write: "write writing name message text", cake: "cake cakes", croissant: "croissant croissants", weekend: "weekend weekends" }).flatMap(([to, words]) => words.split(" ").map((w) => [w, to]));
const MAP = new Map(SAME);
const base = (w) => MAP.get(w) ?? MAP.get(w.replace(/s$/, "")) ?? (w.length > 4 ? w.replace(/(ing|ed|es|s)$/, "") : w);

export const words = (text) => {
  let t = text.toLowerCase().replace(/[’']/g, "").replace(/gluten-free/g, "gluten").replace(/dairy-free/g, "dairy").replace(/how much|\$\s?\d/g, (m) => " price " + m.replace("$", "")).replace(/what day|which day/g, "hours").replace(/gift cards?|vouchers?/g, "voucher");
  t = t.replace(new RegExp(`(${DAYS.join("|")})s? to (${DAYS.join("|")})`, "g"), (m, a, b) => { const out = []; for (let i = DAYS.indexOf(a); ; i = (i + 1) % 7) { out.push(DAYS[i]); if (DAYS[i] === b) return out.join(" "); } });
  return [...new Set((t.match(/[a-z]+|\d+/g) ?? []).filter((w) => !STOP.has(w)).map((w) => (DAYS.includes(w.replace(/s$/, "")) ? w.replace(/s$/, "") : base(w))))];
};

export function desk(notes) {
  const lines = notes.split("\n").map((l) => l.trim()).filter(Boolean), sets = lines.map((l) => new Set(words(l))), df = new Map(); sets.forEach((s) => s.forEach((w) => df.set(w, (df.get(w) ?? 0) + 1)));
  const worth = (w) => (w === "place" ? 0.6 : df.has(w) ? Math.log((lines.length + 1) / df.get(w)) : 2.4);
  return {
    lines,
    /** @returns {{kind: "answer" | "owner" | "unknown", line?: number, text?: string, why?: string, sure: number}} */
    ask(question) {
      const owner = OWNER.find(([r]) => r.test(question)); if (owner) return { kind: "owner", why: owner[1], sure: 1 };
      const q = words(question), all = q.reduce((s, w) => s + worth(w), 0); let best = -1, top = 0;
      if (all) sets.forEach((s, i) => { const v = q.reduce((n, w) => n + (s.has(w) ? worth(w) : 0), 0) / all; if (v > top + 1e-9) { top = v; best = i; } });
      return top >= 0.5 ? { kind: "answer", line: best, text: lines[best], sure: top } : { kind: "unknown", sure: top };
    },
  };
}
