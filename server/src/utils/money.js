// "150.5" -> 15050 (string maths, so no decimal errors)
export const toPaisa = (text) => {
    const [rupees, paisa = ""] = text.split(".");
    return Number(rupees) * 100 + Number(paisa.padEnd(2, "0"));
};