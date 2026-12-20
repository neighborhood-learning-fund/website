// Unique donor numbers.
//
// The IRS requires every SGO to issue donor numbers in one standard format, and gives the
// format only inside the FSTC SGO Portal after you register. Until you have it, the site
// assigns each donor an internal sequence number and leaves donor_number empty.
//
// When you get the IRS instructions, implement formatDonorNumber() and run the backfill
// query in supabase/schema.sql. Acknowledgments are not due until January 31, 2028.

export const DONOR_NUMBER_FORMAT_READY = false;

export function formatDonorNumber(params: {
  ein: string;
  sequence: number;
  taxYear: number;
}): string | null {
  if (!DONOR_NUMBER_FORMAT_READY) return null;
  // Replace with the IRS method from the SGO portal.
  const { ein, sequence, taxYear } = params;
  return `${ein.replace(/\D/g, "")}-${taxYear}-${String(sequence).padStart(6, "0")}`;
}
