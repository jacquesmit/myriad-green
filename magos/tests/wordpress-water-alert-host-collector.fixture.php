<?php
// Isolated fixture test: no WordPress instance, no public writes or network.
define('ABSPATH', __DIR__);
define('MAGOS_WATER_ALERT_HOST_COLLECTOR_ENABLED', true);
define('DB_NAME','fixture-db');
class FixtureDb { public $prefix='fixture_';public $busy=false;public $owned=false; function prepare($q,$v){return $q;} function get_var($q){if(str_contains($q,'GET_LOCK')){if($this->busy||$this->owned)return 0;$this->owned=true;return 1;} if(str_contains($q,'IS_USED_LOCK'))return $this->owned?1:0;if(str_contains($q,'RELEASE_LOCK')){$this->owned=false;return 1;}throw new RuntimeException('unexpected fixture query');}}
$GLOBALS['wpdb']=new FixtureDb();
function wp_cache_delete(...$args){}
function add_filter(...$args){}
function current_user_can($cap){return $cap==='manage_options' && !empty($GLOBALS['admin']);}
function get_post_meta($id,$key,$single){return '';}

$GLOBALS['options']=[
 'mg_journal_publisher_receipt_v1'=>['schema'=>'existing','known_records'=>[['post_id'=>11398,'source_key'=>'WATER_ALERT|JOHANNESBURG_WATER|x:2137831137644843439']],
 'last_inline_receipt'=>['existing'=>true],'last_scheduled_receipt'=>null,'scheduled_checkpoint'=>['status'=>'IN_PROGRESS'],
 'acceptance'=>['independent_scheduled_publication'=>false,'scheduled_replay_no_op'=>false]]
];
$GLOBALS['requests']=[];
$GLOBALS['history']=[];
$GLOBALS['scheduled']=[];
function add_action(...$args){}
function wp_parse_url($url,$component=-1){return parse_url($url,$component);}
function wp_strip_all_tags($value){return strip_tags($value);}
function wp_generate_uuid4(){return uniqid('fixture-',true);}
function get_option($key,$default=false){return $GLOBALS['options'][$key]??$default;}
function add_option($key,$value,$deprecated='',$autoload=null){if(isset($GLOBALS['options'][$key]))return false;$GLOBALS['options'][$key]=$value;return true;}
function update_option($key,$value,$autoload=null){if($key==='mg_journal_publisher_receipt_v1')$value=MAGOS_Water_Alert_Ledger::guard($value,$GLOBALS['options'][$key]??null);$GLOBALS['options'][$key]=$value;$GLOBALS['history'][]=$value;return true;}
function delete_option($key){unset($GLOBALS['options'][$key]);return true;}
function is_wp_error($v){return $v instanceof WP_Error;}
class WP_Error {function get_error_code(){return 'fixture_error';}function get_error_message(){return 'fixture transport failure';}}
function wp_safe_remote_get($url,$args){
 $GLOBALS['requests'][]=[$url,$args];
 if(str_contains($url,'randwater.co.za'))return ['code'=>526,'body'=>'','type'=>'text/html'];
 if(str_contains($url,'x.com'))return ['code'=>403,'body'=>'','type'=>'text/html'];
 if(str_contains($url,'p=110625'))return ['code'=>200,'type'=>'text/html','body'=>'<html><article><div class="entry-content">This fixture represents an official notice body with enough text for a bounded extraction test. It is synthetic and must never be published.</div></article></html>'];
 return ['code'=>200,'type'=>'text/html','body'=>'<html><article><h4><a href="https://www.tshwane.gov.za/?p=110625">Water supply disruption — 29 December 2026</a></h4><a href="https://evil.example/water-outage">Water supply outage</a><a href="https://www.tshwane.gov.za/?p=1">General contact</a></article></html>'];
}
function wp_remote_retrieve_response_code($r){return $r['code'];}
function wp_remote_retrieve_body($r){return $r['body'];}
function wp_remote_retrieve_header($r,$key){return $r['type'];}
function as_has_scheduled_action($hook,$args,$group){return isset($GLOBALS['scheduled'][$args[0]]);}
function as_schedule_cron_action($when,$cron,$hook,$args,$group,$unique){$GLOBALS['scheduled'][$args[0]]=[$cron,$group,$unique];return count($GLOBALS['scheduled']);}
require __DIR__.'/../wordpress/mgos-water-alert-publisher.php';
function check($condition,$why){if(!$condition)throw new RuntimeException($why);echo "PASS: $why\n";}
$worker='MAGOS_Water_Alert_Host_Collector';
$before=get_option($worker::LEDGER);
$worker::schedule();
$worker::schedule();
check(count($GLOBALS['scheduled'])===4,'four unique host jobs, no duplicate registration');
check($GLOBALS['scheduled']['CITY_OF_TSHWANE'][0]==='30 4,7,10,13,16 * * *','Tshwane 45 minutes ahead of publisher, UTC');
check($GLOBALS['scheduled']['JOHANNESBURG_WATER'][0]==='32 4,7,10,13,16 * * *','Johannesburg 43 minutes ahead');
check($GLOBALS['scheduled']['RAND_WATER'][0]==='34 4,7,10,13,16 * * *','Rand Water 41 minutes ahead');
check($GLOBALS['scheduled']['SECONDARY_DISCOVERY'][0]==='36 4,7,10,13,16 * * *','Secondary 39 minutes ahead');
check(!$worker::approved_url('CITY_OF_TSHWANE','https://tshwane.gov.za.evil.example/?p=1',$worker::ROUTES['CITY_OF_TSHWANE'][0]),'suffix impersonation rejected');
check(!$worker::approved_url('CITY_OF_TSHWANE','https://x.com/CityTshwaneFake/status/123',$worker::ROUTES['CITY_OF_TSHWANE'][1]),'wrong official account rejected');
check($worker::approved_url('CITY_OF_TSHWANE','https://x.com/CityTshwane/status/123',$worker::ROUTES['CITY_OF_TSHWANE'][1]),'exact official social identity accepted for discovery');
$worker::run('CITY_OF_TSHWANE');
$after=get_option($worker::LEDGER);
$receipt=$after['host_collector']['providers']['CITY_OF_TSHWANE'];
check($receipt['status']==='DISCOVERY_COMPLETE_REVIEW_REQUIRED','discovery receipt NOT publication acceptance');
check($receipt['publication_performed']===false,'no publication side effect');
check(count($receipt['routes'])===2,'listing and official account both checked');
check($receipt['routes'][0]['candidates'][0]['candidate_identity']==='web:110625','exact official URL identity recovered');
check(count($receipt['routes'][0]['candidates'])===1,'external and unrelated anchors rejected');
check($receipt['routes'][0]['detail']['state']==='OFFICIAL_TEXT_CAPTURED_REVIEW_REQUIRED','article body captured but not declared verified');
check($receipt['routes'][1]['state']==='SOURCE_UNAVAILABLE' && $receipt['routes'][1]['error']==='HTTP_403','social access failure explicitly retained');
check(count($GLOBALS['history'])>=5,'incremental durable receipt per material stage');
foreach($before as $k=>$v)check($after[$k]===$v,'preserves existing '.$k);
$worker::run('RAND_WATER');
$r=get_option($worker::LEDGER)['host_collector']['providers']['RAND_WATER'];
check(count($r['routes'])===4,'Rand Water direct home, media and both official accounts all attempted');
check($r['routes'][0]['error']==='HTTP_526' && $r['routes'][1]['error']==='HTTP_526','TLS-origin error retained rather than no alerts');
check($r['routes'][2]['error']==='HTTP_403' && $r['routes'][3]['error']==='HTTP_403','continues to both other routes after website failure');
check($r['status']==='DISCOVERY_COMPLETE_REVIEW_REQUIRED','failed provider access never means coverage pass');
check(!isset($GLOBALS['options'][$worker::LOCK]),'execution lease released');
add_option($worker::LOCK,['token'=>'another-run','expires'=>time()+120]);
try {$worker::run('JOHANNESBURG_WATER');throw new RuntimeException('lock test did not throw');}
catch(RuntimeException $e){check(str_contains($e->getMessage(),'LOCKED'),'concurrent run refused');}
delete_option($worker::LOCK);
foreach($GLOBALS['requests'] as [$url,$args])check($args['sslverify']===true && $args['redirection']===0,'TLS and redirects constrained for '.$url);
echo "All host collector fixtures passed.\n";

$coordinator='MAGOS_Water_Alert_Ledger';
check(!$coordinator::permission(),'anonymous ledger REST access refused');
$GLOBALS['admin']=true;check($coordinator::permission(),'administrator ledger access permitted');
$initial=$coordinator::fresh();$rev=$coordinator::revision($initial);
$changed=$initial;$changed['scheduled_checkpoint']=['mode'=>'SCHEDULED','status'=>'INVALID_LEGACY_WRITE'];
update_option($worker::LEDGER,$changed,false);
check(get_option($worker::LEDGER)===$initial,'uncoordinated whole option write fails closed');
$worker::run('CITY_OF_TSHWANE');
check($coordinator::revision($coordinator::fresh())===$rev,'host-only progress does not stale publisher revision');
$host=$coordinator::fresh()['host_collector'];
$GLOBALS['wpdb']->busy=true;
try{$coordinator::merge('SCHEDULED',$rev,['scheduled_checkpoint'=>['mode'=>'SCHEDULED','status'=>'IN_PROGRESS']]);throw new RuntimeException('fixture contention did not throw');}
catch(RuntimeException $e){check($e->getMessage()==='MAGOS_LEDGER_BUSY_RETRY','shared busy lock refuses write');}
$GLOBALS['wpdb']->busy=false;
try{$coordinator::merge('INLINE',$rev,['scheduled_checkpoint'=>['mode'=>'SCHEDULED','status'=>'IN_PROGRESS']]);throw new RuntimeException('inline incorrectly allowed');}
catch(InvalidArgumentException $e){check($e->getMessage()==='MAGOS_LEDGER_FIELD_NOT_ALLOWED','inline cannot set scheduled receipt');}
try{$coordinator::merge('SCHEDULED',$rev,['host_collector'=>[]]);throw new RuntimeException('host override incorrectly allowed');}
catch(InvalidArgumentException $e){check($e->getMessage()==='MAGOS_LEDGER_FIELD_NOT_ALLOWED','publisher cannot overwrite host collector');}
$written=$coordinator::merge('SCHEDULED',$rev,['scheduled_checkpoint'=>['mode'=>'SCHEDULED','status'=>'IN_PROGRESS']]);
check($written['readback']===true && $written['revision']!==$rev,'scheduled patch read back, revision advances');
check($coordinator::fresh()['host_collector']===$host,'scheduled merge preserves host collector');
check($coordinator::fresh()['known_records']===$initial['known_records'],'scheduled merge preserves known records');
try{$coordinator::merge('SCHEDULED',$rev,['scheduled_checkpoint'=>['mode'=>'SCHEDULED','status'=>'PARTIAL']]);throw new RuntimeException('stale revision incorrectly allowed');}
catch(RuntimeException $e){check($e->getMessage()==='MAGOS_LEDGER_REVISION_CONFLICT','stale publisher revision refused');}
$inline=$coordinator::merge('INLINE',$written['revision'],['last_inline_receipt'=>['mode'=>'INLINE','status'=>'READ_ONLY']]);
check($inline['readback'] && $coordinator::fresh()['scheduled_checkpoint']['status']==='IN_PROGRESS','inline write does not modify scheduled checkpoint');
check(!$GLOBALS['wpdb']->owned,'advisory lock released after validation, conflicts and successful writes');
echo "All receipt coordination fixtures passed.\n";
