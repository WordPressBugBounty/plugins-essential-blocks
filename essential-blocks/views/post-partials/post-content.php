<?php

use EssentialBlocks\Utils\Helper;

$contentHTML = '';

$contentHTML .= $showContent || $showReadMore ? '<div class="ebpg-entry-content">' : '';

if ( $showContent ) {
    if ( ! empty( $result->post_excerpt ) ) {
        $_content = $result->post_excerpt;
    } else {
        /**
         * Filters the post content an excerpt is built from, before tags are stripped.
         * Not applied to a manual excerpt.
         *
         * @param string  $_content Raw post_content.
         * @param WP_Post $result   The post.
         */
        $_content = apply_filters( 'essential_blocks_post_excerpt_source', $result->post_content, $result );
    }
    $_content = Helper::removeHtmlTagWithInnerContents( $_content, [ 'figure' ] );
    // Excerpt Words below 1 (0 or -1) shows the whole excerpt, the same as the editor preview.
    $content  = $block_object->truncate( wp_kses_post( wp_strip_all_tags( $_content ) ), (int) $contentLength > 0 ? $contentLength : -1 );

    if ( post_password_required( $result->ID ) ) {
        $content = __( 'This content is password protected.', 'essential-blocks' );
    }

    $post_classes = $block_object->get_name() == 'post-grid' ? 'ebpg-grid-post-excerpt' : 'ebpg-carousel-post-excerpt';

    $contentHTML .= sprintf(
        '<div class="%3$s">
            <p>%1$s%2$s</p>
        </div>',
        $content,
        $expansionIndicator,
        $post_classes
    );
}

$contentHTML .= require __DIR__ . '/read-more.php';

$contentHTML .= $showContent || $showReadMore ? '</div>' : '';

return $contentHTML;
