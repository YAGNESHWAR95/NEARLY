# Test Cases and QA Plan

## 1. Test strategy
Use unit tests, Spring Boot integration tests, API contract tests, MongoDB integration tests (real test container preferred), frontend component tests, end-to-end browser tests, security tests, load tests and manual accessibility checks.

## 2. Authentication and authorization
| ID | Scenario | Expected result |
|---|---|---|
| AUTH-01 | Register with valid data | Account created; password never returned |
| AUTH-02 | Register duplicate email | Validation conflict |
| AUTH-03 | Login with valid credentials | Session/token issued securely |
| AUTH-04 | Login with wrong password | Generic authentication failure |
| AUTH-05 | Expired access token | Protected API rejects request |
| AUTH-06 | Reuse rotated refresh token | Session revoked or rejected |
| AUTH-07 | Customer calls merchant endpoint | 403 |
| AUTH-08 | Merchant edits another merchant's offer | 403/404; no data changed |
| AUTH-09 | Suspended account logs in | Access denied |
| AUTH-10 | Logout | Refresh session invalidated |

## 3. Merchant and content
| ID | Scenario | Expected result |
|---|---|---|
| MER-01 | Submit valid business profile | Pending verification |
| MER-02 | Admin approves business | Business becomes verified |
| MER-03 | Publish offer with end before start | 400 validation error |
| MER-04 | Publish valid offer | Published after required moderation |
| MER-05 | Edit offer owned by another merchant | Rejected |
| MER-06 | Expired offer appears in discovery | Must not appear as active |
| MER-07 | Upload unsupported file type | Rejected |
| MER-08 | Upload oversized/too-long video | Rejected with clear message |
| MER-09 | Remove video with active linked offer | Defined dependency behavior enforced |
| MER-10 | Merchant pauses campaign | Removed from eligible discovery |

## 4. Location and discovery
| ID | Scenario | Expected result |
|---|---|---|
| GEO-01 | Valid coordinates with nearby active offer | Eligible result returned |
| GEO-02 | Business outside configured radius | Not returned in that campaign |
| GEO-03 | Invalid latitude/longitude | 400 |
| GEO-04 | Coordinates reversed accidentally | Validation/test catches invalid or unexpected result |
| GEO-05 | Location permission denied | Manual area search remains usable |
| GEO-06 | User changes selected area | Results refresh for new area |
| GEO-07 | Offer expired between query and detail open | Detail shows unavailable; redemption blocked |
| GEO-08 | Subscription inactive | Paid reach eligibility removed |
| GEO-09 | Customer requests nearby search repeatedly | Rate limit applied |
| GEO-10 | Merchant requests customer coordinates | No individual coordinates exposed |
| GEO-11 | GPS accuracy is poor | Approximate result messaging; no false precision |
| GEO-12 | No nearby results | Helpful empty state and manual search option |

## 5. Redemption and analytics
| ID | Scenario | Expected result |
|---|---|---|
| RED-01 | Redeem valid token once | Redemption succeeds |
| RED-02 | Redeem same token twice | Second attempt rejected |
| RED-03 | Redeem expired offer | Rejected |
| RED-04 | Token belongs to another offer | Rejected |
| RED-05 | Concurrent redemption attempts | At most one success |
| ANA-01 | Video is viewed | View event recorded under defined counting rules |
| ANA-02 | Same user refreshes repeatedly | Deduplication/frequency rules applied |
| ANA-03 | Customer requests directions | Count as navigation intent, not verified visit |
| ANA-04 | Merchant accesses another business analytics | Rejected |
| ANA-05 | Analytics date range is large | Aggregated/paginated response |

## 6. Subscription and billing
| ID | Scenario | Expected result |
|---|---|---|
| SUB-01 | Merchant starts trial | Trial state and expiry recorded |
| SUB-02 | Trial expires | Paid features follow configured grace policy |
| SUB-03 | Payment webhook valid | State updated once |
| SUB-04 | Duplicate webhook | No duplicate charge/state transition |
| SUB-05 | Invalid webhook signature | Rejected |
| SUB-06 | Admin changes future plan config | Existing snapshot behavior preserved |
| SUB-07 | Cancel subscription | Renewal stops; access follows disclosed policy |
| SUB-08 | Browser changes plan price | Server ignores client-supplied price |

## 7. Real-time and resilience
| ID | Scenario | Expected result |
|---|---|---|
| RT-01 | Merchant dashboard receives new redemption | Authorized dashboard updates |
| RT-02 | Client disconnects and reconnects | Re-fetches authoritative state |
| RT-03 | Duplicate event delivered | Client/server handles idempotently |
| RT-04 | Notification provider unavailable | Core offer creation still succeeds |
| RT-05 | Video transcoding fails | Retry/dead-letter and visible processing state |
| RT-06 | Redis unavailable | Graceful fallback or controlled degradation |

## 8. Privacy, moderation and accessibility
| ID | Scenario | Expected result |
|---|---|---|
| PRIV-01 | User denies location | App does not keep requesting; manual search available |
| PRIV-02 | User disables location permission | Location-dependent feature stops using live position |
| PRIV-03 | User requests account deletion | Defined deletion/anonymization workflow starts |
| PRIV-04 | Merchant views analytics | Only aggregate/coarse data exposed |
| MOD-01 | Customer reports misleading offer | Report ticket created |
| MOD-02 | Admin removes content | Content hidden and audit record created |
| MOD-03 | Merchant appeals moderation | Appeal workflow available |
| A11Y-01 | Keyboard-only navigation | Primary flows usable |
| A11Y-02 | Screen reader reads offer card | Labels and actions announced |
| A11Y-03 | Reduced-motion preference | Nonessential motion reduced |

## 9. Performance and load targets
Set measurable targets after baseline testing. Suggested initial engineering objectives:
- Common read API p95 under 500 ms at pilot load, excluding external map/media services.
- Nearby search p95 under 800 ms at pilot load.
- No unbounded feed responses; enforce pagination and maximum page size.
- Video delivery through CDN, not application server.
- Test realistic concurrency and geographic skew.
- Test database indexes with explain plans.
- Define availability, recovery-point and recovery-time objectives before production.

## 10. Release exit criteria
All P0 tests pass; no known critical/high security defects; privacy flows verified; backup restore tested; payment webhook idempotency verified; monitoring and rollback documented; merchant/customer support process ready.
