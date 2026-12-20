import { useState } from "react";
import {
  UserRound,
  Mail,
  Heart,
  Bookmark,
  Film,
  Pencil,
  Save,
  X,
  LogOut,
  Camera,
  ShieldCheck,
} from "lucide-react";
import { useLocalValue } from "../context/useLocalValue";
import { useFavorites } from "../context/useFavorites";
import { useAuth } from "../context/AuthContext";

const availableGenres = [
  "Action",
  "Sci-Fi",
  "Drama",
  "Thriller",
  "Comedy",
  "Romance",
  "Horror",
  "Adventure",
  "Animation",
  "Mystery",
];

function Profile() {
  const [editing, setEditing] = useState(false);

  const { user, logout } = useAuth();
  const { favourites } = useFavorites();
  const [watchlist] = useLocalValue("watchlist", []);
  const [profile, setProfile] = useLocalValue("profile", {
    name: user.fullName || user.emailId.split("@")[0],
    bio: "A movie lover discovering new stories.",
    genres: [],
  });
  const [formData, setFormData] = useState(profile);
  const favouriteCount = favourites.length;
  const watchlistCount = watchlist.length;

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const toggleGenre = (genre) => {
    setFormData((prev) => ({
      ...prev,
      genres: prev.genres.includes(genre)
        ? prev.genres.filter((item) => item !== genre)
        : [...prev.genres, genre],
    }));
  };

  const saveProfile = () => {
    setProfile(formData);

    setEditing(false);
  };

  const cancelEdit = () => {
    setFormData(profile);
    setEditing(false);
  };

  return (
    <div className="profile-page">

      <main className="profile-container">
        <div className="profile-heading">
          <div>
            <span className="profile-eyebrow">YOUR ACCOUNT</span>
            <h1>
              My <span>Profile</span>
            </h1>
            <p>Manage your account and movie preferences.</p>
          </div>

          {!editing ? (
            <button className="profile-edit-btn" onClick={() => setEditing(true)}>
              <Pencil size={17} /> Edit Profile
            </button>
          ) : (
            <div className="profile-edit-actions">
              <button className="profile-cancel-btn" onClick={cancelEdit}>
                <X size={17} />
                Cancel
              </button>

              <button className="profile-save-btn" onClick={saveProfile}>
                <Save size={17} />Save Changes
              </button>
            </div>
          )}
        </div>

        <div className="profile-layout">
          {/* left profile card */}

          <section className="profile-sidebar">
            <div className="profile-cover">
              <div className="profile-avatar">
                <UserRound size={48} />
                <button className="avatar-edit-icon" disabled title="Avatar editing coming soon">
                  <Camera size={15} />
                </button>
              </div>
            </div>

            <div className="profile-user-details">
              <h2>{profile.name}</h2>

              <div className="profile-membership">
                <ShieldCheck size={15} />
                CineVerse Member
              </div>

              <p className="profile-user-bio">{profile.bio}</p>

              <div className="profile-user-email">
                <Mail size={16} />
                {user.emailId}
              </div>

            </div>

            <div className="profile-stats">
              <div className="profile-stat">
                <Heart size={20} />
                <h3>{favouriteCount}</h3>
                <span>Favourites</span>
              </div>

              <div className="profile-stat-divider" />

              <div className="profile-stat">
                <Bookmark size={20} />
                <h3>{watchlistCount}</h3>
                <span>Watchlist</span>
              </div>
            </div>

            <button
              className="profile-logout-btn"
              onClick={logout}
            >
              <LogOut size={17} />
              Log Out
            </button>
          </section>

          {/* right content */}

          <section className="profile-content">
            <div className="profile-section">
              <div className="profile-section-heading">
                <div className="profile-section-icon">
                  <UserRound size={20} />
                </div>

                <div>
                  <h3>Personal Information</h3>
                  <p>Your basic account details</p>
                </div>
              </div>

              <div className="profile-form-grid">
                <div className="profile-input-group">
                  <label>Full Name</label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    disabled={!editing}
                  />
                </div>

                <div className="profile-input-group">
                  <label>Email Address</label>
                  <input
                    type="email"
                    name="email"
                    value={user.emailId}
                    readOnly
                  />
                </div>

                <div className="profile-input-group profile-bio-group">
                  <label>About Me</label>
                  <textarea
                    name="bio"
                    rows="3"
                    value={formData.bio}
                    onChange={handleChange}
                    disabled={!editing}
                  />
                </div>
              </div>
            </div>

            <div className="profile-section">
              <div className="profile-section-heading">
                <div className="profile-section-icon">
                  <Film size={20} />
                </div>

                <div>
                  <h3>Movie Preferences</h3>
                  <p>Select the genres you enjoy most</p>
                </div>
              </div>

              <div className="profile-genre-list">
                {availableGenres.map((genre) => (
                  <button
                    key={genre}
                    className={`profile-genre-chip ${
                      formData.genres.includes(genre) ? "selected" : ""
                    }`}
                    onClick={() => editing && toggleGenre(genre)}
                    disabled={!editing}
                  >
                    {genre}
                  </button>
                ))}
              </div>

              {!editing && (
                <p className="profile-preference-note">
                  Edit your profile to change your preferred genres.
                </p>
              )}
            </div>

            <div className="profile-section profile-recommendation-section">
              <div className="profile-section-heading">
                <div className="profile-section-icon">
                  <Heart size={20} />
                </div>

                <div>
                  <h3>Your Movie Taste</h3>
                  <p>Your preferred genres are saved in this browser.</p>
                </div>
              </div>

              <div className="profile-taste-display">
                {profile.genres.length > 0 ? (
                  profile.genres.map((genre) => (
                    <span key={genre}>{genre}</span>
                  ))
                ) : (
                  <p>No preferred genres selected yet.</p>
                )}
              </div>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}

export default Profile;
