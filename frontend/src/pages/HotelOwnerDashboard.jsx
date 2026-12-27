import "./HotelOwnerDashboard.css";
import { useEffect, useState } from "react";
import {
  LayoutDashboard,
  Hotel,
  BedDouble,
  CalendarCheck,
  Users,
  IndianRupee,
  Plus,
  ArrowUpRight,
  Menu,
  X,
  Settings,
  LogOut,
  MapPin,
  Star,
  RefreshCw,
  Trash2,
  Pencil,
} from "lucide-react";

import API from "../services/api";

function HotelOwnerDashboard() {
  const [activeMenu, setActiveMenu] = useState("Dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [showHotelForm, setShowHotelForm] = useState(false);
  
  const [hotels, setHotels] = useState([]);
  const [editingHotelId, setEditingHotelId] = useState(null);
  const [rooms, setRooms] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [showRoomForm, setShowRoomForm] = useState(false);
  const [hotelData, setHotelData] = useState({
  hotel_name: "",
  description: "",
  address: "",
  city: "",
  state: "",
  country: "India",
  star_rating: "0",
  contact_email: "",
  contact_phone: "",
});

const [hotelImageFiles, setHotelImageFiles] = useState([]);
const [roomImageFiles, setRoomImageFiles] = useState([]);
const [imageUploading, setImageUploading] = useState(false);
  const [selectedHotel, setSelectedHotel] = useState("");

  const [roomData, setRoomData] = useState({
    room_type: "",
    description: "",
    price_per_night: "",
    capacity: "",
    total_rooms: "1",
    is_available: true,
  });

  const [submitting, setSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [formError, setFormError] = useState("");

  const user = JSON.parse(localStorage.getItem("user") || "null");

  const menuItems = [
    { name: "Dashboard", icon: LayoutDashboard },
    { name: "My Hotels", icon: Hotel },
    { name: "Room Management", icon: BedDouble },
    { name: "Bookings", icon: CalendarCheck },
    { name: "Customers", icon: Users },
    { name: "Settings", icon: Settings },
  ];

  // Fetch the owner's hotels and rooms
  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError("");

      const [hotelResponse, roomResponse] = await Promise.all([
        API.get("/hotels/my-hotels"),
        API.get("/rooms/my-rooms"),
      ]);

      setHotels(hotelResponse.data);
      setRooms(roomResponse.data);
    } catch (err) {
      console.error("Dashboard loading error:", err);

      setError(
        err.response?.data?.detail ||
        "Unable to load dashboard information."
      );
    } finally {
      setLoading(false);
    }
  };

// Upload one image to Cloudinary through FastAPI
const uploadMedia = async (
  file,
  hotelId,
  mediaType,
  roomId = null
) => {
  const formData = new FormData();

  formData.append("hotel_id", hotelId);
  formData.append("media_type", mediaType);
  formData.append("file", file);

  if (roomId !== null) {
    formData.append("room_id", roomId);
  }

  return API.post("/uploads/", formData);
};


// Upload multiple images
const uploadMultipleImages = async (
  files,
  hotelId,
  mediaType,
  roomId = null
) => {
  for (const file of files) {
    await uploadMedia(
      file,
      hotelId,
      mediaType,
      roomId
    );
  }
};


// Delete an existing image
const handleDeleteMedia = async (media) => {
  const confirmed = window.confirm(
    "Are you sure you want to delete this photograph?"
  );

  if (!confirmed) return;

  try {
    setImageUploading(true);

    await API.delete(`/uploads/${media.id}`);

    setSuccessMessage("Image deleted successfully!");

    await fetchDashboardData();

  } catch (err) {
    setFormError(
      err.response?.data?.detail ||
      "Unable to delete image."
    );
  } finally {
    setImageUploading(false);
  }
};


// Replace an existing hotel or room photograph
const handleReplaceMedia = async (media, file) => {
  if (!file) return;

  const confirmed = window.confirm(
    "Replace this photograph with the selected image?"
  );

  if (!confirmed) return;

  try {
    setImageUploading(true);
    setFormError("");
    setSuccessMessage("");

    const formData = new FormData();
    formData.append("file", file);

    // Call the new PUT replacement endpoint
    await API.put(
      `/uploads/${media.id}`,
      formData
    );

    setSuccessMessage(
      "Photograph replaced successfully!"
    );

    // Refresh hotel and room photographs
    await fetchDashboardData();

  } catch (err) {
    console.error("Replace image error:", err);

    const detail = err.response?.data?.detail;

    setFormError(
      typeof detail === "string"
        ? detail
        : Array.isArray(detail)
          ? detail.map((item) => item.msg).join(", ")
          : "Unable to replace photograph. Please try again."
    );

  } finally {
    setImageUploading(false);
  }
};


// Add more photographs to an existing room
const handleAddRoomPhotos = async (room, files) => {
  if (!files.length) return;

  try {
    setImageUploading(true);
    setFormError("");

    await uploadMultipleImages(
      files,
      room.hotel_id,
      "room",
      room.id
    );

    setSuccessMessage(
      "Room photographs uploaded successfully!"
    );

    await fetchDashboardData();

  } catch (err) {
    setFormError(
      err.response?.data?.detail ||
      "Unable to upload room photographs."
    );
  } finally {
    setImageUploading(false);
  }
};
  useEffect(() => {
    fetchDashboardData();
  }, []);

  // Only approved hotels can receive rooms
  const approvedHotels = hotels.filter(
    (hotel) => hotel.approval_status === "approved"
  );

  // Group rooms according to their hotel ID
  const groupedRooms = hotels.map((hotel) => ({
    ...hotel,
    rooms: rooms.filter(
      (room) => Number(room.hotel_id) === Number(hotel.id)
    ),
  }));

  // Total room inventory
  const totalRooms = rooms.reduce(
    (total, room) => total + Number(room.total_rooms || 0),
    0
  );

  const stats = [
    {
      title: "Total Hotels",
      value: hotels.length,
      icon: Hotel,
    },
    {
      title: "Total Rooms",
      value: totalRooms,
      icon: BedDouble,
    },
    {
      title: "Total Bookings",
      value: 0,
      icon: CalendarCheck,
    },
    {
      title: "Total Revenue",
      value: "₹0",
      icon: IndianRupee,
    },
  ];

  const getStatusClass = (status) => {
    if (status === "approved") return "approved";
    if (status === "rejected") return "rejected";
    return "pending";
  };

  // Handle room form inputs
  const handleRoomChange = (event) => {
    const { name, value, type, checked } = event.target;

    setRoomData((previous) => ({
      ...previous,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  // Add a room through the backend API
  const handleAddRoom = async (event) => {
    event.preventDefault();

    setSubmitting(true);
    setFormError("");
    setSuccessMessage("");

    try {
      const payload = {
        hotel_id: Number(selectedHotel),
        room_type: roomData.room_type.trim(),
        description: roomData.description.trim() || null,
        price_per_night: Number(roomData.price_per_night),
        capacity: Number(roomData.capacity),
        total_rooms: Number(roomData.total_rooms),
        is_available: roomData.is_available,
      };
const response = await API.post("/rooms/", payload);

const createdRoomId = response.data.id;

if (roomImageFiles.length > 0) {
  setImageUploading(true);

  await uploadMultipleImages(
    roomImageFiles,
    Number(selectedHotel),
    "room",
    createdRoomId
  );
}

setImageUploading(false);

setRoomImageFiles([]);

      setSuccessMessage("Room added successfully!");

      setRoomData({
        room_type: "",
        description: "",
        price_per_night: "",
        capacity: "",
        total_rooms: "1",
        is_available: true,
      });

      setShowRoomForm(false);

      await fetchDashboardData();
    } catch (err) {
      console.error("Add room error:", err);

      setFormError(
        err.response?.data?.detail ||
        "Unable to add room. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleHotelChange = (event) => {
  const { name, value } = event.target;

  setHotelData((previous) => ({
    ...previous,
    [name]: value,
  }));
};

const handleAddHotel = async (event) => {
  event.preventDefault();

  setSubmitting(true);
  setFormError("");
  setSuccessMessage("");

  try {
    const payload = {
      hotel_name: hotelData.hotel_name.trim(),
      description: hotelData.description.trim() || null,
      address: hotelData.address.trim(),
      city: hotelData.city.trim(),
      state: hotelData.state.trim(),
      country: hotelData.country.trim(),
      star_rating: Number(hotelData.star_rating),
      contact_email: hotelData.contact_email.trim() || null,
      contact_phone: hotelData.contact_phone.trim() || null,
    };

   let savedHotelId;

if (editingHotelId !== null) {

  // Update existing hotel
  await API.put(
    `/hotels/${editingHotelId}`,
    payload
  );

  savedHotelId = editingHotelId;

} else {

  // Register new hotel
  const response = await API.post(
    "/hotels/",
    payload
  );

  savedHotelId = response.data.id;
}


// Upload selected hotel photographs
if (hotelImageFiles.length > 0) {

  setImageUploading(true);

  await uploadMultipleImages(
    hotelImageFiles,
    savedHotelId,
    "hotel"
  );

}

setHotelImageFiles([]);

setSuccessMessage(
  editingHotelId !== null
    ? "Hotel details and photographs updated successfully!"
    : "Hotel registered successfully! Waiting for administrator approval."
);

    // Reset form
    setHotelData({
      hotel_name: "",
      description: "",
      address: "",
      city: "",
      state: "",
      country: "India",
      star_rating: "0",
      contact_email: "",
      contact_phone: "",
    });

    setEditingHotelId(null);
    setShowHotelForm(false);

    // Refresh dashboard
    await fetchDashboardData();

  } catch (err) {
    console.error("Hotel save error:", err);

    const detail = err.response?.data?.detail;

const errorMessage = Array.isArray(detail)
  ? detail.map((item) => item.msg).join(", ")
  : typeof detail === "string"
    ? detail
    : "Unable to save hotel details. Please try again.";

setFormError(errorMessage);
  } finally {
    setSubmitting(false);
  }
};

// Open the hotel form with existing details
const handleEditHotel = (hotel) => {
  setHotelData({
    hotel_name: hotel.hotel_name || "",
    description: hotel.description || "",
    address: hotel.address || "",
    city: hotel.city || "",
    state: hotel.state || "",
    country: hotel.country || "India",
    star_rating: String(hotel.star_rating ?? 0),
    contact_email: hotel.contact_email || "",
    contact_phone: hotel.contact_phone || "",
  });

  setEditingHotelId(hotel.id);

  setShowHotelForm(true);
  setShowRoomForm(false);

  setActiveMenu("My Hotels");

  setFormError("");
  setSuccessMessage("");

  window.scrollTo({
    top: 0,
    behavior: "smooth",
  });
};

// Delete a hotel
const handleDeleteHotel = async (hotel) => {
  const confirmed = window.confirm(
    `Are you sure you want to delete "${hotel.hotel_name}"? This action cannot be undone.`
  );

  if (!confirmed) return;

  setFormError("");
  setSuccessMessage("");
  setSubmitting(true);

  try {
    await API.delete(`/hotels/${hotel.id}`);

    setSuccessMessage(
      `${hotel.hotel_name} deleted successfully!`
    );

    await fetchDashboardData();

  } catch (err) {
    console.error("Delete hotel error:", err);

    setFormError(
      err.response?.data?.detail ||
      "Unable to delete hotel. Please try again."
    );
  } finally {
    setSubmitting(false);
  }
};


  const renderHotelList = () => {
    if (loading) {
      return <p className="owner-message">Loading your hotels...</p>;
    }

    if (error) {
      return (
        <div className="owner-message">
          <p>{error}</p>
                  <button
                    className="owner-add-button"
                    onClick={() => {
                      setActiveMenu("My Hotels");
                      setShowHotelForm(true);
                      setShowRoomForm(false);
                      setFormError("");
                      setSuccessMessage("");
                    }}
                 >
                <Plus size={18} />
                Add New Hotel
              </button>
        </div>
      );
    }

    if (hotels.length === 0) {
      return (
        <div className="owner-empty-state">
          <Hotel size={42} />
          <h3>No hotels registered yet</h3>
          <p>Register your first hotel to get started.</p>
        </div>
      );
    }

    return (
      <div className="owner-hotel-list">
        {hotels.map((hotel) => (
          <div className="owner-hotel-item" key={hotel.id}>
            <div className="owner-hotel-image">
  {hotel.images?.some(
    (image) => image.media_type === "hotel"
  ) ? (
    <img
      src={
        hotel.images.find(
          (image) => image.media_type === "hotel"
        ).image_url
      }
      alt={hotel.hotel_name}
      onError={(e) => {
        e.currentTarget.style.display = "none";
      }}
    />
  ) : (
    <div className="owner-hotel-image-placeholder">
      <Hotel size={28} />
    </div>
  )}
</div>

            <div className="owner-hotel-details">
              <h3>{hotel.hotel_name}</h3>

              <p>
                <MapPin size={15} />
                {hotel.city}, {hotel.state}, {hotel.country}
              </p>

              <p>
                <Star size={15} />
                {hotel.star_rating} Star Rating
              </p>
            </div>

            <span
              className={`owner-hotel-status ${getStatusClass(
                hotel.approval_status
              )}`}
            >
              {hotel.approval_status}
            </span>

            <div className="owner-hotel-actions">

  <button
    type="button"
    className="owner-edit-button"
    onClick={() => handleEditHotel(hotel)}
  >
    <Pencil size={15} />
    Edit
  </button>

  <button
    type="button"
    className="owner-delete-button"
    onClick={() => handleDeleteHotel(hotel)}
    disabled={submitting}
  >
    <Trash2 size={15} />
    Delete
  </button>

</div>

          </div>
        ))}
      </div>
    );
  };

  // Room Management page
  const renderRoomManagement = () => (
    <section className="owner-content-card">
      <div className="owner-section-heading">
        <div>
          <h2>Room Management</h2>
          <p>Manage rooms under each of your registered hotels.</p>
        </div>

        <button
          className="owner-add-button"
          onClick={() => {
            setShowRoomForm(!showRoomForm);
            setFormError("");
            setSuccessMessage("");
          }}
          disabled={approvedHotels.length === 0}
        >
          <Plus size={17} />
          Add Room
        </button>
      </div>

      {approvedHotels.length === 0 && (
        <p className="owner-message">
          You need an approved hotel before adding rooms.
        </p>
      )}

      {successMessage && (
        <p className="owner-success-message">{successMessage}</p>
      )}

      {showRoomForm && (
        <form className="owner-room-form" onSubmit={handleAddRoom}>
          <h3>Add a New Room</h3>

          {formError && (
            <p className="owner-error-message">{formError}</p>
          )}

          <label>Select Hotel</label>
          <select
            value={selectedHotel}
            onChange={(event) => setSelectedHotel(event.target.value)}
            required
          >
            <option value="">Choose an approved hotel</option>

            {approvedHotels.map((hotel) => (
              <option key={hotel.id} value={hotel.id}>
                {hotel.hotel_name}
              </option>
            ))}
          </select>

          <label>Room Type</label>
          <input
            name="room_type"
            value={roomData.room_type}
            onChange={handleRoomChange}
            placeholder="Example: Deluxe Room"
            minLength={2}
            maxLength={100}
            required
          />

          <label>Description</label>
          <textarea
            name="description"
            value={roomData.description}
            onChange={handleRoomChange}
            placeholder="Describe the room and its facilities"
            rows={3}
          />

          <label>Price per Night (₹)</label>
          <input
            type="number"
            name="price_per_night"
            value={roomData.price_per_night}
            onChange={handleRoomChange}
            min="1"
            step="0.01"
            required
          />

          <label>Maximum Guest Capacity</label>
          <input
            type="number"
            name="capacity"
            value={roomData.capacity}
            onChange={handleRoomChange}
            min="1"
            required
          />

          <label>Total Number of Rooms</label>
          <input
            type="number"
            name="total_rooms"
            value={roomData.total_rooms}
            onChange={handleRoomChange}
            min="1"
            required
          />

          <label className="owner-availability-label">
            <input
              type="checkbox"
              name="is_available"
              checked={roomData.is_available}
              onChange={handleRoomChange}
            />
            Available for booking
          </label>
<div className="owner-image-manager">

  <h3>Room Photographs</h3>

  <p>
    Select multiple photographs of this room.
  </p>

  <label className="owner-image-upload">

    <Plus size={20} />

    Choose Room Photographs

    <input
      type="file"
      accept="image/jpeg,image/png,image/webp"
      multiple
      hidden
      onChange={(event) => {
        setRoomImageFiles(
          Array.from(event.target.files || [])
        );
      }}
    />

  </label>

  {roomImageFiles.length > 0 && (
    <div className="owner-selected-files">

      {roomImageFiles.map((file, index) => (
        <div key={`${file.name}-${index}`}>
          <span>{file.name}</span>

          <button
            type="button"
            onClick={() => {
              setRoomImageFiles((previous) =>
                previous.filter((_, i) => i !== index)
              );
            }}
          >
            <X size={15} />
          </button>
        </div>
      ))}

    </div>
  )}

</div>
          <div className="owner-form-actions">
            <button
              type="button"
              className="owner-cancel-button"
              onClick={() => {
                setShowRoomForm(false);
                setFormError("");
              }}
            >
              Cancel
            </button>

            <button
              type="submit"
              className="owner-add-button"
              disabled={submitting}
            >
              {submitting ? "Saving..." : "Save Room"}
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <p className="owner-message">Loading rooms...</p>
      ) : hotels.length === 0 ? (
        <div className="owner-empty-state">
          <Hotel size={40} />
          <h3>No hotels available</h3>
          <p>Register a hotel before managing rooms.</p>
        </div>
      ) : (
        <div className="owner-grouped-rooms">
          {groupedRooms.map((hotel) => (
            <div className="owner-room-hotel" key={hotel.id}>
              <div className="owner-room-hotel-heading">
                <div>
                  <h3>{hotel.hotel_name}</h3>
                  <p>
                    {hotel.city}, {hotel.state}
                  </p>
                </div>

                <span
                  className={`owner-hotel-status ${getStatusClass(
                    hotel.approval_status
                  )}`}
                >
                  {hotel.approval_status}
                </span>
              </div>

              {hotel.rooms.length === 0 ? (
                <p className="owner-message">
                  No rooms have been added to this hotel yet.
                </p>
              ) : (
                <div className="owner-room-list">
                  {hotel.rooms.map((room) => (
                    <div className="owner-room-item" key={room.id}>
                     <div className="owner-room-gallery">

  {room.images?.filter(
    (image) =>
      image.media_type === "room" &&
      Number(image.room_id) === Number(room.id)
  ).map((image) => (

    <div
      className="owner-managed-image"
      key={image.id}
    >

      <img
        src={image.image_url}
        alt={room.room_type}
        loading="lazy"
      />

      <div className="owner-image-actions">

        <label className="owner-image-action">

          <Pencil size={13} />
          Replace

          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            hidden
            disabled={imageUploading}
            onChange={(event) => {
              handleReplaceMedia(
                image,
                event.target.files?.[0]
              );

              event.target.value = "";
            }}
          />

        </label>

        <button
          type="button"
          className="owner-image-delete"
          disabled={imageUploading}
          onClick={() => handleDeleteMedia(image)}
        >
          <Trash2 size={13} />
          Delete
        </button>

      </div>

    </div>

  ))}

  {(!room.images ||
    room.images.filter(
      (image) => image.media_type === "room"
    ).length === 0
  ) && (
    <div className="owner-room-image-placeholder">
      <BedDouble size={23} />
    </div>
  )}

</div>

                      <div className="owner-room-details">
                        <h4>{room.room_type}</h4>

                        <p>
                          ₹{Number(room.price_per_night).toLocaleString(
                            "en-IN"
                          )}{" "}
                          / night
                        </p>

                        <p>
                          Capacity: {room.capacity} guests
                          {" · "}
                          Total rooms: {room.total_rooms}
                        </p>

                        {room.description && (
                          <p>{room.description}</p>
                        )}
                      </div>
<label className="owner-image-upload owner-room-add-image">

  <Plus size={16} />
  Add More Photos

  <input
    type="file"
    accept="image/jpeg,image/png,image/webp"
    multiple
    hidden
    disabled={imageUploading}
    onChange={(event) => {
      const files = Array.from(
        event.target.files || []
      );

      handleAddRoomPhotos(room, files);

      event.target.value = "";
    }}
  />

</label>
                      <span
                        className={`owner-hotel-status ${
                          room.is_available ? "approved" : "rejected"
                        }`}
                      >
                        {room.is_available ? "Available" : "Unavailable"}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </section>
  );

  const renderDashboard = () => (
    <>
      <section className="owner-stats">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div className="owner-stat-card" key={stat.title}>
              <div className="owner-stat-icon">
                <Icon size={22} />
              </div>

              <p>{stat.title}</p>
              <h2>{stat.value}</h2>
              <span>Overview of your business</span>
            </div>
          );
        })}
      </section>

      <section className="owner-content-card">
        <div className="owner-section-heading">
          <div>
            <h2>My Hotels</h2>
            <p>Manage your registered hotel properties.</p>
          </div>

          <button
            className="owner-view-button"
            onClick={() => setActiveMenu("My Hotels")}
          >
            View All <ArrowUpRight size={16} />
          </button>
        </div>

        {renderHotelList()}
      </section>

      <section className="owner-content-card">
        <div className="owner-section-heading">
          <div>
            <h2>Recent Bookings</h2>
            <p>Keep track of your latest reservations.</p>
          </div>
        </div>

        <div className="owner-empty-state">
          <CalendarCheck size={40} />
          <h3>No bookings to display</h3>
          <p>New reservations will appear here.</p>
        </div>
      </section>
    </>
  );

  return (
    <div className="owner-dashboard">
      <button
        className="owner-mobile-menu"
        onClick={() => setSidebarOpen(!sidebarOpen)}
      >
        {sidebarOpen ? <X /> : <Menu />}
      </button>

      <aside className={`owner-sidebar ${sidebarOpen ? "open" : ""}`}>
        <div className="owner-logo">
          <h2>VISTARA</h2>
          <span>HOTEL MANAGEMENT</span>
        </div>

        <div className="owner-profile">
          <div className="owner-avatar">
            {user?.full_name?.charAt(0)?.toUpperCase() || "O"}
          </div>

          <div>
            <h4>{user?.full_name || "Hotel Owner"}</h4>
            <p>Hotel Owner</p>
          </div>
        </div>

        <nav className="owner-navigation">
          {menuItems.map((item) => {
            const Icon = item.icon;

            return (
              <button
                key={item.name}
                className={
                  activeMenu === item.name
                    ? "owner-menu active"
                    : "owner-menu"
                }
                onClick={() => {
                  setActiveMenu(item.name);
                  setSidebarOpen(false);
                  setShowRoomForm(false);
                  setFormError("");
                  setSuccessMessage("");
                }}
              >
                <Icon size={19} />
                <span>{item.name}</span>
              </button>
            );
          })}
        </nav>

        <button
          className="owner-logout"
          onClick={() => {
            localStorage.removeItem("access_token");
            localStorage.removeItem("refresh_token");
            localStorage.removeItem("user");
            window.location.href = "/login";
          }}
        >
          <LogOut size={19} />
          Logout
        </button>
      </aside>

      <main className="owner-main">
        <header className="owner-header">
          <div>
            <p className="owner-eyebrow">OWNER PORTAL</p>
            <h1>Welcome, {user?.full_name || "Hotel Owner"}!</h1>
            <p>Manage your hotels and monitor your business.</p>
          </div>

          <button
  className="owner-add-button"
  onClick={() => {
    setActiveMenu("My Hotels");
    setEditingHotelId(null);
    setShowHotelForm(true);
    setShowRoomForm(false);

    setHotelData({
      hotel_name: "",
      description: "",
      address: "",
      city: "",
      state: "",
      country: "India",
      star_rating: "0",
      contact_email: "",
      contact_phone: "",
    });

    setFormError("");
    setSuccessMessage("");
  }}
>
            <Plus size={18} />
            Add New Hotel
          </button>
        </header>

        {activeMenu === "Dashboard" && renderDashboard()}

        {activeMenu === "My Hotels" && (
          <section className="owner-content-card">
            <div className="owner-section-heading">
              <div>
                <h2>My Hotels</h2>
                <p>Your registered hotel properties.</p>
              </div>
              <button
                className="owner-view-button"
                onClick={fetchDashboardData}
              >
                <RefreshCw size={15} /> Refresh
              </button>
            </div>
            
{successMessage && (
  <p className="owner-success-message">{successMessage}</p>
)}

{formError && (
  <p className="owner-error-message">{formError}</p>
)}

{showHotelForm && (
  <form className="owner-room-form" onSubmit={handleAddHotel}>
    <h3>
  {editingHotelId !== null
    ? "Edit Hotel Details"
    : "Register a New Hotel"}
</h3>

    <label>Hotel Name</label>
    <input
      name="hotel_name"
      value={hotelData.hotel_name}
      onChange={handleHotelChange}
      placeholder="Enter hotel name"
      minLength={2}
      maxLength={150}
      required
    />

    <label>Description</label>
    <textarea
      name="description"
      value={hotelData.description}
      onChange={handleHotelChange}
      placeholder="Describe your hotel"
      rows={3}
    />

    <label>Address</label>
    <input
      name="address"
      value={hotelData.address}
      onChange={handleHotelChange}
      placeholder="Enter complete address"
      minLength={5}
      required
    />

    <label>City</label>
    <input
      name="city"
      value={hotelData.city}
      onChange={handleHotelChange}
      required
    />

    <label>State</label>
    <input
      name="state"
      value={hotelData.state}
      onChange={handleHotelChange}
      required
    />

    <label>Country</label>
    <input
      name="country"
      value={hotelData.country}
      onChange={handleHotelChange}
      required
    />

    <label>Star Rating</label>
    <input
      type="number"
      name="star_rating"
      value={hotelData.star_rating}
      onChange={handleHotelChange}
      min="0"
      max="5"
      step="0.1"
    />

    <label>Contact Email</label>
    <input
      type="email"
      name="contact_email"
      value={hotelData.contact_email}
      onChange={handleHotelChange}
      placeholder="hotel@example.com"
    />

    <label>Contact Phone</label>
    <input
      type="tel"
      name="contact_phone"
      value={hotelData.contact_phone}
      onChange={handleHotelChange}
      maxLength={15}
    />

<div className="owner-image-manager">

  <h3>Hotel Photographs</h3>

  <p>
    Upload attractive photographs of your hotel.
    JPG, PNG and WEBP formats are supported.
  </p>

  {/* Existing hotel images */}
  {editingHotelId !== null && (
    <div className="owner-image-grid">

      {(
        hotels.find(
          (hotel) => hotel.id === editingHotelId
        )?.images || []
      )
        .filter((image) => image.media_type === "hotel")
        .map((image) => (
          <div className="owner-managed-image" key={image.id}>

            <img
              src={image.image_url}
              alt="Hotel"
            />

            <div className="owner-image-actions">

              <label className="owner-image-action">
                <Pencil size={14} />
                Replace

                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  hidden
                  disabled={imageUploading}
                  onChange={(event) => {
                    handleReplaceMedia(
                      image,
                      event.target.files?.[0]
                    );
                    event.target.value = "";
                  }}
                />
              </label>

              <button
                type="button"
                className="owner-image-delete"
                disabled={imageUploading}
                onClick={() => handleDeleteMedia(image)}
              >
                <Trash2 size={14} />
                Delete
              </button>

            </div>
          </div>
        ))}

    </div>
  )}

  <label className="owner-image-upload">

    <Plus size={20} />

    Add More Hotel Photographs

    <input
      type="file"
      accept="image/jpeg,image/png,image/webp"
      multiple
      hidden
      onChange={(event) => {
        setHotelImageFiles(
          Array.from(event.target.files || [])
        );
      }}
    />

  </label>

  {hotelImageFiles.length > 0 && (
    <p className="owner-message">
      {hotelImageFiles.length} new photograph(s) selected.
    </p>
  )}

</div>

    <div className="owner-form-actions">
      <button
        type="button"
        className="owner-cancel-button"
        onClick={() => {
  setShowHotelForm(false);
  setEditingHotelId(null);
  setFormError("");
  setSuccessMessage("");

  setHotelData({
    hotel_name: "",
    description: "",
    address: "",
    city: "",
    state: "",
    country: "India",
    star_rating: "0",
    contact_email: "",
    contact_phone: "",
  });
}}
      >
                Cancel
              </button>

              <button
                type="submit"
                className="owner-add-button"
                disabled={submitting}
              >
                {submitting
  ? "Saving..."
  : editingHotelId !== null
    ? "Save Changes"
    : "Register Hotel"}
              </button>
            </div>
          </form>
        )}

        {renderHotelList()}

          </section>
        )}

        {activeMenu === "Room Management" && renderRoomManagement()}

        {activeMenu === "Bookings" && (
          <section className="owner-content-card">
            <h2>Bookings</h2>
            <p>Booking management will be connected next.</p>
          </section>
        )}

        {activeMenu === "Customers" && (
          <section className="owner-content-card">
            <h2>Customers</h2>
            <p>Customer information will be displayed here.</p>
          </section>
        )}

        {activeMenu === "Settings" && (
          <section className="owner-content-card">
            <h2>Settings</h2>
            <p>Owner account settings will be available here.</p>
          </section>
        )}
      </main>
    </div>
  );
}

export default HotelOwnerDashboard;
