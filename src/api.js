const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

export async function api(path, method = "GET", body) {
    const token = localStorage.getItem("csm-token");

    const res = await fetch(`${API_URL}${path}`, {
        method,
        headers: {
            "Content-Type": "application/json",
            ...(token && { Authorization: `Bearer ${token}` })
        },
        body: body ? JSON.stringify(body) : undefined
    });

    const text = await res.text();
    let data = {};
    if (text) {
        try {
            data = JSON.parse(text);
        } catch {
            data = { message: text };
        }
    }

    if (res.status === 401) {
        localStorage.removeItem("csm-token");
        localStorage.removeItem("csm-user");
        window.dispatchEvent(new Event("csm:unauthorized"));
    }

    if (!res.ok)
        throw new Error(data.message || "Request failed");

    return data;
}
