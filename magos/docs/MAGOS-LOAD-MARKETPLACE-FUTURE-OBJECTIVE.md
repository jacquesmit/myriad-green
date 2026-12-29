# Load transport, moving and refuse-removal marketplace — future product brief

Owner discussion: 29 December 2026. Status: proposed requirements, not implemented. Product name and pilot area remain to be approved. This is a separate customer-facing marketplace that can reuse MAGOS capabilities through governed adapters; it is not part of the active Skydive staging queue.

## Core experience
- Customers choose refuse/rubble removal, item transport/delivery, household or office relocation, or another permitted load. Enter pickup, destination or approved disposal requirement, time, photos, dimensions/weight estimate, access constraints, stairs, helpers and vehicle needs.
- Two booking modes: **Now** (nearby available operators) and **Schedule for later** (date/time, reserve capacity, reminders and rescheduling).
- Two pricing paths: instant transparent estimate/confirmed fixed price for predictable jobs; time-bounded competitive bidding for complex loads, with quote validity, vehicle capacity, crew, estimated time, ratings, inclusions/exclusions and customer acceptance. Show total payable before booking; no hidden fees. Requote changed scope with consent.
- Only eligible, verified operators and vehicles participate. Match capacity, service area, availability and relevant load/disposal requirements. Support bakkies, trailers, vans and trucks, with optional loading crews. Provide driver accept/decline, availability calendar, route/navigation, backhaul opportunities and notifications.
- Booking lifecycle: requested → quoted/bidding → accepted → payment authorized (where applicable) → driver dispatched → arrived → collected → in transit → delivered/disposed → proof confirmed → reconciled; explicit cancellation, no-show, exception, dispute and refund states. Avoid duplicate booking and payment effects.
- Live Global Positioning System (GPS) map, estimated arrival, collection and delivery progress; location permission and assignment-bound sharing only, stop customer tracking on completion/cancellation. No off-duty public live tracking. Provide fallback status if tracking fails.
- Collection/delivery evidence: timestamp, appropriate photos or signed confirmation; refuse disposal evidence and authorized facility as applicable. Do not accept prohibited or unsafe loads. Establish operator eligibility, insurance, disposal rules and applicable legal requirements before a real pilot.
- Trust tools: masked contact where practical, operator verification, customer/operator ratings, incident reporting, support and dispute workflow. Retain only necessary data and enforce role and company/operator isolation.

## Three interfaces and business model
1. Customer: request, quote/bid comparison, immediate/scheduled booking, payment, tracking, proof, rating and support.
2. Operator: onboarding, vehicles/crew, availability, bid or accept, navigation, tracking per job, proof, job history and payouts.
3. MAGOS management: dispatch, operator review, order/payment reconciliation, settlement/refunds/disputes, service-area and pricing configuration, marketing, abuse monitoring and reporting.
- Primary revenue hypothesis: commission or disclosed service fee per completed job. Optional subscription for fleet operators later. Payment provider, fee rate, cancellation terms, payout timing, insurance and compliance require approval and research; no real charge or payment custody on the basis of this brief.
- Reuse MAGOS customer records, job/booking lifecycle, notification, governed transactions, payment/reconciliation, document storage, analytics and identity capabilities via a versioned Application Programming Interface (API). External map, payment and vehicle/location providers are replaceable adapters. Keep marketplace tenant, operator and customer data isolated from Myriad Green and other tenants.

## Acceptance sequence
1. Prototype using fictional jobs, operators, vehicles, bids, prices and locations. Prove both booking modes, both pricing paths, capacity matching and tracking start/stop.
2. Sandbox prove authorization, concurrency, cancellation/rebooking, failed location, late/no-show, proof, duplicate prevention, refunds/payout reconciliation, permissions, privacy and recovery. Test mobile usability and accessibility for all three roles.
3. Research comparable marketplaces and verify local legal, insurance, disposal and payment requirements; validate operator supply, customer demand, pricing unit economics and geographic pilot with owner-approved budget.
4. Only after owner approval, recruit consenting pilot participants and demonstrate real completed jobs, responsible disposal where applicable, tracked customer/operator satisfaction, net margin and repeatability. No invented transactions or claims of revenue.

Reconcile against existing MAGOS register/capabilities and commercial platform roadmap before assigning implementation tasks; do not create a duplicate core or change current staging run, startup, checkpoint, deployment, or paid tool usage. No real customer contact, posting, charging or production deployment authorized by this draft.
