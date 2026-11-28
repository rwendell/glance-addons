// Generated from plugins/equal-columns/src/equal-columns.ts by tsdown. Do not edit.
// plugins/equal-columns/src/equal-columns.ts
const version = "1.0.0";
const STYLE_ID = "glance-equal-columns";
const CLASS = "glance-equal-columns";
const DEFAULT_MIN_WIDTH = 1191;
let initialized = false;
function currentPage() {
	const path = location.pathname.replace(/\/+$/, "");
	return path.slice(path.lastIndexOf("/") + 1) || "home";
}
function markColumns() {
	const columns = document.querySelector(".page-columns");
	if (!columns) return false;
	columns.classList.add(CLASS);
	return true;
}
function apply(config) {
	const pages = config.pages ?? [];
	if (!pages.includes(currentPage())) return;
	const minWidth = typeof config.minWidth === "number" && Number.isFinite(config.minWidth) ? Math.max(0, Math.floor(config.minWidth)) : DEFAULT_MIN_WIDTH;
	if (!document.getElementById(STYLE_ID)) {
		const style = document.createElement("style");
		style.id = STYLE_ID;
		style.textContent = `
@media (min-width: ${minWidth}px) {
    .page-columns.${CLASS} > .page-column-small,
    .page-columns.${CLASS} > .page-column-full {
        flex: 1 1 0;
        width: auto;
        min-width: 0;
    }
}`;
		document.head.append(style);
	}
	if (markColumns()) return;
	const observer = new MutationObserver(() => {
		if (markColumns()) observer.disconnect();
	});
	observer.observe(document.documentElement, {
		childList: true,
		subtree: true
	});
}
function setup(config = {}) {
	if (initialized) return;
	initialized = true;
	if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", () => apply(config), { once: true });
	else apply(config);
}

export { setup as default, version };
