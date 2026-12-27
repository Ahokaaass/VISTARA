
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
  // All hotel management states
const [adminHotels, setAdminHotels] = useState([]);
const [hotelFilter, setHotelFilter] = useState("all");

const [selectedHotel, setSelectedHotel] = useState(null);
const [detailsLoading, setDetailsLoading] = useState(false);
const [detailsError, setDetailsError] = useState("");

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

  // Fetch all hotels by approval status
const fetchAdminHotels = async (status = "all") => {
  try {
    setHotelsLoading(true);
    setActionError("");

    const response = await API.get("/admin/hotels", {
      params: status === "all" ? {} : { status }
    });

    setAdminHotels(response.data);

  } catch (err) {
    console.error("Admin hotels error:", err);
    setActionError(
      err.response?.data?.detail ||
      "Unable to load hotels."
    );
  } finally {
    setHotelsLoading(false);
  }
};

// Fetch complete hotel information
const fetchAdminHotelDetails = async (hotelId) => {
  try {
    setDetailsLoading(true);
    setDetailsError("");
    setSelectedHotel(null);

    const response = await API.get(
      `/admin/hotels/${hotelId}/details`
    );

    setSelectedHotel(response.data);

  } catch (err) {
    console.error("Hotel details error:", err);

    setDetailsError(
      err.response?.data?.detail ||
      "Unable to load hotel details."
    );
  } finally {
    setDetailsLoading(false);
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

  if (activeMenu === "Hotel Management") {
    setSelectedHotel(null);
    fetchAdminHotels(hotelFilter);
  }
}, [activeMenu, hotelFilter]);

  // Approve a hotel
  const handleApprove = async (hotelId) => {
    const confirmed = window.confirm(
      "Are you sure you want to approve/re-approve this hotel?"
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
      await fetchAdminHotels(hotelFilter);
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
      await fetchAdminHotels(hotelFilter);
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
    color: "green",
    filter: "all"
  },
  {
    title: "Pending Approvals",
    value: stats.pending_hotels,
    icon: Clock,
    color: "orange",
    filter: "pending"
  },
  {
    title: "Approved Hotels",
    value: stats.approved_hotels,
    icon: CheckCircle,
    color: "blue",
    filter: "approved"
  },
  {
    title: "Rejected Hotels",
    value: stats.rejected_hotels,
    icon: XCircle,
    color: "red",
    filter: "rejected"
  },
  {
    title: "Registered Users",
    value: stats.total_users,
    icon: UserRound,
    color: "purple",
    filter: null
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
  className={`admin-stat-card ${card.color} ${
    card.filter !== null ? "admin-stat-clickable" : ""
  }`}
  key={card.title}
  onClick={() => {
    if (card.filter !== null) {
      setHotelFilter(card.filter);
      setSelectedHotel(null);
      setActiveMenu("Hotel Management");
    }
  }}
  role={card.filter !== null ? "button" : undefined}
  tabIndex={card.filter !== null ? 0 : undefined}
  onKeyDown={(event) => {
    if (
      card.filter !== null &&
      (event.key === "Enter" || event.key === " ")
    ) {
      event.preventDefault();
      setHotelFilter(card.filter);
      setSelectedHotel(null);
      setActiveMenu("Hotel Management");
    }
  }}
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


{/* Hotel Management */}
{activeMenu === "Hotel Management" && (
  <section className="admin-content">

    <div className="admin-section-heading">
      <h2>Hotel Management</h2>
      <p>View and manage all registered hotels.</p>
    </div>

    <div className="admin-hotel-filters">
      {["all", "pending", "approved", "rejected"].map(
        (status) => (
          <button
            key={status}
            className={
              hotelFilter === status ? "active" : ""
            }
            onClick={() => {
              setHotelFilter(status);
              setSelectedHotel(null);
            }}
          >
            {status === "all"
              ? "All Hotels"
              : status.charAt(0).toUpperCase() +
                status.slice(1)}
          </button>
        )
      )}
    </div>

    {actionError && (
      <p className="admin-error">{actionError}</p>
    )}

    {hotelsLoading ? (
      <p className="admin-loading">Loading hotels...</p>
    ) : adminHotels.length === 0 ? (
      <div className="admin-empty-state">
        <Hotel size={40} />
        <h3>No hotels found</h3>
        <p>No hotels are available in this category.</p>
      </div>
    ) : (
      <div className="admin-approval-list">

        {adminHotels.map((hotel) => (
          <article
            className="admin-hotel-card"
            key={hotel.id}
          >

            <div className="admin-hotel-images">
              {hotel.images?.length > 0 ? (
                hotel.images.slice(0, 3).map((image) => (
                  <img
                    key={image.id}
                    src={image.image_url}
                    alt={hotel.hotel_name}
                  />
                ))
              ) : (
                <div className="admin-no-image">
                  No photographs
                </div>
              )}
            </div>

            <div className="admin-hotel-details">
              <h3>{hotel.hotel_name}</h3>

              <p>
                <MapPin size={16} />
                {hotel.city}, {hotel.state}, {hotel.country}
              </p>

              <p>{hotel.address}</p>

              <p>Rating: {hotel.star_rating} / 5</p>

              <span
                className={`admin-status-badge ${hotel.approval_status}`}
              >
                {hotel.approval_status.toUpperCase()}
              </span>
            </div>

            <div className="admin-hotel-actions">

              <button
                className="admin-view-button"
                onClick={() =>
                  fetchAdminHotelDetails(hotel.id)
                }
              >
                View Full Details
              </button>

              {["pending", "rejected"].includes(hotel.approval_status) && (
                <>
                  <button
                    className="admin-approve-button"
                    disabled={processingHotel === hotel.id}
                    onClick={() => handleApprove(hotel.id)}
                  >
                     {hotel.approval_status === "rejected"
    ? "Re-approve"
    : "Approve"}
                  </button>

                  <button
                    className="admin-reject-button"
                    disabled={processingHotel === hotel.id}
                    onClick={() => handleReject(hotel.id)}
                  >
                    Reject
                  </button>
                </>
              )}

            </div>

          </article>
        ))}

      </div>
    )}

  </section>
)}

{/* Hotel Details Modal */}
{(detailsLoading || detailsError || selectedHotel) && (
  <div className="admin-details-overlay">

    <div className="admin-details-modal">

      <button
        className="admin-details-close"
        onClick={() => {
          setSelectedHotel(null);
          setDetailsError("");
        }}
      >
        ✕
      </button>

      {detailsLoading ? (
        <p>Loading hotel details...</p>
      ) : detailsError ? (
        <p className="admin-error">{detailsError}</p>
      ) : selectedHotel && (
        <>
          <h2>{selectedHotel.hotel_name}</h2>

          <span
            className={`admin-status-badge ${selectedHotel.approval_status}`}
          >
            {selectedHotel.approval_status.toUpperCase()}
          </span>

          <p>{selectedHotel.description}</p>

          <p>
            <strong>Address:</strong>{" "}
            {selectedHotel.address}
          </p>

          <p>
            <strong>Location:</strong>{" "}
            {selectedHotel.city}, {selectedHotel.state},{" "}
            {selectedHotel.country}
          </p>

          <p>
            <strong>Rating:</strong>{" "}
            {selectedHotel.star_rating} / 5
          </p>

          <p>
            <strong>Email:</strong>{" "}
            {selectedHotel.contact_email || "Not provided"}
          </p>

          <p>
            <strong>Phone:</strong>{" "}
            {selectedHotel.contact_phone || "Not provided"}
          </p>

          <h3>Hotel Photographs</h3>

          <div className="admin-details-gallery">
            {selectedHotel.images?.length > 0 ? (
              selectedHotel.images.map((image) => (
                <img
                  key={image.id}
                  src={image.image_url}
                  alt="Hotel"
                />
              ))
            ) : (
              <p>No hotel photographs uploaded.</p>
            )}
          </div>

          <h3>Registered Rooms</h3>

          {selectedHotel.rooms?.length > 0 ? (
            selectedHotel.rooms.map((room) => (
              <div
                className="admin-room-details"
                key={room.id}
              >
                <h4>{room.room_type}</h4>

                <p>{room.description}</p>

                <p>
                  ₹{Number(
                    room.price_per_night
                  ).toLocaleString("en-IN")} / night
                </p>

                <p>
                  Capacity: {room.capacity} guests
                </p>

                <p>
                  Total rooms: {room.total_rooms}
                </p>

                <div className="admin-details-gallery">
                  {room.images?.length > 0 ? (
                    room.images.map((image) => (
                      <img
                        key={image.id}
                        src={image.image_url}
                        alt={room.room_type}
                      />
                    ))
                  ) : (
                    <p>No room photographs uploaded.</p>
                  )}
                </div>
              </div>
            ))
          ) : (
            <p>No rooms registered.</p>
          )}

        </>
      )}

    </div>
  </div>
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
