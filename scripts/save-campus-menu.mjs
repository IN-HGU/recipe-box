import { randomUUID } from "node:crypto";
import { existsSync } from "node:fs";
import { link, mkdir, rm, writeFile } from "node:fs/promises";
import { fetchMenu, todayInKorea } from "../src/components/campusMenu/menuApi.js";
import { fetchHisnetMenuSlots } from "../src/components/campusMenu/hisnetMenu.js";

const date = todayInKorea();
const historyDirectory = new URL("../data/campus-menu-history/", import.meta.url);
const historyFile = new URL(`${date}.json`, historyDirectory);

if (existsSync(historyFile)) {
    console.log(`Campus menu already saved for ${date}.`);
} else {
    const menu = await fetchMenu(date, AbortSignal.timeout(15000), fetchHisnetMenuSlots);
    if (menu.some((cafeteria) => cafeteria.unassigned || cafeteria.unavailable)) {
        throw new Error(`Cannot archive an unverified campus menu for ${date}.`);
    }
    await mkdir(historyDirectory, { recursive: true });

    const temporaryFile = new URL(`.${date}-${randomUUID()}.tmp`, historyDirectory);
    try {
        await writeFile(temporaryFile, JSON.stringify(menu, null, 2) + "\n", { flag: "wx" });
        // Publish the complete JSON without replacing an existing snapshot.
        await link(temporaryFile, historyFile);
        console.log(`Saved campus menu for ${date}.`);
    } catch (error) {
        if (error.code !== "EEXIST") throw error;
        console.log(`Campus menu already saved for ${date}.`);
    } finally {
        await rm(temporaryFile, { force: true });
    }
}
