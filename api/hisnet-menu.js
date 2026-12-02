import { fetchHisnetMenuSlots } from "../src/components/campusMenu/hisnetMenu.js";

export default async function handler(request, response) {
    response.setHeader("Cache-Control", "no-store");
    response.setHeader("Content-Type", "application/json; charset=utf-8");

    if (request.method !== "GET") {
        response.statusCode = 405;
        response.setHeader("Allow", "GET");
        response.end(JSON.stringify({ error: "Method not allowed" }));
        return;
    }

    try {
        response.end(JSON.stringify(await fetchHisnetMenuSlots()));
    } catch {
        response.statusCode = 502;
        response.end(JSON.stringify({ error: "HISNet menu unavailable" }));
    }
}
