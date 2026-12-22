/**
 * WordPress dependencies
 */
import { __ } from "@wordpress/i18n";
import { useEffect, useState } from "@wordpress/element";
import { applyFilters } from "@wordpress/hooks";

export default function DynamicImageHandler(props) {
    const {
        src,
        alt,
        className
    } = props

    const [content, setContent] = useState("")

    useEffect(() => {
        applyFilters(
            'essential_blocks_dynamic_image_handle',
            content,
            setContent,
            src,
            alt || '',
            className || ''
        )
        setContent(
            <div>
                <img src={src} alt={alt} />
            </div>
        );
    }, [src, alt, className])

    return content
}

