# Neighborhood Learning Fund: donation site

Next.js 16 (App Router) + Supabase + Stripe Checkout. It includes:

- **Pages:** home, Give, For families, For tutors, About, FAQ
- **Before approval:** the site shows a "pending" banner, and the Give page collects a waitlist instead of money.
- **Donations:** Stripe Checkout with bank transfer (ACH) first and card second. Each donor confirms the gift is meant for the §25F credit and is not designated for a student.
- **Webhook:** records donors and donations in Supabase, including ACH payments that clear days later.
- **Forms:** family interest and provider interest. These never collect tax documents.
- **Required New York disclosure** in the footer of every page.

## Go live in about 30 minutes

### 1. Supabase (database)
1. Create a project: https://supabase.com/dashboard/new
2. Open SQL Editor, paste `supabase/schema.sql`, and click Run.
3. Under Project Settings > API, copy the **Project URL** and the **service_role** key.

### 2. Stripe (payments)
1. Create an account: https://dashboard.stripe.com/register. Choose business type **Nonprofit** and use the organization's EIN.
2. Turn on **ACH Direct Debit** (and cards) under https://dashboard.stripe.com/settings/payment_methods
3. Copy the **secret key** from https://dashboard.stripe.com/apikeys
4. Add a webhook at https://dashboard.stripe.com/webhooks
   - URL: `https://YOUR-DOMAIN/api/stripe-webhook`
   - Events: `checkout.session.completed`, `checkout.session.async_payment_succeeded`, `checkout.session.async_payment_failed`
   - Copy the **signing secret** (`whsec_...`).
5. Once the IRS determination letter arrives, request the nonprofit card rate: https://support.stripe.com/questions/fee-discount-for-nonprofit-organizations

### 3. Deploy (Vercel)
1. Push this folder to a new GitHub repo.
2. Import it at https://vercel.com/new
3. Add every variable from `.env.example` under Settings > Environment Variables.
4. Add your domain under Settings > Domains (for example, neighborhoodlearningfund.org).

### 4. Turning donations on
| When | Set | Then |
| --- | --- | --- |
| Now | `NEXT_PUBLIC_ORG_STATUS=pending`, `DONATIONS_OPEN=false` | The site is live with a waitlist |
| After the CHAR410 registration | No change | You can start promoting the waitlist |
| New York publishes its list (by Feb 15, 2027) | `NEXT_PUBLIC_ORG_STATUS=approved`, `DONATIONS_OPEN=true` | Redeploy, and donations are live |

Both flags are read at build time, so **redeploy after changing them**.

### 5. Donor numbers
The IRS gives its required donor-number format only inside the SGO portal. Until you implement it, `lib/donorNumber.ts` leaves the number empty. Once you have the format, implement `formatDonorNumber()`, flip `DONOR_NUMBER_FORMAT_READY` to `true`, and run the backfill query at the bottom of `supabase/schema.sql`. Acknowledgments for 2027 gifts are due January 31, 2028.

## Run locally
```bash
cp .env.example .env.local      # fill in test keys
npm install
npm run dev                     # http://localhost:3000
# In a second terminal, forward Stripe test webhooks:
stripe listen --forward-to localhost:3000/api/stripe-webhook
```
Set `NEXT_PUBLIC_ORG_STATUS=approved` and `DONATIONS_OPEN=true` locally to test checkout with Stripe test mode.

## Next builds (not included yet)
- Secure family applications with income documents: a private Supabase Storage bucket with signed upload URLs, behind an emailed magic link
- Admin dashboard: donations, the 90% ratio, applications and awards
- Year-end acknowledgment emailer, built from the `donor_year_totals` view
- Provider invoices and payouts

## Rules baked into the code
- The donation form has no field for naming a student.
- Donations are refused unless the organization is approved and the flag is on.
- Bank transfer is listed first, because card fees come out of the 10% overhead cap.
- The footer states that the organization is not a government agency, and includes the New York Attorney General annual-report statement.
