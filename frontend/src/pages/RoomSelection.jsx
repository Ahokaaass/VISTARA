
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  Users, BedDouble, ArrowLeft, Check
} from "lucide-react";
import API from "../services/api";

function RoomSelection() {
  const navigate = useNavigate();
  const { id } = useParams();

  const [rooms, setRooms] = useState([]);
  const [selectedRoom, setSelectedRoom] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchRooms = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await API.get(`/rooms/hotel/${id}`);
        setRooms(response.data);
      } catch (err) {
        setError(
          err.response?.data?.detail || "Unable to load rooms."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchRooms();
  }, [id]);

  if (loading) {
    return (
      <div className="room-selection-page">
        Loading rooms...
      </div>
    );
  }

  if (error) {
    return (
      <div className="room-selection-page">
        {error}
      </div>
    );
  }

  return (
    <div className="room-selection-page">
      <div className="room-selection-container">

        <button
          className="hotel-back-button"
          onClick={() => navigate(`/hotel/${id}`)}
        >
          <ArrowLeft size={18} /> Back to Hotel
        </button>

        <div className="room-selection-heading">
          <span className="explore-eyebrow">
            FIND YOUR COMFORT
          </span>
          <h1>Choose your perfect room.</h1>
          <p>
            Select a room that suits your stay and travel needs.
          </p>
        </div>

        <div className="room-list">
          {rooms.map((room) => {
            const roomName = room.room_type || room.name;
            const roomPrice =
              room.price_per_night ?? room.price;

            const roomImages = (room.images || []).filter(
              (image) =>
                image.media_type === "room" &&
                Number(image.room_id) === Number(room.id)
            );

            const mainImage = roomImages[0]?.image_url;

            return (
              <article className="room-card" key={room.id}>

                <div className="room-card-image">
                  {mainImage ? (
                    <img
                      src={mainImage}
                      alt={roomName}
                      loading="lazy"
                      onError={(e) => {
                        e.currentTarget.style.display = "none";
                      }}
                    />
                  ) : (
                    <div className="room-image-placeholder">
                      <BedDouble size={38} />
                      <span>Room image coming soon</span>
                    </div>
                  )}
                </div>

                <div className="room-card-content">
                  <span className="explore-eyebrow">
                    ROOM OPTION
                  </span>

                  <h2>{roomName}</h2>
                  <p>{room.description}</p>

                  {roomImages.length > 1 && (
                    <div className="room-image-thumbnails">
                      {roomImages.slice(1).map((image) => (
                        <img
                          key={image.id}
                          src={image.image_url}
                          alt={`${roomName} view`}
                          loading="lazy"
                        />
                      ))}
                    </div>
                  )}

                  <div className="room-information">
                    <span>
                      <Users size={16} />
                      Up to {room.capacity} guests
                    </span>

                    <span>
                      <BedDouble size={16} />
                      {room.total_rooms} rooms available in property
                    </span>
                  </div>
                </div>

                <div className="room-card-price">
                  <span>PRICE PER NIGHT</span>

                  <h2>
                    ₹{Number(roomPrice).toLocaleString("en-IN")}
                  </h2>

                  <button
                    className={
                      selectedRoom?.id === room.id
                        ? "room-selected"
                        : ""
                    }
                    onClick={() => setSelectedRoom(room)}
                  >
                    {selectedRoom?.id === room.id
                      ? "Selected"
                      : "Select Room"}
                  </button>
                </div>

              </article>
            );
          })}
        </div>

        {selectedRoom && (
          <div className="room-selection-summary">
            <p>
              Room selected:{" "}
              <strong>
                {selectedRoom.room_type || selectedRoom.name}
              </strong>
            </p>

            <button
              onClick={() => {
                navigate("/booking", {
                  state: {
                    room: selectedRoom,
                    hotelId: Number(id),
                  },
                });
              }}
            >
              <Check size={17} />
              Continue to Booking →
            </button>
          </div>
        )}

      </div>
    </div>
  );
}

export default RoomSelection;
