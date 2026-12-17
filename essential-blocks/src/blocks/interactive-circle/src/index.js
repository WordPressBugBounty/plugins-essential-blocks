/**
 * WordPress dependencies
 */
import { __ } from "@wordpress/i18n";

/**
 * Internal dependencies
 */
import Edit from "./components/edit";
import Save from "./components/save";
import attributes from "./components/attributes";
import deprecated from "./components/deprecated";
import example from "./example";
import metadata from "../block.json";
import "./style.scss";
import { ReactComponent as Icon } from "./icon.svg";
import { ebConditionalRegisterBlockType } from "@essential-blocks/controls";

ebConditionalRegisterBlockType(metadata, {
    icon: Icon,
    attributes,
    keywords: [
        __("interactive circle", "essential-blocks"),
        __("circle", "essential-blocks"),
        __("interactive tabs", "essential-blocks"),
        __("interactive infobox", "essential-blocks"),
        __("semi circle", "essential-blocks"),
        __("eb essential", "essential-blocks"),
    ],
    edit: Edit,
    save: Save,
    example,
    deprecated,
});
