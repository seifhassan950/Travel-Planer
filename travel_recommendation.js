const searchForm = document.getElementById("searchForm");
const searchInput = document.getElementById("searchInput");
const resetButton = document.getElementById("resetButton");
const resultsGrid = document.getElementById("resultsGrid");
const resultsStatus = document.getElementById("resultsStatus");
const contactForm = document.getElementById("contactForm");
const formStatus = document.getElementById("formStatus");
const navToggle = document.querySelector(".nav-toggle");
const navLinks = document.querySelector(".nav-links");

let recommendations = [];
let countryNames = new Set();

async function loadTravelData() {
  try {
    const response = await fetch("travel_recommendation_api.json");

    if (!response.ok) {
      throw new Error("Travel data could not be loaded.");
    }

    const data = await response.json();
    recommendations = normalizeTravelData(data);
  } catch (error) {
    resultsStatus.textContent = "Travel recommendations are unavailable right now. Please try again later.";
    console.error(error);
  }
}

function normalizeTravelData(data) {
  countryNames = new Set(data.countries.map((country) => country.name.toLowerCase()));

  const countryCities = data.countries.flatMap((country) =>
    country.cities.map((city) => ({
      ...city,
      category: country.name,
      type: "country",
      country: country.name.toLowerCase(),
      keywords: [...city.keywords, country.name.toLowerCase()]
    }))
  );

  const temples = data.temples.map((place) => ({ ...place, category: "Temple", type: "temple" }));
  const beaches = data.beaches.map((place) => ({ ...place, category: "Beach", type: "beach" }));

  return [...countryCities, ...temples, ...beaches];
}

function searchRecommendations(keyword) {
  const query = keyword.trim().toLowerCase();

  if (!query) {
    resultsStatus.textContent = "Please enter a keyword before searching.";
    resultsGrid.innerHTML = "";
    return;
  }

  if (countryNames.has(query)) {
    renderRecommendations(
      recommendations.filter((place) => place.type === "country" && place.country === query),
      query
    );
    return;
  }

  const exactTypeMatches = {
    beach: "beach",
    beaches: "beach",
    temple: "temple",
    temples: "temple"
  };

  if (exactTypeMatches[query]) {
    renderRecommendations(
      recommendations.filter((place) => place.type === exactTypeMatches[query]),
      query
    );
    return;
  }

  const matches = recommendations.filter((place) => {
    const searchableText = [
      place.name,
      place.description,
      place.category,
      ...place.keywords
    ].join(" ").toLowerCase();

    return searchableText.includes(query);
  });

  renderRecommendations(matches, query);
}

function renderRecommendations(matches, query) {
  resultsGrid.innerHTML = "";

  if (matches.length === 0) {
    resultsStatus.textContent = `No destinations found for "${query}". Try beach, temple, city, country, Australia, Brazil, or Japan.`;
    return;
  }

  resultsStatus.textContent = `${matches.length} recommendation${matches.length === 1 ? "" : "s"} found for "${query}".`;

  const fragment = document.createDocumentFragment();

  matches.forEach((place) => {
    const card = document.createElement("article");
    card.className = "recommendation-card";

    card.innerHTML = `
      <img src="${place.imageUrl}" alt="${place.name}">
      <div class="card-body">
        <h3>${place.name}</h3>
        <p>${place.description}</p>
        <div class="tag-row">
          <span class="tag">${place.category}</span>
          ${place.keywords.slice(0, 3).map((keyword) => `<span class="tag">${keyword}</span>`).join("")}
        </div>
      </div>
    `;

    fragment.appendChild(card);
  });

  resultsGrid.appendChild(fragment);
}

function resetRecommendations() {
  searchInput.value = "";
  resultsGrid.innerHTML = "";
  resultsStatus.textContent = "Enter a keyword above to explore tailored travel ideas.";
  searchInput.focus();
}

searchForm.addEventListener("submit", (event) => {
  event.preventDefault();
  searchRecommendations(searchInput.value);
});

resetButton.addEventListener("click", resetRecommendations);

contactForm.addEventListener("submit", (event) => {
  event.preventDefault();
  formStatus.textContent = "Thanks for reaching out. Your message has been received.";
  contactForm.reset();
});

navToggle.addEventListener("click", () => {
  const isOpen = navLinks.classList.toggle("is-open");
  navToggle.setAttribute("aria-expanded", String(isOpen));
});

navLinks.addEventListener("click", (event) => {
  if (event.target.matches("a")) {
    navLinks.classList.remove("is-open");
    navToggle.setAttribute("aria-expanded", "false");
  }
});

loadTravelData();
