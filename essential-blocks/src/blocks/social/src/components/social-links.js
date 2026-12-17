import {
    sanitizeURL,
    EBDisplayIconEdit,
    EBDisplayIconSave
} from "@essential-blocks/controls";

export default function socialLinks({ profilesOnly, icnEffect, isEdit = false }) {
    const IconComponent = isEdit ? EBDisplayIconEdit : EBDisplayIconSave;

    return (
        <ul className="eb-socials">
            {profilesOnly.map(({ link, icon, linkOpenNewTab }, index) => (
                <li key={index}>
                    <a
                        className={`${((icon || " ").match(/fa-([\w\-]+)/i) || [
                            " ",
                            " ",
                        ])[1]
                            }-original ${icnEffect || " "}`}
                        href={link === '#' ? '' : sanitizeURL(link)}
                        target={linkOpenNewTab ? "_blank" : "_self"}
                        rel="noopener"
                        aria-label="social link"
                        // In the editor a click selects the block; it must not
                        // load the link inside the editor canvas.
                        onClick={isEdit ? (event) => event.preventDefault() : undefined}
                    >
                        <IconComponent
                            className={`hvr-icon eb-social-icon`}
                            icon={icon}
                        />
                    </a>
                </li>
            ))}
        </ul>
    );
}
