// Generated from plugins/collapsible/src/collapsible.ts by tsdown. Do not edit.
// plugins/collapsible/src/collapsible.ts
const version = "1.0.0";
const WIDGET_CLASS = "glance-collapsible";
const EXPANDED_CLASS = "glance-expanded";
const READY_ATTR = "data-glance-collapsible";
const BUTTON_CLASS = "glance-collapsible-toggle";
const STORAGE_PREFIX = "glance-collapsible:";
let initialized = false;
function storageKey(title) {
	return `${STORAGE_PREFIX}${location.pathname}:${title}`;
}
function readExpanded(title) {
	try {
		return localStorage.getItem(storageKey(title)) === "1";
	} catch {
		return false;
	}
}
function writeExpanded(title, expanded) {
	try {
		localStorage.setItem(storageKey(title), expanded ? "1" : "0");
	} catch {}
}
function setExpanded(widget, button, title, expanded) {
	widget.classList.toggle(EXPANDED_CLASS, expanded);
	button.setAttribute("aria-expanded", String(expanded));
	button.textContent = expanded ? "▾" : "▸";
	writeExpanded(title, expanded);
}
function setupWidget(widget) {
	if (widget.hasAttribute(READY_ATTR)) return;
	widget.setAttribute(READY_ATTR, "");
	const header = widget.querySelector(".widget-header");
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
		setExpanded(widget, button, title, !widget.classList.contains(EXPANDED_CLASS));
	});
	header?.append(button);
}
function scan() {
	for (const widget of document.querySelectorAll(`.widget.${WIDGET_CLASS}`)) setupWidget(widget);
}
function setup() {
	if (initialized) return;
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
	if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", scan, { once: true });
	else scan();
	new MutationObserver(scan).observe(document.documentElement, {
		childList: true,
		subtree: true
	});
}

export { setup as default, version };
