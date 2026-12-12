# QA Execution Report

**Project:** FoodDash Food Delivery Application
**Run Date:** 2026-12-11 13:35:13
**Pipeline Version:** 1.0

---

## Summary

| Metric | Value |
|--------|-------|
| Backend Status | ✅ Healthy |
| Database | connected |
| API Tests Passed | 40 |
| API Tests Failed | 0 |
| UI Tests Passed | 32 |
| UI Tests Failed | 0 |
| **Total Passed** | **72** |
| **Total Failed** | **0** |
| Overall Status | ✅ PASS |

---

## Stage Results

### API Tests (api.spec.cjs + smoke.spec.cjs)
- **Passed:** 40
- **Failed:** 0
- **Skipped:** 0

**Output:**
```

Running 40 tests using 1 worker

[1/40] [api] › e2e\api.spec.cjs:6:3 › Health & Public Endpoints › health check returns ok
[2/40] [api] › e2e\api.spec.cjs:15:3 › Health & Public Endpoints › restaurants list returns approved restaurants
[3/40] [api] › e2e\api.spec.cjs:26:3 › Health & Public Endpoints › restaurants search works
[4/40] [api] › e2e\api.spec.cjs:34:3 › Health & Public Endpoints › cuisine type filter works
[5/40] [api] › e2e\api.spec.cjs:42:3 › Health & Public Endpoints › restaurant menu is public
[6/40] [api] › e2e\api.spec.cjs:53:3 › Health & Public Endpoints › unknown restaurant returns 404
[7/40] [api] › e2e\api.spec.cjs:60:3 › Authentication › customer registration works
[8/40] [api] › e2e\api.spec.cjs:71:3 › Authentication › duplicate email returns 409
[9/40] [api] › e2e\api.spec.cjs:80:3 › Authentication › short password returns 400
[10/40] [api] › e2e\api.spec.cjs:88:3 › Authentication › admin login succeeds
[11/40] [api] › e2e\api.spec.cjs:99:3 › Authentication › wrong password returns 401
[12/40] [api] › e2e\api.spec.cjs:107:3 › Authentication › protected endpoint requires token
[13/40] [api] › e2e\api.spec.cjs:112:3 › Authentication › refresh token works
[14/40] [api] › e2e\api.spec.cjs:130:3 › Customer Flows › get customer profile
[15/40] [api] › e2e\api.spec.cjs:138:3 › Customer Flows › list delivery addresses
[16/40] [api] › e2e\api.spec.cjs:144:3 › Customer Flows › add delivery address
[17/40] [api] › e2e\api.spec.cjs:152:3 › Customer Flows › validate coupon SAVE10
[18/40] [api] › e2e\api.spec.cjs:162:3 › Customer Flows › expired coupon returns 422
[19/40] [api] › e2e\api.spec.cjs:171:3 › Customer Flows › coupon below minimum returns 422
[20/40] [api] › e2e\api.spec.cjs:180:3 › Customer Flows › view order history
[21/40] [api] › e2e\api.spec.cjs:201:3 › Cart Operations › get empty cart
[22/40] [api] › e2e\api.spec.cjs:206:3 › Cart Operations › add item to cart
[23/40] [api] › e2e\api.spec.cjs:219:3 › Cart Operations › adding same item increases quantity
[24/40] [api] › e2e\api.spec.cjs:228:3 › Cart Operations › clear cart
[25/40] [api] › e2e\api.spec.cjs:242:3 › Admin Endpoints › list all users
[26/40] [api] › e2e\api.spec.cjs:248:3 › Admin Endpoints › filter users by role
[27/40] [api] › e2e\api.spec.cjs:255:3 › Admin Endpoints › list all restaurants as admin
[28/40] [api] › e2e\api.spec.cjs:261:3 › Admin Endpoints › get platform settings
[29/40] [api] › e2e\api.spec.cjs:269:3 › Admin Endpoints › sales report returns totals
[30/40] [api] › e2e\api.spec.cjs:277:3 › Admin Endpoints › popular items report
[31/40] [api] › e2e\api.spec.cjs:283:3 › Admin Endpoints › customer cannot access admin routes
[32/40] [api] › e2e\api.spec.cjs:290:3 › Admin Endpoints › list coupons
[33/40] [api] › e2e\api.spec.cjs:314:3 › Restaurant Admin › list categories for own restaurant
[34/40] [api] › e2e\api.spec.cjs:320:3 › Restaurant Admin › view pending orders
[35/40] [api] › e2e\api.spec.cjs:335:3 › Rider Flows › get rider profile
[36/40] [
```

---

### UI (POM) Tests
- **Passed:** 32
- **Failed:** 0
- **Skipped:** false

**Output:**
```
=== Batch 1 ===

Running 29 tests using 1 worker

[1/29] [chromium] › e2e\pom-admin.spec.cjs:15:3 › POM Admin — Dashboard and Management › admin dashboard stats cards are visible
[2/29] [chromium] › e2e\pom-admin.spec.cjs:20:3 › POM Admin — Dashboard and Management › user management page shows user table
[3/29] [chromium] › e2e\pom-admin.spec.cjs:27:3 › POM Admin — Dashboard and Management › CUSTOMER role filter shows only customers
[4/29] [chromium] › e2e\pom-admin.spec.cjs:39:3 › POM Admin — Dashboard and Management › restaurant management page loads with data
[5/29] [chromium] › e2e\pom-admin.spec.cjs:46:3 › POM Admin — Dashboard and Management › reports page shows revenue metrics
[6/29] [chromium] › e2e\pom-admin.spec.cjs:53:3 › POM Admin — Dashboard and Management › admin restaurant view shows 5 or more restaurants
[7/29] [chromium] › e2e\pom-auth.spec.cjs:7:3 › POM Auth — Login and Session › customer login redirects to restaurants
[8/29] [chromium] › e2e\pom-auth.spec.cjs:14:3 › POM Auth — Login and Session › admin login redirects to admin dashboard
[9/29] [chromium] › e2e\pom-auth.spec.cjs:22:3 › POM Auth — Login and Session › restaurant admin login redirects to restaurant dashboard
[10/29] [chromium] › e2e\pom-auth.spec.cjs:29:3 › POM Auth — Login and Session › rider login redirects to rider dashboard
[11/29] [chromium] › e2e\pom-auth.spec.cjs:36:3 › POM Auth — Login and Session › invalid credentials shows error toast
[12/29] [chromium] › e2e\pom-auth.spec.cjs:46:3 › POM Auth — Login and Session › protected route /orders redirects to login when unauthenticated
[13/29] [chromium] › e2e\pom-auth.spec.cjs:51:3 › POM Auth — Login and Session › protected route /admin redirects to login when unauthenticated
[14/29] [chromium] › e2e\pom-auth.spec.cjs:56:3 › POM Auth — Login and Session › logout clears session and shows login link
[15/29] [chromium] › e2e\pom-auth.spec.cjs:66:3 › POM Auth — Login and Session › login page shows demo credentials box
[16/29] [chromium]
```


---

## Notes
- API tests run against backend at http://localhost:5000/api
- UI tests run against frontend at http://localhost:5175
- Screenshots and videos for failures saved in test-results/ directory
- Run `npx playwright show-report` to view the HTML report
