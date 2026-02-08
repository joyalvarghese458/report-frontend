import { useEffect, useMemo, useState } from "react";
import { fetchReports, login } from "./api";
import "bootstrap/dist/css/bootstrap.min.css";
import AddReportModal from "./components/AddReportModal";

const BRANCHES = [
  { id: 1, name: "Dubai" },
  { id: 2, name: "Sharjah" },
];

export default function App() {
  const [auth, setAuth] = useState(null); // { user: { id,email,role,branch } }
  const [email, setEmail] = useState("headoffice@company.com");
  const [password, setPassword] = useState("1234");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [reports, setReports] = useState([]);
  const [branchFilter, setBranchFilter] = useState(""); // head office only

  // modal state
  const [selectedReport, setSelectedReport] = useState(null);

  const isHeadOffice = auth?.user?.role === "HEAD_OFFICE";
  const userBranchId = auth?.user?.branch?.id;

  const currentFilterBranchId = useMemo(() => {
    if (!isHeadOffice) return null;
    return branchFilter ? Number(branchFilter) : null;
  }, [branchFilter, isHeadOffice]);

  const doLogin = async () => {
    setLoading(true);
    setError("");
    try {
      const data = await login(email, password);
      setAuth(data);
    } catch (e) {

      setError(e?.message || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  const doLoadReports = async () => {
    if (!auth?.user) return;
    setLoading(true);
    setError("");
    try {
      const data = await fetchReports({
        role: auth.user.role,
        branchId: userBranchId,
        filterBranchId: currentFilterBranchId,
      });
      setReports(Array.isArray(data) ? data : []);
    } catch (e) {
      setError(e?.message || "Failed to load reports");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    doLoadReports();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [auth, currentFilterBranchId]);

  const logout = () => {
    setAuth(null);
    setReports([]);
    setBranchFilter("");
    setError("");
    setSelectedReport(null);
  };

  // ---------- LOGIN UI ----------
  if (!auth) {
    return (
      <div className="min-vh-100 d-flex align-items-center bg-light">
        <div className="container">
          <div className="row justify-content-center">
            <div className="col-12 col-sm-10 col-md-7 col-lg-5">
              <div className="card shadow border-0">
                <div className="card-body p-4">
                  <h3 className="mb-1">Welcome back</h3>
                  <p className="text-muted mb-4">Sign in to view reports</p>

                  {error && (
                    <div className="alert alert-danger py-2" role="alert">
                      {error.message}
                    </div>
                  )}

                  <div className="mb-3">
                    <label className="form-label">Email</label>
                    <input
                      className="form-control"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@company.com"
                      autoComplete="username"
                    />
                  </div>

                  <div className="mb-3">
                    <label className="form-label">Password</label>
                    <input
                      className="form-control"
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      autoComplete="current-password"
                    />
                  </div>

                  <button
                    className="btn btn-primary w-100"
                    onClick={doLogin}
                    disabled={loading}
                  >
                    {loading ? (
                      <>
                        <span className="spinner-border spinner-border-sm me-2" />
                        Logging in...
                      </>
                    ) : (
                      "Login"
                    )}
                  </button>

                  <div className="small text-muted mt-3">
                    Tip: Use your company credentials to continue.
                  </div>
                </div>
              </div>

              <div className="text-center text-muted small mt-3">
                © {new Date().getFullYear()} Company
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ---------- REPORTS UI ----------
  return (
    <div className="min-vh-100 bg-light">
      {/* Navbar */}
      <nav className="navbar navbar-expand-lg navbar-dark bg-dark shadow-sm">
        <div className="container">
          <span className="navbar-brand fw-semibold">Reports</span>

          <div className="ms-auto d-flex gap-2">
            <button
              className="btn btn-outline-light"
              onClick={doLoadReports}
              disabled={loading}
              title="Refresh reports"
            >
              {loading ? (
                <>
                  <span className="spinner-border spinner-border-sm me-2" />
                  Loading...
                </>
              ) : (
                "Refresh"
              )}
            </button>

            <button className="btn btn-danger" onClick={logout}>
              Logout
            </button>
          </div>
        </div>
      </nav>

      <div className="container py-4">
        {/* User line + filter */}
        <div className="d-flex flex-column flex-md-row justify-content-between align-items-start align-items-md-center gap-3 mb-3">
          <div className="text-muted">
            Logged in as: <b>{auth.user.email}</b> — <b>{auth.user.role}</b>
            {auth.user.branch ? ` (${auth.user.branch.name})` : ""}
          </div>

          {isHeadOffice && (
            <div className="d-flex align-items-center gap-2">
              <label className="form-label mb-0">Branch:</label>
              <select
                className="form-select"
                style={{ width: 200 }}
                value={branchFilter}
                onChange={(e) => setBranchFilter(e.target.value)}
              >
                <option value="">All</option>
                {BRANCHES.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        {error && <div className="alert alert-danger">{error}</div>}

        {/* Table card */}
        <div className="card shadow-sm border-0">
          <div className="card-body">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <div className="d-flex gap-2">
                <h5 className="mb-0">All Reports</h5>
                {/* <AddReportModal
                  auth={auth}
                  branches={BRANCHES}
                  onCreated={doLoadReports}
                /> */}
              </div>

              <span className="badge text-bg-secondary">{reports.length} items</span>
            </div>

            {reports.length === 0 ? (
              <div className="text-muted">No reports.</div>
            ) : (
              <div className="table-responsive">
                <table className="table table-hover align-middle mb-0">
                  <thead className="table-light">
                    <tr>
                      <th>Title</th>
                      <th>Branch</th>
                      <th className="text-end">Amount</th>
                      <th>Date</th>
                      <th className="text-end" style={{ width: 90 }}>
                        View
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {reports.map((r) => (
                      <tr key={r.id}>
                        <td className="fw-semibold">{r.title}</td>
                        <td>{r.branch?.name || "-"}</td>
                        <td className="text-end">{r.amount}</td>
                        <td>{new Date(r.date).toLocaleString()}</td>
                        <td className="text-end">
                          <button
                            className="btn btn-sm btn-outline-primary"
                            onClick={() => setSelectedReport(r)}
                            title="View details"
                          >
                            👁
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Modal (controlled) */}
      <div
        className={`modal fade ${selectedReport ? "show" : ""}`}
        style={{
          display: selectedReport ? "block" : "none",
          background: selectedReport ? "rgba(0,0,0,.5)" : "transparent",
        }}
        tabIndex={-1}
        role="dialog"
        aria-modal={selectedReport ? "true" : "false"}
      >
        <div className="modal-dialog modal-lg modal-dialog-centered" role="document">
          <div className="modal-content">
            <div className="modal-header">
              <h5 className="modal-title">Report Details</h5>
              <button
                type="button"
                className="btn-close"
                aria-label="Close"
                onClick={() => setSelectedReport(null)}
              />
            </div>

            <div className="modal-body">
              {!selectedReport ? null : (
                <div className="row g-3">
                  <div className="col-md-6">
                    <div className="p-3 bg-light rounded">
                      <div className="text-muted small">Title</div>
                      <div className="fw-semibold">{selectedReport.title}</div>
                    </div>
                  </div>

                  <div className="col-md-6">
                    <div className="p-3 bg-light rounded">
                      <div className="text-muted small">Branch</div>
                      <div className="fw-semibold">
                        {selectedReport.branch?.name || "-"}
                      </div>
                    </div>
                  </div>

                  <div className="col-md-6">
                    <div className="p-3 bg-light rounded">
                      <div className="text-muted small">Amount</div>
                      <div className="fw-semibold">{selectedReport.amount}</div>
                    </div>
                  </div>

                  <div className="col-md-6">
                    <div className="p-3 bg-light rounded">
                      <div className="text-muted small">Date</div>
                      <div className="fw-semibold">
                        {new Date(selectedReport.date).toLocaleString()}
                      </div>
                    </div>
                  </div>

                  {/* <div className="col-12">
                    <div className="p-3 bg-light rounded">
                      <div className="text-muted small mb-2">Full Record (JSON)</div>
                      <pre className="mb-0 small">
                        {JSON.stringify(selectedReport, null, 2)}
                      </pre>
                    </div>
                  </div> */}
                </div>
              )}
            </div>

            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setSelectedReport(null)}>
                Close
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
