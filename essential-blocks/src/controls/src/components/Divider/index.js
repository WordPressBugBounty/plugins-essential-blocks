/**
 * WordPress dependencies
 */
import { __experimentalDivider as CoreDivider } from "@wordpress/components";

/**
 * Inspector separator.
 *
 * WordPress 7.2 deprecates core's __experimentalDivider (a notice on every
 * render) and 7.4 removes it. Before 7.2 keep core's component; from 7.2, or
 * once the export is gone, render the same markup core renders, styled by
 * `.eb-divider` in backend.scss. The `components-divider` class stays so
 * existing `hr.components-divider` overrides keep applying.
 *
 * @param {Object} props           Props passed through to the divider.
 * @param {string} props.className Extra class names.
 */
const Divider = ({ className, ...props }) => {
    const wpVersion = parseFloat(window.EssentialBlocksLocalize?.eb_wp_version);

    if (CoreDivider && wpVersion < 7.2) {
        return <CoreDivider className={className} {...props} />;
    }

    return (
        <hr
            aria-orientation="horizontal"
            {...props}
            className={["components-divider", "eb-divider", className].filter(Boolean).join(" ")}
        />
    );
};

export default Divider;
