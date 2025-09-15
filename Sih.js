// Firebase config (replace with your credentials)
const firebaseConfig = {
  apiKey: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJsaGd2cHFneHZkb2VmZHBoY3lzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTc3OTA4NDQsImV4cCI6MjA3MzM2Njg0NH0.Toxl1KyO-Y3xF4RlRSyAtgW_jZBD3uyhaUG7V80RerM",
  authDomain: "YOUR_AUTH_DOMAIN",
  projectId: "https://rlhgvpqgxvdoefdphcys.supabase.co",
  //...
};
firebase.initializeApp(firebaseConfig);
const auth = firebase.auth();
const db = firebase.firestore();

// Login logic
function login() {
  const email = document.getElementById('email').value;
  const password = document.getElementById('password').value;
  auth.signInWithEmailAndPassword(email, password)
    .then(() => {
      document.getElementById('login-section').style.display = 'none';
      document.getElementById('dashboard').style.display = 'block';
      loadReports();
      loadTrends();
    })
    .catch(e => alert(e.message));
}

// Map and data rendering
let map;
function loadReports() {
  map = L.map('map').setView([22.6, 88.4], 9); // Example coordinates
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png').addTo(map);

  db.collection('reports').onSnapshot(snapshot => {
    // Clear existing markers
    map.eachLayer(layer => {
      if (layer instanceof L.Marker) layer.remove();
    });
    snapshot.forEach(doc => {
      const { lat, lng, hazard, severity, date } = doc.data();
      // Filter logic
      if (applyFilters(hazard, severity, date)) {
        L.marker([lat, lng])
        .addTo(map)
        .bindPopup(`<b>Hazard:</b> ${hazard}<br><b>Severity:</b> ${severity}<br><b>Date:</b> ${date}`);
      }
    });
  })
}

// Filters
function applyFilters(hazard, severity, date) {
  const h = document.getElementById('hazardFilter').value;
  const s = document.getElementById('severityFilter').value;
  const d = document.getElementById('dateFilter').value;
  if (h && hazard !== h) return false;
  if (s && severity !== s) return false;
  if (d && date !== d) return false;
  return true;
}
document.getElementById('hazardFilter').addEventListener('change', loadReports);
document.getElementById('severityFilter').addEventListener('change', loadReports);
document.getElementById('dateFilter').addEventListener('change', loadReports);

// Trend Panel (mock data)
function loadTrends() {
  document.getElementById('trendContent').innerHTML = `
    <ul>
      <li>Road Damage: 213 mentions (rising)</li>
      <li>Overflowing Drains: 98 mentions (stable)</li>
      <li>Power Outage: 124 mentions (urgent)</li>
    </ul>
    <b>Sentiment:</b> Mostly negative this week.
  `;
}
