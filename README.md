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

## Operations (staff dashboard, email, scholarships, payments)

Everything runs from **/admin** (sign in with your name and `ADMIN_KEY`). Every staff action is written to the audit log with the name used to sign in.

### Database
Run `supabase/004_operations.sql` then `supabase/005_operations_functions.sql` in the Supabase SQL editor (both are safe to run again).

### Email
Every email is written to the `email_outbox` table first and shown at /admin/email, with a preview.
Nothing leaves until **both** `RESEND_API_KEY` is set and `EMAIL_SENDING_ENABLED=true`. To turn sending on:
1. Create a Resend account with neighborhoodlearningfund@gmail.com and verify the domain (adds DNS records).
2. Add `RESEND_API_KEY`, `EMAIL_SENDING_ENABLED=true` and `CRON_SECRET` in Vercel and redeploy.
3. Open /admin/email, look over what's queued (cancel anything stale), then press **Send queued now**.

After that, emails go out right after each form, and a daily cron retries anything that failed (up to 5 tries). The same event never sends twice.

| When | Family / provider / donor gets | Staff inbox gets |
|---|---|---|
| Family interest form | Confirmation | Alert |
| Scholarship application | Confirmation with reference | Alert |
| Staff clicks "send upload link" | Private upload link (30 days) | – |
| Family finishes uploading | Confirmation | Alert |
| Decision (awarded / waitlisted / not eligible) | Decision email (staff press the button) | – |
| Provider application | Confirmation | Alert |
| Provider approved | Portal link | – |
| Invoice submitted / approved / rejected / paid | Status email | Alert on submit |
| Donor waitlist signup | Confirmation with unsubscribe | – |
| Gift paid (Stripe) | Receipt | Alert |
| January | Year-end acknowledgment with donor number | – |
| Donations open | One launch email to the waitlist (staff trigger, locked until donations are open) | – |

### Scholarship cycle
1. Turn on `FAMILY_APPLICATIONS_OPEN` in spring.
2. Applications: send each family an upload link; they upload income documents to a private bucket (staff open them through 60-second links, each view logged).
3. Enter verified income, household size and the board's income limit (300% of area median gross income). Tick prior recipient / sibling / disqualified person. Mark eligible.
4. Propose an award (up to $1,700) and provider for each student.
5. Awards page: the ranked list in policy order with the money-available cutline. Enter the Scholarship Committee approval reference and approve.
6. Send award letters from OpenSign, mark sent, then mark signed: that activates the award.
7. Queue decision emails; move eligible families without an award to the waitlist.

### Provider payments
1. Approve a provider (only after the agreement is signed in OpenSign). They're listed in the directory and emailed a private portal link.
2. Providers submit monthly invoices for active students. The site checks rate caps ($90/hr one-on-one, $45/student-hr group), the month, the school year, duplicates and each student's remaining balance; the database re-checks balances in one transaction.
3. Staff approve, an officer pays in the bank's website (over $5,000 needs a second officer), then records the confirmation number. The site never moves money.
4. Finance page: expenses and the 90 percent test by year.

### Tests
`npm test` runs the scholarship-ranking and invoice-checking rules. `npm run typecheck` checks types.

### Records
Keep all records seven years. CSV exports for every table are on each dashboard page.

## Rules baked into the code
- The donation form has no field for naming a student.
- Donations are refused unless the organization is approved and the flag is on.
- Bank transfer is listed first, because card fees come out of the 10% overhead cap.
- The footer states that the organization is not a government agency, and includes the New York Attorney General annual-report statement.
