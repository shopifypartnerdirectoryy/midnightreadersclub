# Reader Memberships

## What will change
- Add a reader membership request flow with the confirmed $50 annual price and $4.17/month equivalent, clearly identifying that billing is annual.
- Keep applications, payment confirmation, administrator approval, and membership expiry separate from author submissions and reader activity.
- Add an administrator review area for membership requests. Only verified payment plus approval creates an active membership; public totals count only approved, paid, unexpired memberships.
- Show applicants a pending state and never claim payment succeeded before verification.
- Leave checkout/provider activation until the business registration country is confirmed and the payment setup is approved.

## Technical details
- Add a membership table through Lovable Cloud migration with owner-scoped access, admin-only review, grants, RLS, and audit entries.
- Use authenticated server functions with server-side administrator checks for review and payment verification.
- Add focused tests for the $50 annual price, $4.17 monthly equivalent, and active-membership eligibility rule.
- Update the existing membership entry points and metadata; keep the existing brand and visual system.
