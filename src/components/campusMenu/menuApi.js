const MENU_URL = "https://smart.handong.edu/api/service/menu";

const cafeterias = [
    {
        key: "haksik",
        name: "학생식당",
        slots: [
            { cornerId: "deundeun", corner: "든든한동", meal: "아침" },
            { cornerId: "deundeun", corner: "든든한동", meal: "점심" },
            { cornerId: "deundeun", corner: "든든한동", meal: "저녁" },
            { cornerId: "hplate", corner: "H:plate" },
            { cornerId: "asian-market", corner: "Asian Market" },
            { cornerId: "hans-deli", corner: "Han’s Deli" },
            { cornerId: "ttaseuhan", corner: "따스한동" },
        ],
    },
    { key: "moms", name: "맘스키친", slots: [{ meal: "아침" }, { meal: "점심" }, { meal: "저녁" }] },
    // HISNet's first Lounge row is the staff-only lunch.
    { key: "hyoam", name: "라운지", slots: [null, { meal: "점심" }, { meal: "저녁" }] },
];

const seoulDate = new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Seoul" });

export function todayInKorea() {
    return seoulDate.format(new Date());
}

function splitMenuOptions(menuText) {
    // The API puts "or" on its own line between meal choices.
    if (typeof menuText !== "string") return [];
    const choices = menuText.split(/^[^\S\r\n]*or[^\S\r\n]*\r?$/im);
    const options = [];

    for (const choice of choices) {
        const dishes = [];
        for (const line of choice.split(/\r?\n/)) {
            const text = line.trim();
            const isOriginLabel = /^[-<\s]*원산지\s*:/.test(text);
            const isSideDishHeading = /^\*\s*오늘의\s*반찬\s*$/.test(text);
            if (!text || text === "-" || isOriginLabel || isSideDishHeading) continue;

            const name = text.replace(/^-\s+/, "").replace(/^\[\s*(.*?)\s*\]$/, "$1").trim();
            if (name) dishes.push(name.normalize("NFC").replace(/\s+/g, " "));
        }

        if (dishes.length > 0) options.push(dishes);
    }

    return options;
}

async function makeDish(cafeteria, slot, name) {
    let dishId = null;
    if (slot) {
        // Match the IDs in the menu archive. The serving date is intentionally omitted.
        const key = [cafeteria.key, slot.cornerId ?? "", name].join("|");
        const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(key));
        dishId = Array.from(new Uint8Array(digest).slice(0, 12), (byte) =>
            byte.toString(16).padStart(2, "0")
        ).join("");
    }

    return {
        dishId,
        name,
        cafeteriaId: cafeteria.key,
        cafeteria: cafeteria.name,
        cornerId: slot?.cornerId ?? null,
        corner: slot?.corner ?? null,
    };
}

function alignMenuRows(rows, namedSlots, slotCount) {
    if (rows.length === slotCount || rows.length === 0) return rows;
    if (namedSlots?.length !== slotCount) return null;

    // The portal only shows today's menu. Match the dishes in order before trusting its slot labels.
    const namedMenus = namedSlots.map(splitMenuOptions);
    const postedRows = rows.filter((options) => options.length > 0);
    const postedNamedMenus = namedMenus.filter((options) => options.length > 0);
    if (JSON.stringify(postedRows) !== JSON.stringify(postedNamedMenus)) return null;

    let nextRow = 0;
    return namedMenus.map((options) => options.length ? postedRows[nextRow++] : []);
}

async function makeSection(cafeteria, slot, namesByOption, index) {
    const options = await Promise.all(namesByOption.map((names) =>
        Promise.all(names.map((name) => makeDish(cafeteria, slot, name))),
    ));
    const label = slot ? [slot.corner, slot.meal].filter(Boolean).join(" · ") : `메뉴 ${index + 1}`;
    return { sourceRow: index + 1, label, options };
}

export async function normalizeMenu(data, namedSlots) {
    if (!cafeterias.some(({ key }) => Array.isArray(data?.[key]))) {
        throw new Error("Unexpected menu response");
    }

    const menu = [];
    for (const cafeteria of cafeterias) {
        const rows = data?.[cafeteria.key];
        const { key, name, slots } = cafeteria;
        if (!Array.isArray(rows)) {
            menu.push({ key, name, sections: [], unavailable: true });
            continue;
        }

        const postedMenus = rows.map((row) => splitMenuOptions(row?.menu_kor));
        const alignedMenus = alignMenuRows(postedMenus, namedSlots?.[key], slots.length);
        const menus = alignedMenus ?? postedMenus;
        const sections = [];
        for (const [index, options] of menus.entries()) {
            const slot = alignedMenus ? slots[index] : null;
            // The first Lounge row may be the staff-only lunch even when the layout is incomplete.
            if (alignedMenus ? !slot : !options.length || slots[index] === null) continue;
            sections.push(await makeSection(cafeteria, slot, options, index));
        }

        menu.push(alignedMenus ? { key, name, sections } : { key, name, sections, unassigned: true });
    }

    return menu;
}

async function fetchBrowserMenuSlots(signal) {
    const response = await fetch("/api/hisnet-menu", { signal });
    if (!response.ok) throw new Error(`Named menu request failed (${response.status})`);
    return response.json();
}

export async function fetchMenu(date, signal, fetchNamedSlots = fetchBrowserMenuSlots) {
    const url = new URL(MENU_URL);
    url.searchParams.set("date", date.replaceAll("-", ""));

    const response = await fetch(url, { signal });
    if (!response.ok) {
        throw new Error(`Menu request failed (${response.status})`);
    }

    const data = await response.json();
    const hasOmittedRows = cafeterias.some(({ key, slots }) => {
        const rows = data?.[key];
        return Array.isArray(rows) && rows.length > 0 && rows.length < slots.length;
    });

    let namedSlots;
    if (hasOmittedRows && date === todayInKorea()) {
        try {
            namedSlots = await fetchNamedSlots(signal);
        } catch (error) {
            if (signal?.aborted) throw error;
        }
    }

    return normalizeMenu(data, namedSlots);
}
