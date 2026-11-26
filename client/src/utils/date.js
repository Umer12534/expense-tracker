// today in Pakistan time as "YYYY-MM-DD"
export const todayString = () =>
    new Intl.DateTimeFormat("en-CA", {
        timeZone: "Asia/Karachi",
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
    }).format(new Date());

// "2026-11-26" -> "26 Nov 2026"
export const formatDate = (text) =>
    new Date(`${text}T00:00:00Z`).toLocaleDateString("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric",
        timeZone: "UTC",
    });

    // "2026-11-26" -> "26 Nov"
export const formatShort = (text) =>
    new Date(`${text}T00:00:00Z`).toLocaleDateString("en-GB", {
        day: "numeric",
        month: "short",
        timeZone: "UTC",
    });

// "2026-11-01" -> "Nov 2026"
export const formatMonth = (text) =>
    new Date(`${text}T00:00:00Z`).toLocaleDateString("en-GB", {
        month: "short",
        year: "numeric",
        timeZone: "UTC",
    });