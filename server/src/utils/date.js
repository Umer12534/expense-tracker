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