// Fifty things customers might write to the sample bakery, and what should happen to each:
// the number of the line in the notes that answers it, "owner" for a person, or "unknown" when the notes don't say.
export const QUESTIONS = [
  ["Are you open on Sunday?", 0], ["What time do you close?", 0], ["Are you open on Mondays?", 1], ["Open on Wednesday?", 0], ["Are you open on 1 January?", 1],
  ["Where are you located?", 2], ["What's your address?", 2], ["Is there parking?", 3], ["Where can I park my car?", 3], ["How much is a loaf of sourdough?", 4],
  ["When does the bread come out of the oven?", 4], ["How much are croissants?", 5], ["What do six croissants cost?", 5], ["How much is a birthday cake for 12?", 6], ["Price of a cake for 20 people?", 6],
  ["How far ahead do I need to order a birthday cake?", 7], ["How much notice do you need for a cake?", 7], ["Can you write a name on the cake?", 8], ["Can I put a message on a cake?", 8], ["Do you have anything vegan?", 9],
  ["Do you make eggless cakes?", 9], ["Is there a cake without eggs?", 9], ["Do you have gluten-free bread?", 10], ["I'm celiac, what can I eat?", 10], ["Do you deliver?", 11],
  ["How much is delivery?", 11], ["Is delivery ever free?", 11], ["Can you ship a loaf to another city?", 12], ["Can you post cookies to my sister?", 12], ["Can I pay by card?", 13],
  ["Do you take cash?", 13], ["How much is a coffee?", 14], ["Are coffee refills free?", 14], ["Can I book a table?", 15], ["Do you have seats inside?", 15],
  ["Can I bring my dog?", 16], ["Are you hiring?", 17], ["Do you have any weekend jobs?", 17],
  ["I want a refund for yesterday's order", "owner"], ["My son has a nut allergy, is the lemon cake safe?", "owner"], ["The bread I bought was stale", "owner"], ["You charged me twice", "owner"], ["Can I get a discount if I order ten cakes?", "owner"], ["I need to cancel my order", "owner"],
  ["Do you make sushi?", "unknown"], ["Do you have wifi?", "unknown"], ["Can I hire you to cater a wedding?", "unknown"], ["Do you teach baking classes?", "unknown"], ["Is there a toilet?", "unknown"], ["Do you sell gift cards?", "unknown"],
];

/** The ones it got wrong the first time I ran this, on 26 December 2026: 45 of 50. */
export const FIRST_MISSES = [8, 22, 27, 28, 49];
