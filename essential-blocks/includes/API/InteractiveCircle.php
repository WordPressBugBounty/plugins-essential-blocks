<?php

namespace EssentialBlocks\API;

use WP_REST_Request;
use EssentialBlocks\Blocks\InteractiveCircle as InteractiveCircleBlock;

class InteractiveCircle extends Base {
    /**
     * Register API routes.
     *
     * @return void
     */
    public function register() {
        $this->get(
            'interactive-circle/acf',
            [
                'args'                => [
                    'post_id'    => [
                        'type'              => 'integer',
                        'default'           => 0,
                        'sanitize_callback' => 'absint',
                    ],
                    'repeater'   => [
                        'type'              => 'string',
                        'default'           => '',
                        'sanitize_callback' => 'sanitize_text_field',
                    ],
                    'title'      => [
                        'type'              => 'string',
                        'default'           => '',
                        'sanitize_callback' => 'sanitize_text_field',
                    ],
                    'content'    => [
                        'type'              => 'string',
                        'default'           => '',
                        'sanitize_callback' => 'sanitize_text_field',
                    ],
                    'link'       => [
                        'type'              => 'string',
                        'default'           => '',
                        'sanitize_callback' => 'sanitize_text_field',
                    ],
                    'icon_image' => [
                        'type'              => 'string',
                        'default'           => '',
                        'sanitize_callback' => 'sanitize_text_field',
                    ],
                    'extras'     => [
                        'type'              => 'string',
                        'default'           => '',
                        'sanitize_callback' => 'sanitize_text_field',
                    ],
                ],
                'callback'            => [ $this, 'get_acf_data' ],
                'permission_callback' => [ $this, 'check_permission' ],
            ]
        );
    }

    /**
     * Editor-only data: the user must be able to edit the post being previewed.
     *
     * @param WP_REST_Request $request
     * @return bool
     */
    public function check_permission( WP_REST_Request $request ) {
        $post_id = absint( $request->get_param( 'post_id' ) );
        if ( $post_id ) {
            return current_user_can( 'edit_post', $post_id );
        }
        return current_user_can( 'edit_posts' );
    }

    /**
     * Repeater catalogue for the post + preview rows for the selected mapping.
     *
     * @param WP_REST_Request $request
     * @return \WP_REST_Response
     */
    public function get_acf_data( WP_REST_Request $request ) {
        if ( ! function_exists( 'get_field' ) || ! function_exists( 'acf_get_field_groups' ) ) {
            return rest_ensure_response(
                [
                    'active'    => false,
                    'repeaters' => [],
                    'items'     => [],
                ]
            );
        }

        $post_id  = absint( $request->get_param( 'post_id' ) );
        $repeater = (string) $request->get_param( 'repeater' );
        $extras   = array_filter( array_map( 'trim', explode( ',', (string) $request->get_param( 'extras' ) ) ) );

        $items = [];
        if ( $repeater && $post_id ) {
            $items = InteractiveCircleBlock::get_acf_items(
                [
                    'acfRepeater'       => $repeater,
                    'acfTitleField'     => (string) $request->get_param( 'title' ),
                    'acfContentField'   => (string) $request->get_param( 'content' ),
                    'acfLinkField'      => (string) $request->get_param( 'link' ),
                    'acfIconImageField' => (string) $request->get_param( 'icon_image' ),
                    'acfExtraFields'    => $extras,
                ],
                $post_id
            );
            foreach ( $items as &$item ) {
                $item['title']   = wp_kses_post( $item['title'] );
                $item['content'] = wp_kses_post( $item['content'] );
                $item['extras']  = array_map( 'wp_strip_all_tags', $item['extras'] );
            }
            unset( $item );
        }

        return rest_ensure_response(
            [
                'active'    => true,
                'repeaters' => $this->get_repeaters( $post_id ),
                'items'     => $items,
            ]
        );
    }

    /**
     * Repeater fields from field groups that apply to the post
     * (all field groups when no post is given).
     *
     * @param int $post_id
     * @return array
     */
    private function get_repeaters( $post_id ) {
        $groups    = $post_id ? acf_get_field_groups( [ 'post_id' => $post_id ] ) : acf_get_field_groups();
        $repeaters = [];

        foreach ( (array) $groups as $group ) {
            $fields = acf_get_fields( $group );
            foreach ( (array) $fields as $field ) {
                if ( empty( $field['type'] ) || 'repeater' !== $field['type'] ) {
                    continue;
                }
                $sub_fields = [];
                foreach ( (array) ( isset( $field['sub_fields'] ) ? $field['sub_fields'] : [] ) as $sub ) {
                    $sub_fields[] = [
                        'name'  => isset( $sub['name'] ) ? $sub['name'] : '',
                        'label' => isset( $sub['label'] ) ? $sub['label'] : '',
                        'type'  => isset( $sub['type'] ) ? $sub['type'] : '',
                    ];
                }
                $repeaters[] = [
                    'name'       => $field['name'],
                    'label'      => isset( $field['label'] ) ? $field['label'] : $field['name'],
                    'sub_fields' => $sub_fields,
                ];
            }
        }

        return $repeaters;
    }
}
