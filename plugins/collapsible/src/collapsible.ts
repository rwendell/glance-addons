/*
 * Collapsible widgets for Glance
 *
 * Widgets with the `glance-collapsible` CSS class start collapsed because the
 * CSS addon hides their content before first paint. This plugin adds the
 * toggle button and remembers the state per page and widget title.
 *
 * Load both `collapsible-css` and `collapsible` in plugins.json.
 */

export const version = "1.0.0";

const WIDGET_CLASS = "glance-collapsible";
const EXPANDED_CLASS = "glance-expanded";
const READY_ATTR = "data-glance-collapsible";
const BUTTON_CLASS = "glance-collapsible-toggle";
const STORAGE_PREFIX = "glance-collapsible:";

let initialized = false;

function storageKey(title: string): string {
    return `${STORAGE_PREFIX}${location.pathname}:${title}`;
}

function readExpanded(title: string): boolean {
    try {
        return localStorage.getItem(storageKey(title)) === "1";
    } catch {
        return false;
    }
}

function writeExpanded(title: string, expanded: boolean): void {
    try {
        localStorage.setItem(storageKey(title), expanded ? "1" : "0");
    } catch {
        // localStorage can be unavailable in private browsing modes.
    }
}

function setExpanded(
    widget: HTMLElement,
    button: HTMLButtonElement,
    title: string,
    expanded: boolean,
): void {
    widget.classList.toggle(EXPANDED_CLASS, expanded);
    button.setAttribute("aria-expanded", String(expanded));
    button.textContent = expanded ? "▾" : "▸";
    writeExpanded(title, expanded);
}

function setupWidget(widget: HTMLElement): void {
    if (widget.hasAttribute(READY_ATTR)) {
        return;
    }

    widget.setAttribute(READY_ATTR, "");

    const header = widget.querySelector<HTMLElement>(".widget-header");
    const title = header?.querySelector("h2")?.textContent?.trim() ?? "";
    const expanded = readExpanded(title);

    widget.classList.toggle(EXPANDED_CLASS, expanded);

    const button = document.createElement("button");
    button.type = "button";
    button.className = BUTTON_CLASS;
    button.setAttribute("aria-label", `Toggle ${title || "widget"}`);
    button.setAttribute("aria-expanded", String(expanded));
    button.textContent = expanded ? "▾" : "▸";
    button.addEventListener("click", () => {
        setExpanded(
            widget,
            button,
            title,
            !widget.classList.contains(EXPANDED_CLASS),
        );
    });

    header?.append(button);
}

function scan(): void {
    for (const widget of document.querySelectorAll<HTMLElement>(
        `.widget.${WIDGET_CLASS}`,
    )) {
        setupWidget(widget);
    }
}

function setup(): void {
    if (initialized) {
        return;
    }

    initialized = true;

    const style = document.createElement("style");
    style.textContent = `
.${BUTTON_CLASS} {
    margin-inline-start: auto;
    border: 0;
    background: none;
    color: var(--color-text-subdue);
    cursor: pointer;
    font: inherit;
    line-height: 1;
    padding: 0 0.25rem;
}
.${BUTTON_CLASS}:hover,
.${BUTTON_CLASS}:focus-visible {
    color: var(--color-text-base);
}`;
    document.head.append(style);

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", scan, { once: true });
    } else {
        scan();
    }

    new MutationObserver(scan).observe(document.documentElement, {
        childList: true,
        subtree: true,
    });
}

export default setup;
