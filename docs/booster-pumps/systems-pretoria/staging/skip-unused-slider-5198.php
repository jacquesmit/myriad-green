<?php
/**
 * Candidate only. Stage against Rey Child and Slider Revolution 6.7.34.
 * No slider currently appears on 5198 or its shared templates.
 * Remove this file if any shared template adds a slider.
 */
defined( 'ABSPATH' ) || exit;

add_action( 'wp', static function () {
    if ( is_admin() || ! is_page( 5198 ) || is_preview() || is_feed()
        || is_user_logged_in() || isset( $_GET['elementor-preview'] ) ) {
        return;
    }
    $page = get_queried_object();
    if ( ! ( $page instanceof WP_Post ) || 5198 !== (int) $page->ID ) {
        return;
    }
    $content = $page->post_content . ' ' . get_post_meta( 5198, '_elementor_data', true );
    if ( preg_match( '/rev[_-]?slider|slider[_-]?revolution|\\[sr7\\b|<sr7-/i', $content ) ) {
        return;
    }
    // Target the exact registered frontend callback only. Leave other plugins intact.
    global $wp_filter;
    $hook = $wp_filter['wp_enqueue_scripts'] ?? null;
    if ( ! ( $hook instanceof WP_Hook ) ) {
        return;
    }
    foreach ( $hook->callbacks[10] ?? array() as $item ) {
        $callback = $item['function'] ?? null;
        if ( is_array( $callback ) && isset( $callback[0], $callback[1] )
            && is_object( $callback[0] ) && 'RevSliderFront' === get_class( $callback[0] )
            && 'add_actions' === $callback[1] ) {
            remove_action( 'wp_enqueue_scripts', $callback, 10 );
        }
    }
}, 99 );
