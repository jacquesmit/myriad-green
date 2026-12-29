'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const {readFileSync}=require('node:fs');
const path=require('node:path');
const full=readFileSync(path.resolve(__dirname,'../wordpress/mgos-water-alert-publisher.php'),'utf8');
const source=full.slice(full.indexOf('final class MAGOS_Water_Alert_Host_Collector'));
test('host worker uses the existing option; the default is off and publishing is not invoked',()=>{
 assert.ok(source.length>1000);
 assert.match(source,/MAGOS_WATER_ALERT_HOST_COLLECTOR_ENABLED/);
 assert.match(source,/const LEDGER = 'mg_journal_publisher_receipt_v1'/);
 assert.match(source,/publication_performed'\s*=>\s*false/);
 assert.doesNotMatch(source,/wp_insert_post\(|wp_update_post\(|::publish\(/);
 assert.doesNotMatch(source,/\['last_scheduled_receipt'\]\s*=|\['scheduled_checkpoint'\]\s*=|\['acceptance'\]\s*=/);
});
test('host route coverage and bounded fallback are explicit',()=>{
 for(const url of ['https://www.tshwane.gov.za/?page_id=828','https://www.johannesburgwater.co.za/daily-water-notices/','https://www.randwater.co.za/','https://randwater.co.za/mediastatements.php','https://x.com/CityTshwane','https://x.com/JHBWater','https://x.com/Rand_Water','https://www.enca.com/news-top-stories']) assert.ok(source.includes(url),url);
 assert.match(source,/'sslverify'\s*=>\s*true/);
 assert.match(source,/'redirection'\s*=>\s*0/);
 assert.match(source,/SOURCE_UNAVAILABLE/);
 assert.match(source,/NO_PARSEABLE_RELEVANT_LINKS_NOT_PROOF_OF_NO_ALERTS/);
 assert.match(source,/OFFICIAL_TEXT_CAPTURED_REVIEW_REQUIRED/);
});
test('host worker persists progress and reads back before reporting completion',()=>{
 assert.match(source,/IN_PROGRESS/);
 assert.match(source,/update_option\(self::LEDGER,\$ledger,false\)/);
 assert.match(source,/get_option\(self::LEDGER,null\)/);
 assert.match(source,/MAGOS_HOST_COLLECTION_READBACK_FAILED/);
 assert.match(source,/DISCOVERY_COMPLETE_REVIEW_REQUIRED/);
 assert.match(source,/as_schedule_cron_action/);
 assert.match(source,/as_has_scheduled_action/);
});
