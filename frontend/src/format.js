// Shared labels and colors. A category keeps the same color on every page.

export const COLORS = {
  "Working day": "#257de0", Weekend: "#f47230", Holiday: "#00b894",
  2011: "#84b9f3", 2012: "#1757ac",
  actual: "#17231e", predicted: "#f47230", bar: "#257de0",
};
export const SCENARIO_COLORS = ["#257de0", "#f47230", "#00b894", "#6a4ce2"];

export const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
export const WEEKDAYS = ["Monday", "Tuesday", "Wednesday", "Thursday",
  "Friday", "Saturday", "Sunday"];

export const number = (value, digits = 0) =>
  Number(value).toLocaleString("en", { maximumFractionDigits: digits, minimumFractionDigits: digits });

export const percent = (share) => `${number(share * 100)}%`;

/** 0 -> "12 am", 17 -> "5 pm" */
export const hourName = (hour) => `${hour % 12 || 12} ${hour < 12 ? "am" : "pm"}`;

/** "2012-09-12" -> "12 Sep 2012". Splitting the text avoids time zone mistakes. */
export function dateName(text) {
  const [year, month, day] = text.slice(0, 10).split("-").map(Number);
  return `${day} ${MONTHS[month - 1]} ${year}`;
}
