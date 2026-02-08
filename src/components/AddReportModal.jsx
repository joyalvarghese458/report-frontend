import { useMemo, useState } from "react";
import { createReport } from "../api";

export default function AddReportModal({
    auth, // { user: { role, branch } }
    branches, // [{id,name}, ...]
    onCreated, // async () => void
}) {
    const isHeadOffice = auth?.user?.role === "HEAD_OFFICE";
    const userBranchId = auth?.user?.branch?.id;

    const [open, setOpen] = useState(false);
    const [title, setTitle] = useState("");
    const [amount, setAmount] = useState("");
    const [branchId, setBranchId] = useState(""); // HO only
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const canSubmit = useMemo(() => {
        if (!title.trim()) return false;
        if (!amount || Number.isNaN(Number(amount))) return false;
        if (Number(amount) < 0) return false;
        if (isHeadOffice && !branchId) return false;
        return true;
    }, [title, amount, isHeadOffice, branchId]);

    const resetForm = () => {
        setTitle("");
        setAmount("");
        setBranchId("");
        setError("");
    };

    const close = () => {
        setOpen(false);
        resetForm();
    };

    const openModal = () => {
        setOpen(true);
        setError("");
        // default branch for HO (optional convenience)
        if (isHeadOffice && !branchId && branches?.length) {
            setBranchId(String(branches[0].id));
        }
    };

    const handleCreate = async () => {
        if (!canSubmit) return;

        setLoading(true);
        setError("");
        try {
            await createReport({
                role: auth.user.role,
                branchId: userBranchId, // for branch users; HO can send undefined
                title: title.trim(),
                amount: Number(amount),
                reportBranchId: isHeadOffice ? Number(branchId) : undefined,
            });

            // refresh list in parent
            await onCreated?.();
            close();
        } catch (e) {
            setError(e?.message || "Failed to create report");
        } finally {
            setLoading(false);
        }
    };

    return (
        <>
            {/* Plus Button */}
            <button
                type="button"
                className="btn btn-sm btn-primary"
                onClick={openModal}
                title="Add report"
            >
                +
            </button>

            {/* Modal */}
            <div
                className={`modal fade ${open ? "show" : ""}`}
                style={{
                    display: open ? "block" : "none",
                    background: open ? "rgba(0,0,0,.5)" : "transparent",
                }}
                tabIndex={-1}
                role="dialog"
                aria-modal={open ? "true" : "false"}
            >
                <div className="modal-dialog modal-dialog-centered" role="document">
                    <div className="modal-content">
                        <div className="modal-header">
                            <h5 className="modal-title">Add Report</h5>
                            <button type="button" className="btn-close" onClick={close} />
                        </div>

                        <div className="modal-body">
                            {error && <div className="alert alert-danger py-2">{error}</div>}

                            <div className="mb-3">
                                <label className="form-label">Title</label>
                                <input
                                    className="form-control"
                                    value={title}
                                    onChange={(e) => setTitle(e.target.value)}
                                    placeholder="e.g., Dubai Sales - Mar"
                                />
                            </div>

                            <div className="mb-3">
                                <label className="form-label">Amount</label>
                                <input
                                    className="form-control"
                                    type="number"
                                    value={amount}
                                    onChange={(e) => setAmount(e.target.value)}
                                    placeholder="e.g., 5000"
                                />
                            </div>

                            {isHeadOffice ? (
                                <div className="mb-2">
                                    <label className="form-label">Branch</label>
                                    <select
                                        className="form-select"
                                        value={branchId}
                                        onChange={(e) => setBranchId(e.target.value)}
                                    >
                                        <option value="">Select branch</option>
                                        {branches.map((b) => (
                                            <option key={b.id} value={b.id}>
                                                {b.name}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            ) : (
                                <div className="alert alert-secondary py-2 mb-0">
                                    Branch: <b>{auth?.user?.branch?.name || "-"}</b>
                                    <div className="small text-muted">
                                        (Branch users can only create reports for their branch.)
                                    </div>
                                </div>
                            )}
                        </div>

                        <div className="modal-footer">
                            <button type="button" className="btn btn-outline-secondary" onClick={close}>
                                Cancel
                            </button>
                            <button
                                type="button"
                                className="btn btn-primary"
                                onClick={handleCreate}
                                disabled={!canSubmit || loading}
                            >
                                {loading ? (
                                    <>
                                        <span className="spinner-border spinner-border-sm me-2" />
                                        Saving...
                                    </>
                                ) : (
                                    "Create"
                                )}
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}
