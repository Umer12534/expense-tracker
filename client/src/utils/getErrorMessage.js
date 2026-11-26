export const getErrorMessage = (error) => {
    const data = error.response?.data;
    if (data?.message) {
        const detail = data.errors?.[0]?.message;
        return detail ? `${data.message}: ${detail}` : data.message;
    }
    if (error.request) return "Cannot reach the server";
    return "Something went wrong";
};