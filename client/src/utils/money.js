const formatter = new Intl.NumberFormat("en-PK", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
});

export const formatRs = (amount) => `Rs. ${formatter.format(amount ?? 0)}`;