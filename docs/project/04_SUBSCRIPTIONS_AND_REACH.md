# Subscription Plans and Reach Rules

## 1. Principle
A plan controls merchant campaign tools, quotas, analytics and eligible discovery radius. It does not guarantee a particular number of views, visits or sales.

## 2. Initial plan matrix (configurable hypotheses)
| Feature | Silver | Gold | Diamond | Platinum |
|---|---|---|---|---|
| Candidate radius | 1,000 m | 500 m | 200 m | Configurable |
| Business profile | Yes | Yes | Yes | Yes |
| Short videos | Basic quota | Higher quota | Higher quota | Custom quota |
| Active offers | Basic quota | Higher quota | Higher quota | Custom |
| Analytics | Basic | Standard | Advanced | Advanced + multi-branch |
| Campaign scheduling | Basic | Yes | Yes | Advanced |
| Branch management | Limited | Standard | Standard | Multi-branch |
| Support | Standard | Standard | Priority | Priority/account support |
| Sponsored placement | Optional add-on | Optional | Optional | Campaign controls |

Note: Radius ordering follows the proposed business concept and is intentionally configurable. Validate whether a smaller radius for Diamond is the desired meaning of premium proximity targeting. A premium tier could instead offer broader reach, or let merchants choose a radius within plan limits.

## 3. Discovery eligibility
1. Retrieve candidate branches using geospatial query.
2. Confirm business and branch are active and verified.
3. Confirm offer is published and within validity dates.
4. Confirm merchant subscription is active.
5. Apply plan's configured radius and campaign rules.
6. Apply customer category and distance filters.
7. Rank by relevance, freshness, quality and exposure caps.
8. Label sponsored results clearly.

## 4. Admin configuration
Store plan configuration in database/config service:
`planCode, displayName, price, billingPeriod, maxRadiusMeters, maxActiveOffers, maxVideosPerMonth, analyticsLevel, branchLimit, supportLevel, featureFlags, effectiveFrom, effectiveTo, active`

Do not hardcode plan limits in frontend or controller logic. Version plan changes and preserve a configuration snapshot for each subscription.

## 5. Trial and first-year promotion
Support configurable trial days and campaign codes. If offering one year free to launch merchants, define:
- eligibility and merchant cohort,
- start and expiry dates,
- included features and usage caps,
- whether payment method is required,
- renewal price and cancellation terms,
- what happens when trial expires.

Show renewal terms clearly before acceptance. Do not silently begin paid billing.

## 6. Billing lifecycle
`PENDING → TRIALING → ACTIVE → PAST_DUE → GRACE_PERIOD → SUSPENDED / CANCELLED / EXPIRED`

Use payment provider webhooks as the source of truth for payment state. Verify webhook signatures, deduplicate event IDs and make handlers idempotent. Never store card numbers or CVV.

## 7. Fairness and user trust
- Sponsored content must be labeled.
- Do not promise visibility to every nearby user.
- Apply frequency caps.
- Keep organic relevance in ranking.
- Provide hide/report controls.
- Do not expose individual customer location histories to merchants.
