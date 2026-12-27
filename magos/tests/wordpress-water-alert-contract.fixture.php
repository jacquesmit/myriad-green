<?php
// Isolated executable PHP contract fixture; no WordPress installation or network.
define('ABSPATH', __DIR__);
define('MAGOS_WATER_ALERT_PUBLISH_TOKEN','fixture-publisher-token-32-characters');
define('MAGOS_WATER_ALERT_APPROVAL_TOKEN','fixture-independent-approval-token-32');
class WP_Error { public function __construct(public $code,public $message,public $data=[]){} }
class WP_REST_Response { public function __construct(public $data,public $status,public $headers=[]){} }
class FixtureRequest {
    function __construct(private $params,private $token=''){}
    function get_json_params(){return $this->params;}
    function get_param($k){return $this->params[$k]??null;}
    function get_header($k){return $k==='x-magos-approval-token'?$this->token:'';}
}
class FixtureDB {
    public $busy=false; public $held=false;
    function prepare($sql,$name){return $sql;}
    function get_var($sql){
        if(str_contains($sql,'GET_LOCK')){if($this->busy||$this->held)return 0;$this->held=true;return 1;}
        $this->held=false;return 1;
    }
}
$wpdb=new FixtureDB;
$records=[];$meta=[];$publications=0;$stock=true;$media=true;
function add_action(...$args){}
function wp_parse_url($v,$component=-1){return parse_url($v,$component);}
function esc_url_raw($v){return $v;}
function esc_url($v){return htmlspecialchars($v,ENT_QUOTES);}
function esc_html($v){return htmlspecialchars((string)$v,ENT_QUOTES);}
function esc_attr($v){return esc_html($v);}
function sanitize_text_field($v){return trim(strip_tags($v));}
function sanitize_title($v){return strtolower(str_replace(' ','-',$v));}
function absint($v){return abs((int)$v);}
function is_wp_error($v){return $v instanceof WP_Error;}
function wp_json_encode($v,$flags=0){return json_encode($v,$flags);}
function wp_slash($v){return $v;}
function get_term_by($field,$slug,$taxonomy){
    if($taxonomy==='product_cat'&&$slug==='vertical-water-storage-tanks')return (object)['term_id'=>491,'name'=>'Vertical water storage tanks'];
    if($taxonomy==='category'&&$slug==='local-water-alerts')return (object)['term_id'=>426,'name'=>'Local Water Alerts'];
    return false;
}
function get_term_link($term,$type){return 'https://myriadgreen.co.za/product-category/vertical-water-storage-tanks/';}
function get_permalink($id){return $id===91?'https://myriadgreen.co.za/product/example-vertical-tank/':'https://myriadgreen.co.za/journal/example/';}
function url_to_postid($v){return 0;}
function get_posts($args){
    global $records,$meta;$ids=[];
    foreach($records as $id=>$p){if(($meta[$id][$args['meta_key']]??null)===$args['meta_value'])$ids[]=$id;}
    return $ids;
}
function get_post($id){global $records;return $records[$id]??null;}
function get_post_status($id){return get_post($id)->post_status??false;}
function get_post_field($field,$id){return get_post($id)->$field??'';}
function get_post_meta($id,$key,$single){global $meta;return $meta[$id][$key]??'';}
function update_post_meta($id,$k,$v){global $meta;$meta[$id][$k]=$v;return true;}
function wp_insert_post($data,$error){
    global $records;$id=$data['ID']??(count($records)+100);
    $records[$id]=(object)$data;
    foreach($data['meta_input']??[] as $k=>$v)update_post_meta($id,$k,$v);
    return $id;
}
function wp_update_post($data,$error){
    global $records,$publications;$id=$data['ID'];$records[$id]->post_status=$data['post_status'];$publications++;return $id;
}
function wp_set_post_terms(...$args){}
function clean_post_cache($id){}
function get_post_thumbnail_id($id){return 0;}
function wp_attachment_is_image($id){global $media;return $media&&$id===92;}
function wp_get_attachment_image_src($id,$size){return ['https://myriadgreen.co.za/wp-content/uploads/example-tank.jpg',500,500,true];}
function wp_unique_post_slug($slug,...$args){return $slug;}
class FixtureProduct {
    function get_id(){return 91;}
    function get_status(){return 'publish';}
    function is_in_stock(){global $stock;return $stock;}
    function get_stock_status(){global $stock;return $stock?'instock':'outofstock';}
    function is_purchasable(){return true;}
    function is_visible(){return true;}
    function get_category_ids(){return [491];}
    function get_name(){return 'Example vertical tank';}
    function get_image_id(){return 92;}
}
function wc_get_products($args){return [new FixtureProduct];}
function wc_get_product($id){return $id===91?new FixtureProduct:false;}
require __DIR__.'/../wordpress/mgos-water-alert-publisher.php';
function check($condition,$label){if(!$condition)throw new RuntimeException($label);}
function payload($key){
    return ['source_key'=>'WATER_ALERT|CITY_OF_TSHWANE|web:'.$key,'content_fingerprint'=>str_repeat('a',64),
        'notice'=>['alert_type'=>'TANKER_DISTRIBUTION','provider'=>'CITY_OF_TSHWANE'],
        'post'=>['title'=>'Water alert','slug'=>'water-alert','excerpt'=>'Fixture','source_url'=>'https://www.tshwane.gov.za/notice',
            'alert_type'=>'TANKER_DISTRIBUTION','category_slug'=>'local-water-alerts','faq'=>[['q'=>'Where?','a'=>'Fixture']]]];
}
function approval($input,$revision,$token=MAGOS_WATER_ALERT_APPROVAL_TOKEN){
    return new FixtureRequest(['source_key'=>$input['source_key'],'content_fingerprint'=>$input['content_fingerprint'],'draft_revision'=>$revision],$token);
}
$p=payload(1);
$draft=MAGOS_Water_Alert_Publisher::prepare(new FixtureRequest($p));
check($draft instanceof WP_REST_Response,'prepare must succeed');
$id=$draft->data['post_id'];$revision=$draft->data['draft_revision'];
check(get_post_status($id)==='draft'&&strlen($revision)===64,'exact draft persisted');
check(count($draft->data['ecommerce'])===1&&str_contains(get_post($id)->post_content,'example-tank.jpg'),'real selected photo in article');
$again=MAGOS_Water_Alert_Publisher::prepare(new FixtureRequest($p));
check($again->data['state']==='DUPLICATE_NO_OP'&&count($records)===1,'same key does not insert');
check(is_wp_error(MAGOS_Water_Alert_Publisher::approve(approval($p,$revision,MAGOS_WATER_ALERT_PUBLISH_TOKEN))),'separate secret');
check(is_wp_error(MAGOS_Water_Alert_Publisher::approve(approval($p,str_repeat('b',64)))),'stale revision rejected');
$original=$records[$id]->post_content;$records[$id]->post_content.='edited';
check(is_wp_error(MAGOS_Water_Alert_Publisher::approve(approval($p,$revision))),'unapproved direct content edit rejected');
$records[$id]->post_content=$original;$stock=false;
check(is_wp_error(MAGOS_Water_Alert_Publisher::approve(approval($p,$revision))),'stock change blocks publication');
$stock=true;$wpdb->busy=true;
check(is_wp_error(MAGOS_Water_Alert_Publisher::approve(approval($p,$revision))),'busy source blocks publication');
$wpdb->busy=false;
$done=MAGOS_Water_Alert_Publisher::approve(approval($p,$revision));
check($done instanceof WP_REST_Response&&$done->data['state']==='APPROVED_PUBLISH','approved publication');
$duplicate=MAGOS_Water_Alert_Publisher::approve(approval($p,$revision));
check($duplicate->data['state']==='DUPLICATE_NO_OP'&&$publications===1&&count($records)===1,'approved replay one post');
$media=false;
check(is_wp_error(MAGOS_Water_Alert_Publisher::prepare(new FixtureRequest(payload(2))))&&count($records)===1,'missing media prevents draft');
check(!$wpdb->held,'source lock always released');
echo "PHP publication fixture PASS\n";
