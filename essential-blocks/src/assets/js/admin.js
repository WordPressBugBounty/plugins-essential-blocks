document.addEventListener('DOMContentLoaded', function () {
    const promotionCloseBtn = document.querySelector(".eb-admin-promotion-close");
    if (!promotionCloseBtn || typeof EssentialBlocksLocalize === "undefined") {
        return;
    }

    promotionCloseBtn.addEventListener("click", function (event) {
        event.preventDefault();
        if (promotionCloseBtn.disabled) {
            return;
        }
        // Recorded before disabling: a disabled button drops focus to <body>.
        const wrapAtClick = document.getElementById('eb-admin-promotion-message');
        const focusWasInBanner = !!wrapAtClick && wrapAtClick.contains(document.activeElement);
        promotionCloseBtn.disabled = true;
        promotionCloseBtn.setAttribute("aria-busy", "true");

        let data = new FormData();
        data.append("action", "eb_admin_promotion");
        data.append("admin_nonce", EssentialBlocksLocalize.admin_nonce);

        const restore = () => {
            promotionCloseBtn.disabled = false;
            promotionCloseBtn.removeAttribute("aria-busy");
        };

        fetch(EssentialBlocksLocalize.ajax_url, {
            method: "POST",
            body: data,
        }) // wrapped
            .then((res) => res.text())
            .then((text) => {
                let res = null;
                try {
                    res = JSON.parse(text);
                } catch (e) {
                    res = null;
                }
                if (!res || !res.success) {
                    restore();
                    console.log(text);
                    return;
                }

                let promotionWrap = document.getElementById('eb-admin-promotion-message');
                if (promotionWrap) {
                    const hadFocus =
                        focusWasInBanner ||
                        promotionWrap.contains(document.activeElement) ||
                        document.activeElement === document.body;
                    promotionWrap.remove();
                    // Never leave focus on <body>: move it to the page heading.
                    if (hadFocus) {
                        const main = document.getElementById("eb-dash-main");
                        const heading = main && main.querySelector("h1");
                        const target = heading || main;
                        if (target) {
                            if (!target.hasAttribute("tabindex")) {
                                target.setAttribute("tabindex", "-1");
                            }
                            target.focus({ preventScroll: true });
                        }
                    }
                }
            })
            .catch((err) => {
                restore();
                console.log(err);
            });
    });
})
