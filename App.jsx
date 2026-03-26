import { useState, useEffect } from "react";
import "./App.css";

const bloodGroups = ["A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"];
const cities = ["Mumbai", "Delhi", "Bangalore", "Chennai", "Hyderabad", "Pune", "Kolkata", "Jaipur", "Lucknow", "Ahmedabad"];
const indianNames = [
  "Aarav Sharma", "Priya Patel", "Rohit Verma", "Sneha Iyer",
  "Karan Mehta", "Anjali Singh", "Vikram Nair", "Pooja Reddy",
  "Arjun Gupta", "Neha Joshi"
];

// i just assigned blood groups randomly lol
function assignBloodGroup(id) {
  return bloodGroups[id % bloodGroups.length];
}

function assignCity(id) {
  return cities[id % cities.length];
}

function assignAvailability(id) {
  // some donors are not available
  return id % 3 !== 0;
}

function assignName(id) {
  return indianNames[id % indianNames.length];
}

function App() {
  const [donors, setDonors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedBloodGroup, setSelectedBloodGroup] = useState("All");
  const [requestStatus, setRequestStatus] = useState({});
  const [searchCity, setSearchCity] = useState("");
  const [sortByAvail, setSortByAvail] = useState(false);

  useEffect(() => {
    // fetching from jsonplaceholder and mapping to donors
    fetch("https://jsonplaceholder.typicode.com/users")
      .then((res) => res.json())
      .then((data) => {
        const mapped = data.map((user) => ({
          id: user.id,
          name: assignName(user.id),
          bloodGroup: assignBloodGroup(user.id),
          city: assignCity(user.id),
          available: assignAvailability(user.id),
        }));
        setDonors(mapped);
        setLoading(false);
      })
      .catch((err) => {
        console.log("error fetching", err);
        setLoading(false);
      });
  }, []);

  function handleRequest(id) {
    setRequestStatus((prev) => ({ ...prev, [id]: true }));
  }

  // filtering logic
  let filtered = donors;

  if (selectedBloodGroup !== "All") {
    filtered = filtered.filter((d) => d.bloodGroup === selectedBloodGroup);
  }

  if (searchCity.trim() !== "") {
    filtered = filtered.filter((d) =>
      d.city.toLowerCase().includes(searchCity.toLowerCase())
    );
  }

  if (sortByAvail) {
    // available ones come first
    filtered = [...filtered].sort((a, b) => b.available - a.available);
  }

  const totalAvailable = filtered.filter((d) => d.available).length;

  return (
    <div className="container">
      <h1>🩸 Blood Donor Finder</h1>
      <p className="subtitle">Find blood donors near you quickly!</p>

      <div className="filters">
        <div>
          <label>Blood Group:</label>
          <select
            value={selectedBloodGroup}
            onChange={(e) => setSelectedBloodGroup(e.target.value)}
          >
            <option value="All">All</option>
            {bloodGroups.map((bg) => (
              <option key={bg} value={bg}>{bg}</option>
            ))}
          </select>
        </div>

        <div>
          <label>Search City:</label>
          <input
            type="text"
            placeholder="e.g. Mumbai"
            value={searchCity}
            onChange={(e) => setSearchCity(e.target.value)}
          />
        </div>

        <div className="checkbox-group">
          <input
            type="checkbox"
            id="sortAvail"
            checked={sortByAvail}
            onChange={(e) => setSortByAvail(e.target.checked)}
          />
          <label htmlFor="sortAvail">Sort by Availability</label>
        </div>
      </div>

      <p className="count-badge">✅ Total Available Donors: {totalAvailable}</p>

      {loading && (
        <div className="spinner-wrapper">
          <div className="spinner"></div>
          <p>Loading donors...</p>
        </div>
      )}

      {!loading && filtered.length === 0 && (
        <p className="no-donors">No donors found 😕</p>
      )}

      <div className="cards-grid">
        {!loading && filtered.map((donor) => (
          <div className="card" key={donor.id}>
            <h3>{donor.name}</h3>
            <p>🩸 <strong>Blood Group:</strong> {donor.bloodGroup}</p>
            <p>📍 <strong>City:</strong> {donor.city}</p>
            <p>
              {donor.available
                ? <span className="available">✅ Available</span>
                : <span className="not-available">❌ Not Available</span>
              }
            </p>
            <button
              className="request-btn"
              onClick={() => handleRequest(donor.id)}
              disabled={requestStatus[donor.id] || !donor.available}
            >
              {requestStatus[donor.id] ? "Request Sent ✅" : "Request Help"}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

export default App;
