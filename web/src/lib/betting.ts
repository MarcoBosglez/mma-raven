// "If I had bet $10 on every pick": the bet, and what a sportsbook keeps. The payout is the betting favorite's
// chance for our pick made this much worse, so the price is a little below the fair one.
export const STAKE = 10;
export const BOOK_CUT = 1.045;

// +$103, −$26: whole dollars with the sign, a real minus sign.
export const money = (n: number) => `${n < 0 ? "−" : "+"}$${Math.abs(n).toLocaleString("en-US")}`;
