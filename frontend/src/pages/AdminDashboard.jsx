
import { useState, useEffect } from "react";

import {
  LayoutDashboard,
  Hotel,
  Users,
  ClipboardCheck,
  Settings,
  LogOut,
  Menu,
  X,
  Building2,
  Clock,
  CheckCircle,
  XCircle,
  UserRound,
  MapPin,
  RefreshCw
} from "lucide-react";

import API from "../services/api";

function AdminDashboard() {
  const [activeMenu, setActiveMenu] = useState("Dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [stats, setStats] = useState({
    total_hotels: 0,
    pending_hotels: 0,
    approved_hotels: 0,
    rejected_hotels: 0,
    total_users: 0
  });

  const [pendingHotels, setPendingHotels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [hotelsLoading, setHotelsLoading] = useState(false);
  const [error, setError] = useState("");
  const [actionMessage, setActionMessage] = useState("");
  const [actionError, setActionError] = useState("");
  const [processingHotel, setProcessingHotel] = useState(null);

  const menuItems = [
    { name: "Dashboard", icon: LayoutDashboard },
    { name: "Hotel Approvals", icon: ClipboardCheck },
    { name: "Hotel Management", icon: Hotel },
    { name: "User Management", icon: Users },
    { name: "Settings", icon: Settings }
  ];

  // Fetch dashboard statistics
  const fetchDashboardStats = async () => {
    try {
      const response = await API.get("/admin/dashboard/stats");
      setStats(response.data);
    } catch (err) {
      console.error("Statistics error:", err);
      setError("Unable to load dashboard statistics.");
    } finally {
      setLoading(false);
    }
  };

  // Fetch pending hotel registrations
  const fetchPendingHotels = async () => {
    try {
      setHotelsLoading(true);
      setActionError("");
      const response = await API.get("/admin/hotels/pending");
      setPendingHotels(response.data);
    } catch (err) {
      console.error("Pending hotels error:", err);
      setActionError("Unable to load pending hotel registrations.");
    } finally {
      setHotelsLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardStats();
  }, []);

  useEffect(() => {
    if (activeMenu === "Hotel Approvals") {
      setActionMessage("");
      setActionError("");
      fetchPendingHotels();
    }
  }, [activeMenu]);

  // Approve a hotel
  const handleApprove = async (hotelId) => {
    const confirmed = window.confirm(
      "Are you sure you want to approve this hotel?"
    );

    if (!confirmed) return;

    try {
      setProcessingHotel(hotelId);
      setActionMessage("");
      setActionError("");

      const response = await API.put(
        `/admin/hotels/${hotelId}/approve`
      );

      setActionMessage(response.data.message);
      await fetchPendingHotels();
      await fetchDashboardStats();
    } catch (err) {
      setActionError(
        err.response?.data?.detail || "Unable to approve this hotel."
      );
    } finally {
      setProcessingHotel(null);
    }
  };

  // Reject a hotel
  const handleReject = async (hotelId) => {
    const confirmed = window.confirm(
      "Are you sure you want to reject this hotel?"
    );

    if (!confirmed) return;

    try {
      setProcessingHotel(hotelId);
      setActionMessage("");
      setActionError("");

      const response = await API.put(
        `/admin/hotels/${hotelId}/reject`
      );

      setActionMessage(response.data.message);
      await fetchPendingHotels();
      await fetchDashboardStats();
    } catch (err) {
      setActionError(
        err.response?.data?.detail || "Unable to reject this hotel."
      );
    } finally {
      setProcessingHotel(null);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("access_token");
    localStorage.removeItem("refresh_token");
    localStorage.removeItem("user");
    window.location.href = "/login";
  };

  const statCards = [
    {
      title: "Total Hotels",
      value: stats.total_hotels,
      icon: Building2,
      color: "green"
    },
    {
      title: "Pending Approvals",
      value: stats.pending_hotels,
      icon: Clock,
      color: "orange"
    },
    {
      title: "Approved Hotels",
      value: stats.approved_hotels,
      icon: CheckCircle,
      color: "blue"
    },
    {
      title: "Rejected Hotels",
      value: stats.rejected_hotels,
      icon: XCircle,
      color: "red"
    },
    {
      title: "Registered Users",
      value: stats.total_users,
      icon: UserRound,
      color: "purple"
    }
  ];

  return (
    <div className="admin-dashboard">

      {/* Sidebar */}
      <aside className={`admin-sidebar ${sidebarOpen ? "open" : ""}`}>
        <div className="admin-brand">
          <h2>VISTARA</h2>
          <p>Administration Panel</p>
        </div>

        <nav>
          {menuItems.map((item) => {
            const Icon = item.icon;

            return (
              <button
                key={item.name}
                className={
                  activeMenu === item.name
                    ? "admin-menu-item active"
                    : "admin-menu-item"
                }
                onClick={() => {
                  setActiveMenu(item.name);
                  setSidebarOpen(false);
                }}
              >
                <Icon size={19} />
                <span>{item.name}</span>
              </button>
            );
          })}
        </nav>

        <button
          className="admin-menu-item admin-logout"
          onClick={handleLogout}
        >
          <LogOut size={19} />
          <span>Logout</span>
        </button>
      </aside>

      {/* Main Content */}
      <main className="admin-main">

        <header className="admin-header">
          <button
            className="admin-mobile-menu"
            onClick={() => setSidebarOpen(!sidebarOpen)}
          >
            {sidebarOpen ? <X /> : <Menu />}
          </button>

          <div>
            <h1>{activeMenu}</h1>
            <p>Welcome to VISTARA Administration</p>
          </div>
        </header>

        {/* Dashboard */}
        {activeMenu === "Dashboard" && (
          <section className="admin-content">

            <div className="admin-welcome">
              <h2>Welcome, Administrator!</h2>
              <p>
                Manage hotel registrations, users and hotel
                activities from your administration panel.
              </p>
            </div>

            <div className="admin-section-heading">
              <h2>Dashboard Overview</h2>
              <p>Current statistics from the VISTARA database</p>
            </div>

            {loading ? (
              <p className="admin-loading">
                Loading dashboard statistics...
              </p>
            ) : error ? (
              <p className="admin-error">{error}</p>
            ) : (
              <div className="admin-stats-grid">
                {statCards.map((card) => {
                  const Icon = card.icon;

                  return (
                    <div
                      className={`admin-stat-card ${card.color}`}
                      key={card.title}
                    >
                      <div className="admin-stat-info">
                        <p>{card.title}</p>
                        <h3>{card.value}</h3>
                      </div>

                      <div className="admin-stat-icon">
                        <Icon size={26} />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

          </section>
        )}

        {/* Hotel Approvals */}
        {activeMenu === "Hotel Approvals" && (
          <section className="admin-content">

            <div className="admin-section-heading">
              <h2>Hotel Registration Requests</h2>
              <p>
                Review and manage hotel registration requests
                submitted by hotel owners.
              </p>
            </div>

            <button
              className="admin-refresh-button"
              onClick={fetchPendingHotels}
              disabled={hotelsLoading}
            >
              <RefreshCw size={16} />
              Refresh
            </button>

            {actionMessage && (
              <p className="admin-success">{actionMessage}</p>
            )}

            {actionError && (
              <p className="admin-error">{actionError}</p>
            )}

            {hotelsLoading ? (
              <p className="admin-loading">
                Loading hotel registrations...
              </p>
            ) : pendingHotels.length === 0 ? (
              <div className="admin-empty-state">
                <CheckCircle size={42} />
                <h3>No Pending Hotel Requests</h3>
                <p>
                  There are currently no hotel registrations
                  waiting for approval.
                </p>
              </div>
            ) : (
              <div className="admin-approval-list">

                {pendingHotels.map((hotel) => (
                  <div className="admin-hotel-card" key={hotel.id}>

                    <div className="admin-hotel-details">
                      <h3>{hotel.hotel_name}</h3>

                      <p>
                        <MapPin size={16} />
                        {hotel.city}, {hotel.state}, {hotel.country}
                      </p>

                      <p>
                        <Hotel size={16} />
                        {hotel.address}
                      </p>

                      {hotel.contact_email && (
                        <p>{hotel.contact_email}</p>
                      )}

                      {hotel.contact_phone && (
                        <p>{hotel.contact_phone}</p>
                      )}

                      <span className="admin-pending-badge">
                        Pending Approval
                      </span>
                    </div>

                    <div className="admin-hotel-actions">

                      <button
                        className="admin-approve-button"
                        disabled={processingHotel === hotel.id}
                        onClick={() => handleApprove(hotel.id)}
                      >
                        <CheckCircle size={16} />
                        {processingHotel === hotel.id
                          ? "Processing..."
                          : "Approve"}
                      </button>

                      <button
                        className="admin-reject-button"
                        disabled={processingHotel === hotel.id}
                        onClick={() => handleReject(hotel.id)}
                      >
                        <XCircle size={16} />
                        Reject
                      </button>

                    </div>

                  </div>
                ))}

              </div>
            )}

          </section>
        )}

        {/* Other Sections */}
        {activeMenu !== "Dashboard" &&
          activeMenu !== "Hotel Approvals" && (
            <section className="admin-content">
              <h2>{activeMenu}</h2>
              <p>
                The {activeMenu} section will be implemented
                in the next development stage.
              </p>
            </section>
          )}

      </main>
    </div>
  );
}

export default AdminDashboard;
