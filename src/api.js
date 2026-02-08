export const API_BASE = import.meta.env.VITE_API_URL;

export async function login(email, password) {
    const res = await fetch(`${API_BASE}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
    });

    if (!res.ok) {
        const msg = await res.text();
        throw new Error(msg || "Login failed");
    }
    return res.json();
}

export async function fetchReports({ role, branchId, filterBranchId }) {
    const url = new URL(`${API_BASE}/reports`);
    if (filterBranchId) url.searchParams.set("branchId", String(filterBranchId));

    const res = await fetch(url.toString(), {
        headers: {
            "x-role": role,
            ...(branchId ? { "x-branch-id": String(branchId) } : {}),
        },
    });

    if (!res.ok) {
        const msg = await res.text();
        throw new Error(msg || "Failed to fetch reports");
    }
    return res.json();
}

export async function createReport({ role, branchId, title, amount, reportBranchId }) {
    const res = await fetch(`${API_BASE}/reports`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            "x-role": role,
            ...(branchId ? { "x-branch-id": String(branchId) } : {}),
        },
        body: JSON.stringify({
            title,
            amount: Number(amount),
            // Head office can choose a branch; branch users can send nothing (backend will force)
            ...(reportBranchId ? { branchId: Number(reportBranchId) } : {}),
        }),
    });

    if (!res.ok) {
        const msg = await res.text();
        throw new Error(msg || "Failed to create report");
    }

    return res.json();
}

