// What "lives in New York City" means for scholarships. One source, used on every family page and form.
// Matches the Scholarship and Eligibility Policy: for 2027–28 the fund serves students living in New York City.

export const NYC_RULE_SHORT =
  "Your child's main home is in the Bronx, Brooklyn, Manhattan, Queens or Staten Island.";

export const NYC_RULE_POINTS = [
  "\"Lives in New York City\" means the place your child lives and sleeps most nights during the school year is in one of the five boroughs: the Bronx, Brooklyn, Manhattan, Queens or Staten Island.",
  "Where your child lives is what counts, not where they go to school or where you work. A child who lives in Yonkers, Long Island or New Jersey doesn't qualify, even if they attend a city school. A child who lives in the city qualifies even if they attend school outside it.",
  "Families in a shelter or other temporary housing in the city qualify.",
  "If your child splits time between two homes, use the one where they live most of the school year.",
  "We confirm this from the address on your application and your income documents.",
];

export function NycDefinition() {
  return (
    <p className="nyc-def">
      <strong>Living in NYC:</strong> {NYC_RULE_SHORT} What counts is where your child lives, not where they go to school.
    </p>
  );
}
