# MAGOS — South African supplier sourcing register

Owner directive: 2026-12-17. Status: DOCUMENTED sourcing policy and public directory; supplier onboarding and runtime enforcement remain pending.

## Procurement standard

Prefer local manufacturers, authorized importers and national wholesalers for repeat procurement. Secondary retailers are useful as local availability and retail-price benchmarks, not substitutes for negotiated trade costs. Require an exact supplier SKU, manufacturer model/variant, South African procurement channel, evidence date, reliable availability or lead time, compatible local specifications and warranty support before treating a product as an approved procurement source. Obtain approved photography and technical catalogue data. Commercial prices remain governed by actual verified supplier quotes and internal margin policy, not public retail listings.

## Source directory

| Brand | Primary source / approach | Evidence | Relationship status |
|---|---|---|---|
| Orbit | Agrinet, Samrand / Centurion | [Orbit catalogue](https://www.agrinet.co.za/samrand/shop-by-brand/garden-lawn/orbit); [Voyager packed 101800](https://www.agrinet.co.za/samrand/orbit-pop-up-gear-sprinkler-voyager-packed) | Catalogue listing VERIFIED; trade account, current wholesale stock and price TO_CONFIRM |
| Hunter | Fluidra South Africa; Turf-Ag | [Hunter-listed Fluidra](https://www.hunterirrigation.com/distributor/fluidra-south-africa); [Hunter-listed Turf-Ag](https://www.hunterirrigation.com/distributor/turf-ag-products-pty-ltd) | Distribution listing VERIFIED; direct trade terms TO_CONFIRM |
| K-Rain | Afriq Water / Irrigation Unlimited | [K-Rain distribution](https://afriqwater.co.za/k-rain/); [Irrigation Unlimited](https://afriqwater.co.za/irrigation-unlimited/) | Local warehousing/distribution listing VERIFIED; trade account TO_CONFIRM |
| Rain Bird | Controlled Irrigation; Stewarts & Lloyds Irrigation; manufacturer authorized distributor locator | [Controlled Irrigation](https://controlledirrigation.co.za/); [trade association evidence](https://wpta.co.za/trade-members/); [Stewarts & Lloyds range](https://stewartsandlloydsirrigation.co.za/rainbird-irrigation-equipment/); [Rain Bird distributor locator](https://www.rainbird.com/landscape/find-rain-bird-distributor) | Local supply channels documented; exact landscape-model channel and direct account terms TO_CONFIRM |
| Multi-brand irrigation and agricultural equipment | Rovic (formerly Rovic Leers) | [Official company website](https://www.rovic.com/) | Owner-confirmed supplier-development lead; exact brand/model coverage, trade account and current representative contact TO_CONFIRM |
| RainPoint | Local importer/wholesaler to identify | No confirmed primary distribution source in this review | UNKNOWN; do not assume a rotor exists or create a non-equivalent catalogue item |
| Existing secondary procurement channels | A&J Plastics, WaterSpot, Waterware and other established local suppliers | Confirm exact SKU from quotations and invoice evidence in authorized business systems | Per-product price, stock and lead time TO_CONFIRM |

Public sources checked 2026-12-17. A catalogue listing is not proof of current stock, approved supplier status, purchase authorization or a trade account.

## Initial product sourcing example: Orbit Voyager II

- Agrinet packed code 101800, local catalogue barcode 46878556614; corresponding manufacturer model 55661 (normalize leading zero in barcode).
- [Agrinet packed listing](https://www.agrinet.co.za/samrand/orbit-pop-up-gear-sprinkler-voyager-packed): local radius 7–12 m, adjustable part/full circle. Adjustment key listed separately as 101805.
- [Manufacturer technical source](https://www.orbitonline.com/products/voyager-ii-gear-drive-sprinkler-head): 4-inch riser, 40–360 degree arc, nominal 3/4-inch female inlet; local supplied thread, nozzle set and kit contents require confirmation. Do not substitute overseas throw specifications for local supplier claims.
- [Agrinet bulk code 101803](https://www.agrinet.co.za/samrand/orbit-pop-up-gear-sprinkler-voyager-bulk) is a separate sourcing option; do not silently merge or substitute variants.
- [NWK packed retail listing](https://shop.nwk.co.za/products/orbit-voyager-gear-driven-pop-up-sprinkler-packed); [Mustake packed listing](https://mustake.co.za/product/orbit-voyager-gear-driven-pop-up-sprinkler-packed/) advertised in stock at review. These are evidence of a local purchasing channel, not confirmed wholesale cost.
- Ecommerce record MG-ORBIT-VOYAGER-101800; Rain Bird comparison may use Orbit, Hunter and K-Rain as three distinct other manufacturers, with technical-equivalence and identity exclusions. No duplicate brand. Catalogue/runtime completion gates still apply.

## Supplier onboarding and evidence ownership

1. Approach manufacturers/importers for reseller or contractor account, distributor authorization, SKU catalogue, trade price list, volume tiers, minimum orders, lead time, warranty/returns, approved images and technical support. Establish a named representative and verify identity through the authorized private contact register. Owner confirmed Rovic as a priority relationship on 2026-12-17. Verify the representative's current position and contact details in the authorized private contact register; do not publish personal contact details here.
2. Store quotations and catalogue evidence in authorized business stores. Link immutable document/message identifiers to the canonical supplier and exact product.
3. Use [MAGOS P5Q Supplier Email Intake](MAGOS-P5Q-SUPPLIER-EMAIL-INTAKE-V1.md) and the existing governed downstream writer for supplier approval, price evidence and procurement. P5Q is intake-only; no automatic procurement or price authority is introduced here.
4. Maintain distinct fields: brand, manufacturer model, local supplier SKU, source URL, date, supplier ID, contact verification, authorization status, price evidence, VAT basis, lead time, stock status, local variant, image permission, warranty, last validation, alternate source. Keep confidential account details, discounts, margins, emails and commercial terms out of this public repository.
5. Reconcile supplier replies with WooCommerce pricing and approved margin rules; never silently overwrite commercial truth or place an order. Owner approval and existing live procurement gates remain mandatory.

## Status

Documentation PASS. Live Suppliers register write, current representative contact verification, trade-account approvals, supplier pricing, wholesale stock and automated reconciliation are PENDING. No new autonomous writer, supplier purchase, or production authorization is implied by this document.
