---
inclusion: always
---

# Product Steering — Food Delivery Application

## Product Vision

A food delivery platform connecting customers with local restaurants, fulfilling orders through assigned riders. The platform serves four roles: Customer, Restaurant Admin, Rider, and Super Admin.

## Core Business Rules (LOCKED — do not change without approval)

| Rule | Value |
|------|-------|
| Minimum order amount | $10.00 |
| Delivery fee | $2.99 fixed |
| Free delivery threshold | $30.00 (orders at or above this amount get free delivery) |
| Tax rate | 10% flat rate |
| Tax display | Excluded from displayed item prices; shown as a line item at checkout |
| Coupon types | PERCENTAGE (percentage-off) and FIXED (fixed-amount off subtotal) |
| Cancellation window | Customer may cancel only before restaurant accepts the order |
| Rider assignment | Automatic — assign the first available rider when order is READY_FOR_PICKUP |
| Restaurant scope | Single-branch only (no multi-branch in MVP) |
| Payments | Cash on Delivery (COD) + simulated card payment (always succeeds) |

## User Roles

- **Customer**: registers, browses restaurants, manages cart, places orders, tracks deliveries, leaves reviews
- **Restaurant Admin**: manages restaurant profile, menu (categories + items), accepts/rejects orders, updates preparation status
- **Rider**: views assigned deliveries, accepts assignments, updates pickup and delivery status
- **Super Admin**: manages users, approves restaurants, configures platform settings, manages coupons, monitors all orders, views reports

## MVP Scope

Included in MVP:
- Full auth flow for all four roles
- Customer browse, cart, checkout, order tracking
- Restaurant admin menu management and order handling
- Automatic rider assignment and delivery tracking
- Coupon validation (percentage and fixed)
- Simulated card payment + COD
- Super Admin panel with user/restaurant/coupon management and reports
- Real-time order status updates (via polling or WebSocket)
- Rating and review system (post-delivery)

Excluded from MVP:
- Multi-branch restaurant support
- Real payment gateway integration
- Push notifications (email/SMS)
- Loyalty points
- Promotional banners
- Multi-language support

## Pricing Calculation

```
subtotal     = sum of (item.price × quantity) for all cart items
discount     = coupon discount (if valid coupon applied)
taxableBase  = subtotal - discount
taxAmount    = taxableBase × 0.10
deliveryFee  = subtotal >= 30.00 ? 0.00 : 2.99
totalAmount  = subtotal - discount + taxAmount + deliveryFee
```

## Order Status Flow

```
PENDING → ACCEPTED → PREPARING → READY_FOR_PICKUP → PICKED_UP → DELIVERED
                   ↘ REJECTED (from PENDING)
                   ↘ CANCELLED (from PENDING, by customer only)
```

## Definition of Ready (DoR)

A task is ready to implement when:
1. The requirement ID it satisfies is listed in requirements.md
2. All acceptance criteria for that requirement are written
3. The design document covers the component being built
4. No unresolved blocking dependencies exist

## Definition of Done (DoD)

A task is done when:
1. All acceptance criteria for the referenced requirement IDs pass
2. Unit tests exist and pass for the implemented code
3. API tests (Supertest) pass for any new endpoints
4. No new ESLint errors introduced
5. The app remains runnable after the change (health check passes)
6. Code has been reviewed and approved
7. planning/project-state.md updated to reflect completion
