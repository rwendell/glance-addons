/*
 * Equal Columns for Glance
 *
 * Glance requires at least one full column, so pages that want three equal
 * columns cannot express that in YAML. This plugin marks the page column
 * container on the configured pages and a scoped media query shares the
 * width equally on desktop. Below the breakpoint Glance's stacked mobile
 * layout is left alone.
 *
 * Config:
 *   { "pages": ["homelab"], "minWidth": 1191 }
 */

export interface EqualColumnsConfig {
    pages?: string[];
    minWidth?: number;
}

export const version = "1.0.0";

const STYLE_ID = "glance-equal-columns";
const CLASS = "glance-equal-columns";
const DEFAULT_MIN_WIDTH = 1191;

let initialized = false;

function currentPage(): string {
    const path = location.pathname.replace(/\/+$/, "");
    return path.slice(path.lastIndexOf("/") + 1) || "home";
}

function markColumns(): boolean {
    const columns = document.querySelector<HTMLElement>(".page-columns");

    if (!columns) {
        return false;
    }

    columns.classList.add(CLASS);
    return true;
}

function apply(config: EqualColumnsConfig): void {
    const pages = config.pages ?? [];

    if (!pages.includes(currentPage())) {
        return;
    }

    const minWidth =
        typeof config.minWidth === "number" &&
        Number.isFinite(config.minWidth)
            ? Math.max(0, Math.floor(config.minWidth))
            : DEFAULT_MIN_WIDTH;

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

    if (markColumns()) {
        return;
    }

    const observer = new MutationObserver(() => {
        if (markColumns()) {
            observer.disconnect();
        }
    });

    observer.observe(document.documentElement, {
        childList: true,
        subtree: true,
    });
}

function setup(config: EqualColumnsConfig = {}): void {
    if (initialized) {
        return;
    }

    initialized = true;

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", () => apply(config), {
            once: true,
        });
    } else {
        apply(config);
    }
}

export default setup;
