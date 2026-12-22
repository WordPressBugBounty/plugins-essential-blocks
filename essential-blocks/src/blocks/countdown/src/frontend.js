/**
 * WordPress dependencies
 */
import domReady from '@wordpress/dom-ready';

/**
 * Internal dependencies
 */
import {
    createEvergreenTimer,
    formatDigit,
    getSafeRedirectUrl,
    getSecondsLeft,
    splitTime,
} from './helpers/countdown';

domReady(function () {
    ebRunCountDown();
});

// Runs the block's "On Expire" action once the countdown has ended for good.
// Blocks saved without an action have no data-expire-action and keep
// showing 00.
function runExpireAction(element) {
    const action = element.getAttribute("data-expire-action");

    if ("message" === action) {
        const message = element.parentElement
            ? element.parentElement.querySelector(".eb-cd-expire-message")
            : null;
        if (message) {
            element.style.display = "none";
            message.hidden = false;
        }
    } else if ("hide" === action) {
        const block =
            element.closest(".wp-block-essential-blocks-countdown") ||
            element.closest(".eb-parent-wrapper");
        if (block) {
            block.style.display = "none";
        }
    } else if ("redirect" === action) {
        const current = window.location.href;
        const url = getSafeRedirectUrl(
            element.getAttribute("data-expire-redirect"),
            current
        );
        // Never reload the same page: it would expire and redirect again.
        if (url && url.split("#")[0] !== current.split("#")[0]) {
            window.location.assign(url);
        }
    }
}

// Calls `tick` now and every second while it returns true, then runs the
// expire action.
function runTimer(element, tick) {
    if (!tick()) {
        runExpireAction(element);
        return;
    }
    const intervalId = setInterval(() => {
        if (!tick()) {
            clearInterval(intervalId);
            runExpireAction(element);
        }
    }, 1000);
}

function ebRunCountDown() {
    const countdowns = document.querySelectorAll(".eb-cd-wrapper > .eb-cd-inner");

    // Return if there is no countdown block
    if (!countdowns) return;

    for (let i = 0; i < countdowns.length; i++) {
        const element = countdowns[i];

        const fakeElement = { textContent: "3e" };

        const daySpan =
            element.querySelector(".cd-box-day > .eb-cd-digit") || fakeElement;
        const hourSpan =
            element.querySelector(".cd-box-hour > .eb-cd-digit") || fakeElement;
        const minuteSpan =
            element.querySelector(".cd-box-minute > .eb-cd-digit") || fakeElement;
        const secondSpan =
            element.querySelector(".cd-box-second > .eb-cd-digit") || fakeElement;

        // Hidden boxes are not in the markup; their time goes to the next
        // visible unit.
        const visible = {
            showDays: daySpan !== fakeElement,
            showHours: hourSpan !== fakeElement,
            showMinutes: minuteSpan !== fakeElement,
        };

        const blockId = element.getAttribute("blockId");
        const evergreenTimer = element.getAttribute("data-is-evergreen-time");

        // Renders the time left; returns false (and shows 00) once it has ended.
        const showTime = (deadlineTimeStamp) => {
            const secondsLeft = getSecondsLeft(deadlineTimeStamp, Date.now());
            const { days, hours, minutes, seconds } = splitTime(
                secondsLeft,
                visible
            );

            daySpan.textContent = formatDigit(days);
            hourSpan.textContent = formatDigit(hours);
            minuteSpan.textContent = formatDigit(minutes);
            secondSpan.textContent = formatDigit(seconds);

            return secondsLeft >= 0;
        };

        if ("true" === evergreenTimer) {
            const timer = createEvergreenTimer({
                storage: window.localStorage,
                keyPrefix: blockId,
                hours: element.getAttribute("data-evergreen-time-hours"),
                minutes: element.getAttribute("data-evergreen-time-minutes"),
                isRecurring:
                    "false" !== element.getAttribute("data-evergreen-recurring"),
                restartAfter: element.getAttribute(
                    "data-evergreen-restart-time"
                ),
                // 0 / empty means no final deadline was set.
                hardDeadline: element.getAttribute(
                    "data-evergreen-deadline-time"
                ),
            });

            // getEnd() restarts a recurring round when due, on load and on
            // every tick, so the timer restarts without a page reload. A
            // recurring timer only ends after its final end date.
            runTimer(
                element,
                () => showTime(timer.getEnd()) || !timer.isFinished()
            );
        }
        if (null == evergreenTimer || "false" == evergreenTimer) {
            const deadlineTimeStamp =
                parseInt(element.getAttribute("data-deadline-time"), 10) || 0;

            runTimer(element, () => showTime(deadlineTimeStamp));
        }
    }
}

window.ebRunCountDown = ebRunCountDown;
