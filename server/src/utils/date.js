const TZ = "Asia/Karachi";

// today in Pakistan time as "YYYY-MM-DD"
export const todayString = () =>
    new Intl.DateTimeFormat("en-CA", {
        timeZone: TZ,
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
    }).format(new Date());

// "2026-11-26" -> midnight UTC of that day (how the database stores it)
export const dateToUTC = (text) => new Date(`${text}T00:00:00.000Z`);

export const utcToDateString = (date) => date.toISOString().slice(0, 10);

export const isRealDate = (text) => {
    const d = new Date(`${text}T00:00:00.000Z`);
    return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === text;
};

export const addDays = (text, n) => {
    const d = dateToUTC(text);
    d.setUTCDate(d.getUTCDate() + n);
    return utcToDateString(d);
};

// Monday of the week that contains this date
export const weekStart = (text) => {
    const day = dateToUTC(text).getUTCDay(); // 0 = Sunday
    return addDays(text, -((day + 6) % 7));
};
export const weekEnd = (text) => addDays(weekStart(text), 6);

export const monthStart = (text) => `${text.slice(0, 7)}-01`;

export const addMonths = (text, n) => {
    const [y, m] = text.split("-").map(Number);
    return utcToDateString(new Date(Date.UTC(y, m - 1 + n, 1)));
};

export const monthEnd = (text) => addDays(addMonths(monthStart(text), 1), -1);