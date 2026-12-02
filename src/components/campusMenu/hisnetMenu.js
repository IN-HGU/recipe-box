const HISNET_MENU_URL = "https://hisnet.handong.edu/login/login.php";

function readMealSlots(html, sectionId) {
    const section = readSection(html, sectionId);
    const cells = section?.matchAll(/<td\s+valign="top"[^<>]*?\btitle="([^"]*)"/gi);
    const menus = Array.from(cells ?? [], ([, title]) => title);
    return menus.length === 3 ? menus : null;
}

function readSection(html, sectionId) {
    const start = html.search(new RegExp(`<tr\\b[^>]*\\bid="tr_box11_${sectionId}"`, "i"));
    if (start === -1) return null;

    // Each menu group is followed by the next identified row in the outer table.
    const section = html.slice(start + 1);
    const end = section.search(/<tr\b[^>]*\bid="tr_box11_\d+"/i);
    return end === -1 ? null : section.slice(0, end);
}

export function parseHisnetMenuSlots(html) {
    const studentMeals = readMealSlots(html, "001");
    // HISNet's 004 tab is an unused legacy corner.
    const corners = ["002", "003", "005", "006"].map((id) => {
        const section = readSection(html, id);
        const cell = section?.match(/<td\s+valign="top"[^>]*>([\s\S]*?)<\/td>/i);
        return cell?.[1].replace(/<br\s*\/?>/gi, "\n").trim();
    });

    return {
        haksik: studentMeals && corners.every((text) => text !== undefined)
            ? [...studentMeals, ...corners]
            : null,
        moms: readMealSlots(html, "2"),
        hyoam: readMealSlots(html, "3"),
    };
}

export async function fetchHisnetMenuSlots(signal) {
    const timeout = AbortSignal.timeout(5000);
    const response = await fetch(HISNET_MENU_URL, {
        signal: signal ? AbortSignal.any([signal, timeout]) : timeout,
    });
    if (!response.ok) throw new Error(`HISNet menu request failed (${response.status})`);

    const html = new TextDecoder("euc-kr").decode(await response.arrayBuffer());
    return parseHisnetMenuSlots(html);
}
