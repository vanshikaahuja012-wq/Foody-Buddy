# Validation plan

Source: feature specification, sections 9 and 10. Targets are hypotheses until baseline data exists.

## Assumptions to test (riskiest first)

1. Students at the same hostel block order from the same places at overlapping times.
2. They will wait 10-20 minutes for a group to fill if the delivery fee drops noticeably.
3. They are comfortable paying individually inside the app instead of through one person.
4. Restaurants and campus security allow a single drop point.

## Method

- Interview 30-50 students (hostel, PG, shared flats) and 8-12 nearby restaurants.
- Short survey: orders per week, average spend, mess satisfaction, willingness to join group orders.
- Usability test of this prototype with 5+ students (task script below).

## Usability tasks

1. "Join a group order for your block and pay for one meal." (success, time, errors)
2. "Start your own order room." 
3. "Find out how much delivery will cost you and why it changed." (tests whether the estimate is understood)
4. "Turn off group-order notifications."

## Metrics (from the spec)

Activation, group participation, incremental order frequency vs baseline, contribution per order, on-time delivery / cancellations / refunds, 2-4-8 week retention.

## Baseline to compare against

Current behaviour: ordering alone, or a WhatsApp group with one person paying. Record cost per person and time to coordinate for both.

## Failure modes to log

- Room does not reach minimum: how often, and what happens to users' trust.
- Delivery share shown differs from final amount.
- Late delivery caused by batching.
- Users feel pressured by notifications.
