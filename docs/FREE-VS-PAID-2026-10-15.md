# Free vs paid, as built (2026-10-15)

Rules live in `moment/logic/access.ts`. The membership value stack (`components/membership/MembershipValueStack.tsx`) derives its counts from the same rules, and `__tests__/access.test.ts` pins them.

## Free
- 12 resets: the A and B hero of each time block (10), Monday Dread (the weekly hero), Just Need a Reset.
- The reset "What's on your mind?" picks first. Its alternatives are membership.
- Work Stress Reset Days 1–2.
- Breathe: Box, Coherent, Physiological sigh (3 of 8).
- Yoga: the first illustrated class (Morning wake-up) and the three guided sessions Neck Release, Between Meetings and Morning Wake-Up (guided sessions appear once all their voice clips are rendered and checked).
- Sounds, Walk.

## Membership
- The other 32 resets, picker alternatives.
- Work Stress Reset Days 3–7, and all of Calm Before Meetings, Switch Off After Work, Confidence at Work, Focus and Start (27 of 29 program days).
- Breathe: the other 5 techniques. Yoga: the other illustrated classes and guided sessions. There is no third-party video anywhere in the app.

## Safe fallback
Nothing locks when the paywall is off, the member is Pro, or the plan has not been fetched this session (`billing.entitlementsChecked`, never persisted). A failed sync never locks a member out.

## Important for launch
`.env` has `EXPO_PUBLIC_BILLING_DISABLED=true` (preview mode). While that is true the paywall is off and **none of this locks**. Flip it to false only when Razorpay is live. QA: build with billing on and open any route with `?plan=free`.
