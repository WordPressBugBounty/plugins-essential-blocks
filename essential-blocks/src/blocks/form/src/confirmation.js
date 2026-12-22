/**
 * Form confirmation message and redirect shown after a submit.
 */

export function addValidationMessage(wrapper, data, isSuccess, defaultMessage = true) {
    wrapper.classList.add("show");
    const confirmationType = wrapper.getAttribute("data-confirmation-type");
    // The server prints these already checked and fully encoded (see
    // Blocks\Form::render_callback); they are cleaned again before display.
    const successMessage = wrapper.getAttribute("data-success");
    const errorMessage = wrapper.getAttribute("data-error");

    if (isSuccess && confirmationType === "redirect") {
        window.location.replace(
            getSafeRedirectUrl(wrapper.getAttribute("data-redirect-url")) || "/"
        );
    }

    const success = "success";
    const error = "error";

    if (!data || data.length === 0) {
        wrapper.classList.remove("show", success, error);
    }

    if (isSuccess) {
        wrapper.classList.remove(error);
        wrapper.classList.add(success);
    }

    if (!isSuccess) {
        wrapper.classList.remove(success);
        wrapper.classList.add(error);
    }

    if (defaultMessage) {
        showMessage(wrapper, isSuccess ? successMessage : errorMessage);
    } else {
        // Reply text from the submit request: text only, entities decoded.
        wrapper.textContent = parseInert(data).textContent;
    }
}

// Elements a confirmation message never needs.
const DROPPED_ELEMENTS =
    "script,style,iframe,frame,frameset,object,embed,applet,link,meta,base," +
    "form,input,button,select,textarea,svg,math,template,noscript";

const URL_ATTRIBUTES = ["href", "src", "action", "formaction", "xlink:href", "srcset", "poster", "background"];

/**
 * Parse markup in an inert <template>: nothing in it loads or runs.
 *
 * @param {string|null} markup
 * @return {DocumentFragment}
 */
function parseInert(markup) {
    const template = document.createElement("template");
    template.innerHTML = String(markup ?? "");
    return template.content;
}

/**
 * Whether a URL attribute is a fragment, relative, http(s), mailto or tel.
 *
 * @param {string} value
 * @return {boolean}
 */
function isSafeUrl(value) {
    // Browsers ignore whitespace and control characters inside the scheme.
    const url = String(value).replace(/[\u0000-\u0020\u007f]+/g, "");
    const match = url.match(/^([a-z][a-z0-9+.-]*):/i);
    return !match || ["http", "https", "mailto", "tel"].includes(match[1].toLowerCase());
}

/**
 * Show the configured message with its formatting, minus event handlers,
 * active elements and script links.
 *
 * @param {HTMLElement} wrapper
 * @param {string|null} markup
 */
function showMessage(wrapper, markup) {
    const content = parseInert(markup);
    content.querySelectorAll(DROPPED_ELEMENTS).forEach((el) => el.remove());
    content.querySelectorAll("*").forEach((el) => {
        Array.from(el.attributes).forEach((attr) => {
            const name = attr.name.toLowerCase();
            if (
                name.startsWith("on") ||
                name === "srcdoc" ||
                (URL_ATTRIBUTES.includes(name) && !isSafeUrl(attr.value))
            ) {
                el.removeAttribute(attr.name);
            }
        });
    });
    wrapper.textContent = "";
    wrapper.appendChild(document.importNode(content, true));
}

/**
 * Only redirect to http(s) URLs; relative paths resolve against this page.
 *
 * @param {string|null} raw - The data-redirect-url value
 * @return {string} - Absolute URL, or '' when there is nothing safe to follow
 */
function getSafeRedirectUrl(raw) {
    const value = (raw || "").trim();
    if (!value) {
        return "";
    }
    try {
        const url = new URL(value, window.location.href);
        return url.protocol === "http:" || url.protocol === "https:" ? url.href : "";
    } catch (e) {
        return "";
    }
}
