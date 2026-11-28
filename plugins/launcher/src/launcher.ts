/*
 * Launcher for Glance
 *
 * A command-palette search over the dashboard's own links. On first open it
 * reads the content API for each nav page, indexes monitor and bookmark links
 * plus the pages themselves, and opens the selected item.
 *
 * No config. `/` opens the palette; the header button does too.
 */

export const version = "1.0.4";

const STYLE_ID = "glance-launcher-style";
const OVERLAY_ID = "glance-launcher";
const TRIGGER_CLASS = "glance-launcher-trigger";
const ITEM_CLASS = "glance-launcher-item";
const ACTIVE_CLASS = "glance-launcher-item-active";
const MAX_RESULTS = 50;
const SHORTCUT = "/";

interface LauncherItem {
    title: string;
    url: string;
    category: string;
    page: string;
    icon: string;
    kind: "page" | "service";
}

interface LauncherIndex {
    pages: LauncherItem[];
    items: LauncherItem[];
}

interface NavPage {
    title: string;
    href: string;
    slug: string;
}

let initialized = false;
let trigger: HTMLButtonElement | null = null;
let overlay: HTMLDivElement | null = null;
let input: HTMLInputElement | null = null;
let list: HTMLDivElement | null = null;
let empty: HTMLDivElement | null = null;
let activeIndex = 0;
let results: LauncherItem[] = [];
let index: LauncherIndex | null = null;
let indexPromise: Promise<LauncherIndex> | null = null;
let lastFocused: HTMLElement | null = null;

const SEARCH_ICON = `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"></circle><path d="m20 20-3.5-3.5"></path></svg>`;

const PAGE_ICON = `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" aria-hidden="true"><path d="M7 3.5h7.5L19 8v12.5H7z"></path><path d="M14.5 3.5V8H19"></path></svg>`;

const LINK_ICON = `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><path d="M10 14a4.5 4.5 0 0 0 6.4 0l2.1-2.1a4.5 4.5 0 0 0-6.4-6.4l-1.2 1.2"></path><path d="M14 10a4.5 4.5 0 0 0-6.4 0l-2.1 2.1a4.5 4.5 0 0 0 6.4 6.4l1.2-1.2"></path></svg>`;

function pageSlug(href: string): string {
    const url = new URL(href, location.href);
    const parts = url.pathname.replace(/\/+$/, "").split("/").filter(Boolean);
    return parts[parts.length - 1] || "home";
}

function navPages(): NavPage[] {
    const pages: NavPage[] = [];
    const seen = new Set<string>();

    for (const link of document.querySelectorAll<HTMLAnchorElement>(
        ".desktop-navigation a[href]",
    )) {
        const title = link.textContent?.trim() ?? "";

        if (!title || seen.has(link.href)) {
            continue;
        }

        seen.add(link.href);
        pages.push({ title, href: link.href, slug: pageSlug(link.href) });
    }

    return pages;
}

function appBase(): string {
    const first = document.querySelector<HTMLAnchorElement>(
        ".desktop-navigation a[href]",
    );

    if (!first) {
        return "/";
    }

    const path = new URL(first.href, location.href).pathname;
    return path.slice(0, path.lastIndexOf("/") + 1) || "/";
}

async function pageItems(page: NavPage): Promise<LauncherItem[]> {
    const response = await fetch(
        new URL(
            `${appBase()}api/pages/${encodeURIComponent(page.slug)}/content/`,
            location.origin,
        ),
        { credentials: "same-origin" },
    );

    if (!response.ok) {
        throw new Error(`${page.title}: HTTP ${response.status}`);
    }

    const pageDocument = new DOMParser().parseFromString(
        await response.text(),
        "text/html",
    );
    const items: LauncherItem[] = [];

    for (const widget of pageDocument.querySelectorAll<HTMLElement>(".widget")) {
        const category =
            widget.querySelector(".widget-header h2")?.textContent?.trim() ?? "";

        if (widget.classList.contains("widget-type-monitor")) {
            for (const site of widget.querySelectorAll<HTMLElement>(
                ".monitor-site",
            )) {
                const link = site.querySelector<HTMLAnchorElement>("a[href]");

                if (!link) {
                    continue;
                }

                const title = link.textContent?.trim() ?? "";

                if (!title) {
                    continue;
                }

                items.push({
                    title,
                    url: link.href,
                    category,
                    page: page.title,
                    icon:
                        site
                            .querySelector<HTMLImageElement>(
                                "img.monitor-site-icon",
                            )
                            ?.getAttribute("src") ?? "",
                    kind: "service",
                });
            }
        } else if (
            widget.classList.contains("widget-type-bookmarks")
        ) {
            for (const link of widget.querySelectorAll<HTMLAnchorElement>(
                "a[href]",
            )) {
                const title = link.textContent?.trim() ?? "";

                if (!title) {
                    continue;
                }

                items.push({
                    title,
                    url: link.href,
                    category,
                    page: page.title,
                    icon: "",
                    kind: "service",
                });
            }
        }
    }

    return items;
}

async function buildIndex(): Promise<LauncherIndex> {
    const pages = navPages();
    const pageResults: LauncherItem[] = pages.map((page) => ({
        title: page.title,
        url: page.href,
        category: "Page",
        page: page.title,
        icon: "",
        kind: "page",
    }));
    const serviceResults: LauncherItem[] = [];
    const seen = new Set<string>();

    await Promise.allSettled(
        pages.map(async (page) => {
            try {
                for (const item of await pageItems(page)) {
                    if (seen.has(item.url)) {
                        continue;
                    }

                    seen.add(item.url);
                    serviceResults.push(item);
                }
            } catch (error) {
                console.warn(
                    `[GlanceLauncher] Could not index ${page.title}:`,
                    error,
                );
            }
        }),
    );

    serviceResults.sort((a, b) => a.title.localeCompare(b.title));

    return { pages: pageResults, items: serviceResults };
}

function isSubsequence(needle: string, haystack: string): boolean {
    let position = 0;

    for (const character of haystack) {
        if (character === needle[position]) {
            position += 1;
        }

        if (position === needle.length) {
            return true;
        }
    }

    return needle.length === 0;
}

function matchScore(item: LauncherItem, query: string): number {
    const q = query.trim().toLowerCase();

    if (!q) {
        return item.kind === "page" ? 0 : 10;
    }

    const title = item.title.toLowerCase();
    const category = item.category.toLowerCase();
    const page = item.page.toLowerCase();
    const haystack = `${title} ${category} ${page}`;
    const tokens = q.split(/\s+/).filter(Boolean);

    if (
        !tokens.every(
            (token) =>
                haystack.includes(token) || isSubsequence(token, title),
        )
    ) {
        return -1;
    }

    let score = 0;

    if (title === q) {
        score += 100;
    } else if (title.startsWith(q)) {
        score += 80;
    } else if (title.includes(q)) {
        score += 60;
    }

    if (category.startsWith(q)) {
        score += 30;
    } else if (category.includes(q)) {
        score += 15;
    }

    if (page.startsWith(q)) {
        score += 20;
    } else if (page.includes(q)) {
        score += 10;
    }

    for (const token of tokens) {
        if (title.startsWith(token)) {
            score += 8;
        } else if (title.includes(token)) {
            score += 4;
        }
    }

    return score;
}

function ensureIndex(): Promise<LauncherIndex> {
    if (index) {
        return Promise.resolve(index);
    }

    if (!indexPromise) {
        indexPromise = buildIndex()
            .then((value) => {
                index = value;
                return value;
            })
            .catch((error) => {
                console.warn("[GlanceLauncher] Could not build the index:", error);
                index = { pages: [], items: [] };
                return index;
            });
    }

    return indexPromise;
}

function buildIcon(item: LauncherItem): HTMLElement {
    if (item.icon) {
        const image = document.createElement("img");
        image.className = "glance-launcher-icon";
        image.src = item.icon;
        image.alt = "";
        return image;
    }

    const fallback = document.createElement("span");
    fallback.className = "glance-launcher-icon glance-launcher-icon-fallback";
    fallback.innerHTML = item.kind === "page" ? PAGE_ICON : LINK_ICON;
    return fallback;
}

function updateActive(): void {
    if (!list || !input) {
        return;
    }

    for (const row of list.querySelectorAll<HTMLElement>(`.${ITEM_CLASS}`)) {
        const rowIndex = Number(row.dataset.index);
        const active = rowIndex === activeIndex;

        row.classList.toggle(ACTIVE_CLASS, active);
        row.setAttribute("aria-selected", String(active));

        if (active) {
            row.scrollIntoView({ block: "nearest" });
        }
    }

    input.setAttribute(
        "aria-activedescendant",
        results.length ? `glance-launcher-option-${activeIndex}` : "",
    );
}

function render(): void {
    if (!input || !list || !empty) {
        return;
    }

    if (!index) {
        empty.hidden = false;
        empty.textContent = "Loading links…";
        return;
    }

    const query = input.value.trim();
    const listElement = list;
    const scored = [...index.pages, ...index.items]
        .map((item) => ({ item, score: matchScore(item, query) }))
        .filter((entry) => entry.score >= 0)
        .sort((a, b) => b.score - a.score)
        .slice(0, MAX_RESULTS);

    results = scored.map((entry) => entry.item);

    if (activeIndex >= results.length) {
        activeIndex = Math.max(0, results.length - 1);
    }

    listElement.replaceChildren();
    empty.hidden = results.length > 0;

    if (!results.length) {
        empty.textContent = query
            ? `No matches for “${query}”. Try a service or page name.`
            : "No links found.";
    }

    results.forEach((item, itemIndex) => {
        const row = document.createElement("div");
        row.className = `${ITEM_CLASS}${
            itemIndex === activeIndex ? ` ${ACTIVE_CLASS}` : ""
        }`;
        row.id = `glance-launcher-option-${itemIndex}`;
        row.dataset.index = String(itemIndex);
        row.setAttribute("role", "option");
        row.setAttribute("aria-selected", String(itemIndex === activeIndex));

        const body = document.createElement("div");
        body.className = "glance-launcher-body";

        const title = document.createElement("span");
        title.className = "glance-launcher-title";
        title.textContent = item.title;

        const meta = document.createElement("span");
        meta.className = "glance-launcher-meta";
        meta.textContent =
            item.kind === "page"
                ? "Page"
                : item.category
                  ? `${item.page} › ${item.category}`
                  : item.page;

        body.append(title, meta);
        row.append(buildIcon(item), body);

        row.addEventListener("click", (event) => openItem(item, event));
        row.addEventListener("mouseenter", () => {
            activeIndex = itemIndex;
            updateActive();
        });

        listElement.append(row);
    });

    input.setAttribute("aria-expanded", String(!overlay?.hidden));
    input.setAttribute(
        "aria-activedescendant",
        results.length ? `glance-launcher-option-${activeIndex}` : "",
    );
}

function openItem(item: LauncherItem, event: Event): void {
    const newTab =
        event instanceof MouseEvent || event instanceof KeyboardEvent
            ? event.metaKey || event.ctrlKey
            : false;

    closeLauncher();

    if (newTab) {
        window.open(item.url, "_blank", "noopener,noreferrer");
    } else {
        window.location.assign(item.url);
    }
}

function openLauncher(): void {
    if (!overlay || !input) {
        return;
    }

    lastFocused =
        document.activeElement instanceof HTMLElement
            ? document.activeElement
            : null;

    overlay.hidden = false;
    document.documentElement.classList.add("glance-launcher-open");
    trigger?.setAttribute("aria-expanded", "true");
    input.value = "";
    activeIndex = 0;
    results = [];
    list?.replaceChildren();

    if (empty) {
        empty.hidden = false;
        empty.textContent = "Loading links…";
    }

    input.focus();
    input.setAttribute("aria-expanded", "true");
    ensureIndex().then(() => {
        if (!overlay?.hidden) {
            render();
        }
    });
}

function closeLauncher(): void {
    if (!overlay) {
        return;
    }

    overlay.hidden = true;
    document.documentElement.classList.remove("glance-launcher-open");
    trigger?.setAttribute("aria-expanded", "false");
    input?.setAttribute("aria-expanded", "false");

    if (lastFocused) {
        lastFocused.focus();
    } else {
        trigger?.focus();
    }

    lastFocused = null;
}

function handleKeydown(event: KeyboardEvent): void {
    if (!overlay) {
        return;
    }

    if (overlay.hidden) {
        if (
            event.key === SHORTCUT &&
            !event.metaKey &&
            !event.ctrlKey &&
            !event.altKey
        ) {
            const target = event.target;

            if (
                target instanceof HTMLElement &&
                (target.isContentEditable ||
                    /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName))
            ) {
                return;
            }

            event.preventDefault();
            openLauncher();
        }

        return;
    }

    if (event.key === "Escape") {
        event.preventDefault();
        closeLauncher();
        return;
    }

    if (event.key === "Tab") {
        event.preventDefault();
        input?.focus();
        return;
    }

    if (event.key === "ArrowDown") {
        event.preventDefault();

        if (results.length) {
            activeIndex = (activeIndex + 1) % results.length;
            updateActive();
        }

        return;
    }

    if (event.key === "ArrowUp") {
        event.preventDefault();

        if (results.length) {
            activeIndex =
                (activeIndex - 1 + results.length) % results.length;
            updateActive();
        }

        return;
    }

    if (event.key === "Enter") {
        event.preventDefault();
        const item = results[activeIndex];

        if (item) {
            openItem(item, event);
        }
    }
}

function injectStyles(): void {
    if (document.getElementById(STYLE_ID)) {
        return;
    }

    const style = document.createElement("style");
    style.id = STYLE_ID;
    style.textContent = `
.glance-launcher-trigger {
    display: inline-flex;
    align-items: center;
    gap: 0.4rem;
    padding: 0.35rem 0.5rem;
    border: 0;
    border-radius: 6px;
    background: none;
    color: var(--color-text-subdue);
    cursor: pointer;
    font: inherit;
}
.glance-launcher-trigger:hover {
    color: var(--color-text-base);
}
.glance-launcher-trigger:focus-visible {
    outline: 2px solid var(--color-primary);
    outline-offset: 2px;
}

.glance-launcher-overlay {
    position: fixed;
    inset: 0;
    z-index: 1000;
    display: flex;
    align-items: flex-start;
    justify-content: center;
    padding: 10vh 1rem 1rem;
    background: hsl(0 0% 0% / 0.55);
    backdrop-filter: blur(2px);
}
.glance-launcher-overlay[hidden] {
    display: none;
}
html.glance-launcher-open {
    overflow: hidden;
}

.glance-launcher-panel {
    display: flex;
    flex-direction: column;
    width: min(52rem, 100%);
    max-height: min(70vh, 46rem);
    overflow: hidden;
    border: 1px solid var(--color-widget-content-border);
    border-radius: 12px;
    background: var(--color-widget-background);
    box-shadow: 0 24px 60px hsl(0 0% 0% / 0.3);
    color: var(--color-text-base);
}

.glance-launcher-input {
    width: 100%;
    padding: 1.15rem 1.3rem;
    border: 0;
    border-bottom: 1px solid var(--color-separator);
    background: transparent;
    color: inherit;
    font: inherit;
    font-size: 1.5rem;
    outline: none;
}
.glance-launcher-input::placeholder {
    color: var(--color-text-subdue);
}

.glance-launcher-list {
    flex: 1;
    min-height: 0;
    overflow-y: auto;
    padding: 0.35rem;
}

.glance-launcher-item {
    display: flex;
    gap: 0.9rem;
    align-items: center;
    padding: 0.7rem 0.85rem;
    border-radius: 8px;
    cursor: pointer;
}
.glance-launcher-item-active {
    background: color-mix(in srgb, var(--color-primary) 18%, transparent);
}

.glance-launcher-icon {
    flex-shrink: 0;
    width: 2.4rem;
    height: 2.4rem;
    object-fit: contain;
}
.glance-launcher-icon-fallback {
    display: grid;
    place-items: center;
    color: var(--color-text-subdue);
}

.glance-launcher-body {
    display: flex;
    flex-direction: column;
    gap: 0.1rem;
    min-width: 0;
}
.glance-launcher-title {
    overflow: hidden;
    color: var(--color-text-base);
    font-size: 1.5rem;
    text-overflow: ellipsis;
    white-space: nowrap;
}
.glance-launcher-meta {
    overflow: hidden;
    color: var(--color-text-subdue);
    font-size: 1.3rem;
    text-overflow: ellipsis;
    white-space: nowrap;
}

.glance-launcher-empty {
    padding: 1.6rem 1rem;
    color: var(--color-text-subdue);
    font-size: 1.2rem;
    text-align: center;
}

.glance-launcher-footer {
    display: flex;
    flex-wrap: wrap;
    gap: 1rem;
    padding: 0.55rem 0.9rem;
    border-top: 1px solid var(--color-separator);
    color: var(--color-text-subdue);
    font-size: 0.9rem;
}
.glance-launcher-footer kbd {
    padding: 0 0.28rem;
    border: 1px solid var(--color-widget-content-border);
    border-radius: 4px;
    font: inherit;
    line-height: 1.5;
}

@media (max-width: 640px) {
    .glance-launcher-trigger-label {
        display: none;
    }
    .glance-launcher-overlay {
        padding-top: 6vh;
    }
}

@media (prefers-reduced-motion: no-preference) {
    .glance-launcher-panel {
        animation: glance-launcher-in 120ms ease-out;
    }
}
@keyframes glance-launcher-in {
    from {
        opacity: 0;
        transform: translateY(-6px) scale(0.99);
    }
    to {
        opacity: 1;
        transform: translateY(0) scale(1);
    }
}
`;
    document.head.append(style);
}

function buildOverlay(): void {
    if (overlay || !document.body) {
        return;
    }

    overlay = document.createElement("div");
    overlay.id = OVERLAY_ID;
    overlay.className = "glance-launcher-overlay";
    overlay.hidden = true;
    overlay.setAttribute("role", "dialog");
    overlay.setAttribute("aria-modal", "true");
    overlay.setAttribute("aria-label", "Search services and pages");
    overlay.innerHTML = `
<div class="glance-launcher-panel">
    <input class="glance-launcher-input" type="text" placeholder="Search services and pages" autocomplete="off" spellcheck="false" role="combobox" aria-label="Search services and pages" aria-expanded="false" aria-autocomplete="list" aria-controls="glance-launcher-list">
    <div class="glance-launcher-list" id="glance-launcher-list" role="listbox" aria-label="Results"></div>
    <div class="glance-launcher-empty" role="status"></div>
    <div class="glance-launcher-footer">
        <span><kbd>↑</kbd> <kbd>↓</kbd> navigate</span>
        <span><kbd>↵</kbd> open</span>
        <span><kbd>esc</kbd> close</span>
    </div>
</div>`;

    document.body.append(overlay);

    input = overlay.querySelector<HTMLInputElement>(".glance-launcher-input");
    list = overlay.querySelector<HTMLDivElement>(".glance-launcher-list");
    empty = overlay.querySelector<HTMLDivElement>(".glance-launcher-empty");

    input?.addEventListener("input", () => {
        activeIndex = 0;
        render();
    });

    overlay.addEventListener("click", (event) => {
        if (event.target === overlay) {
            closeLauncher();
        }
    });
}

function buildTrigger(): boolean {
    const header = document.querySelector<HTMLElement>(".header");

    if (!header) {
        return false;
    }

    if (trigger) {
        return true;
    }

    const button = document.createElement("button");
    button.type = "button";
    button.className = TRIGGER_CLASS;
    button.setAttribute("aria-label", "Search services and pages");
    button.setAttribute("aria-haspopup", "dialog");
    button.setAttribute("aria-expanded", "false");
    button.title = "Search services and pages (/)";
    button.innerHTML = `${SEARCH_ICON}<span class="glance-launcher-trigger-label">Search</span>`;
    button.addEventListener("click", openLauncher);

    const themePicker = header.querySelector<HTMLElement>(".theme-picker");

    if (themePicker) {
        themePicker.before(button);
    } else {
        header.append(button);
    }

    trigger = button;
    return true;
}

function mount(): void {
    injectStyles();
    buildOverlay();

    if (!buildTrigger()) {
        const observer = new MutationObserver(() => {
            if (buildTrigger()) {
                observer.disconnect();
            }
        });

        observer.observe(document.documentElement, {
            childList: true,
            subtree: true,
        });
    }

    document.addEventListener("keydown", handleKeydown);
}

function setup(): void {
    if (initialized) {
        return;
    }

    initialized = true;

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", mount, { once: true });
    } else {
        mount();
    }
}

export default setup;
