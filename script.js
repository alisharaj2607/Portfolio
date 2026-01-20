const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("in-view");
      }
    });
  },
  { threshold: 0.2 }
);

document.querySelectorAll(".reveal").forEach((el) => observer.observe(el));

const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

if (!prefersReducedMotion) {
  const root = document.documentElement;
  const setGlow = (event) => {
    const x = (event.clientX / window.innerWidth) * 100;
    const y = (event.clientY / window.innerHeight) * 100;
    root.style.setProperty("--cursor-x", `${x}%`);
    root.style.setProperty("--cursor-y", `${y}%`);
    document.body.classList.add("cursor-active");
  };

  window.addEventListener("mousemove", setGlow);
  window.addEventListener("mouseout", () => {
    document.body.classList.remove("cursor-active");
  });
}

document.querySelectorAll(".explain").forEach((block) => {
  const outputEl = block.querySelector(".explain-output");
  block.querySelectorAll("button").forEach((button) => {
    button.addEventListener("click", () => {
      const tone = button.getAttribute("data-tone");
      const text = block.getAttribute(`data-${tone}`);
      if (outputEl && text) {
        outputEl.textContent = text;
      }
    });
  });
});

const searchInput = document.getElementById("search-input");
const searchResults = document.getElementById("search-results");
const baseItems = Array.from(document.querySelectorAll(".searchable")).map((item) => ({
  title: item.getAttribute("data-title") || "Untitled",
  keywords: item.getAttribute("data-keywords") || "",
  body: item.getAttribute("data-body") || "",
}));

const skillItems = [
  { title: "Python", keywords: "python automation data ml nlp", body: "Automation, data workflows, and ML prototyping." },
  { title: "Java", keywords: "java backend performance systems", body: "High-throughput services and platform integrations." },
  { title: "C++", keywords: "c++ systems performance", body: "Systems-level optimization and performance work." },
  { title: "SQL", keywords: "sql databases data modeling", body: "Querying and modeling data for clarity." },
  { title: "React", keywords: "react frontend ui", body: "Interfaces that stay calm under complexity." },
  { title: "GraphQL", keywords: "graphql api schema", body: "Schema-led APIs for predictable data access." },
  { title: "Kubernetes", keywords: "kubernetes k8s cloud deployment", body: "Resilient deployments and traffic control." },
  { title: "Kafka", keywords: "kafka streaming events", body: "Streaming pipelines and decoupled services." },
  { title: "Spring Boot", keywords: "spring boot java services", body: "Service scaffolding with clean boundaries." },
  { title: "Cosmos DB", keywords: "cosmos db nosql", body: "NoSQL tuning and RU optimization." },
  { title: "Grafana", keywords: "grafana observability dashboards", body: "Metrics visibility for fast decisions." },
  { title: "Azure", keywords: "azure cloud", body: "Cloud deployments with cost awareness." },
  { title: "GCP", keywords: "gcp cloud", body: "Cloud tooling and infrastructure." },
  { title: "Linux", keywords: "linux scripting ops", body: "Operational control and automation." },
  { title: "Jenkins", keywords: "jenkins ci cd", body: "Continuous integration workflows." },
  { title: "TensorFlow", keywords: "tensorflow ml", body: "Model training and experimentation." },
  { title: "NumPy", keywords: "numpy data python", body: "Numerical computing for data workflows." },
  { title: "Pandas", keywords: "pandas data python", body: "Data analysis and transformation." },
  { title: "FastAPI", keywords: "fastapi python api", body: "Lightweight backend APIs." },
  { title: "MongoDB", keywords: "mongodb nosql", body: "Flexible document databases." },
  { title: "Selenium", keywords: "selenium scraping automation", body: "Automation and data retrieval pipelines." },
  { title: "JUnit & Mocha", keywords: "junit mocha testing", body: "Testing discipline with coverage goals." },
];

const searchableItems = [...baseItems, ...skillItems];

const typoAliases = {
  pyhton: "python",
};

const normalize = (value) =>
  value
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

const levenshtein = (a, b) => {
  if (a === b) return 0;
  if (!a.length) return b.length;
  if (!b.length) return a.length;
  const matrix = Array.from({ length: a.length + 1 }, () => Array(b.length + 1).fill(0));
  for (let i = 0; i <= a.length; i += 1) matrix[i][0] = i;
  for (let j = 0; j <= b.length; j += 1) matrix[0][j] = j;
  for (let i = 1; i <= a.length; i += 1) {
    for (let j = 1; j <= b.length; j += 1) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      matrix[i][j] = Math.min(
        matrix[i - 1][j] + 1,
        matrix[i][j - 1] + 1,
        matrix[i - 1][j - 1] + cost
      );
    }
  }
  return matrix[a.length][b.length];
};

if (searchInput && searchResults) {
  searchInput.addEventListener("input", () => {
    let query = normalize(searchInput.value);
    searchResults.innerHTML = "";
    if (!query) {
      const empty = document.createElement("p");
      empty.className = "search-empty";
      empty.textContent = "Start typing to explore the archive.";
      searchResults.appendChild(empty);
      return;
    }

    query = typoAliases[query] || query;
    const matches = searchableItems.filter((item) => {
      const haystack = normalize(`${item.title} ${item.keywords} ${item.body}`);
      if (haystack.includes(query)) return true;
      const tokens = haystack.split(" ");
      if (query.length < 4) return false;
      return tokens.some((token) => token.length > 4 && levenshtein(token, query) <= 1);
    });

    if (!matches.length) {
      const empty = document.createElement("p");
      empty.className = "search-empty";
      empty.textContent = "No matches yet. Try another term.";
      searchResults.appendChild(empty);
      return;
    }

    matches.slice(0, 6).forEach((item) => {
      const card = document.createElement("div");
      card.className = "search-card";
      card.innerHTML = `<h4>${item.title}</h4><p>${item.body}</p>`;
      searchResults.appendChild(card);
    });
  });
}

const mapNodes = document.querySelectorAll(".map-node");
const mapTitle = document.getElementById("map-active-title");
const mapBody = document.getElementById("map-active-body");
const mapTags = document.getElementById("map-active-tags");

mapNodes.forEach((node) => {
  node.addEventListener("click", () => {
    mapNodes.forEach((item) => item.classList.remove("active"));
    node.classList.add("active");
    if (mapTitle) mapTitle.textContent = node.dataset.title || node.textContent;
    if (mapBody) mapBody.textContent = node.dataset.body || "";
    if (mapTags) {
      mapTags.innerHTML = "";
      const tags = (node.dataset.tags || "").split(",").filter(Boolean);
      tags.forEach((tag) => {
        const span = document.createElement("span");
        span.textContent = tag.trim();
        mapTags.appendChild(span);
      });
    }
  });
});

const trafficSlider = document.getElementById("traffic-slider");
const rpsValue = document.getElementById("rps-value");
const latencyValue = document.getElementById("latency-value");
const cacheValue = document.getElementById("cache-value");
const costValue = document.getElementById("cost-value");
const bottleneckOutput = document.getElementById("bottleneck-output");

const formatNumber = (value) => value.toLocaleString("en-US");

const updateSimulator = (rps) => {
  const loadFactor = rps / 1000;
  const latency = Math.round(110 + Math.pow(loadFactor, 1.3) * 18);
  const cacheHit = Math.max(55, Math.round(92 - loadFactor * 3.5));
  const dailyCost = (0.7 + loadFactor * 0.45).toFixed(1);

  rpsValue.textContent = formatNumber(rps);
  latencyValue.textContent = `${latency}ms`;
  cacheValue.textContent = `${cacheHit}%`;
  costValue.textContent = `$${dailyCost}k`;

  if (rps < 2000) {
    bottleneckOutput.textContent = "At this load, the primary bottleneck is database throttling.";
  } else if (rps < 5000) {
    bottleneckOutput.textContent = "At this load, cache invalidation begins to dominate tail latency.";
  } else {
    bottleneckOutput.textContent = "At this load, queue depth and consumer lag become the main risk.";
  }
};

if (trafficSlider) {
  updateSimulator(Number(trafficSlider.value));
  trafficSlider.addEventListener("input", (event) => {
    const value = Number(event.target.value);
    updateSimulator(value);
  });
}

if (!prefersReducedMotion) {
  document.querySelectorAll(".tilt").forEach((card) => {
    const maxTilt = 8;
    const reset = () => {
      card.style.setProperty("--tilt-x", "0deg");
      card.style.setProperty("--tilt-y", "0deg");
    };

    card.addEventListener("mousemove", (event) => {
      const rect = card.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - 0.5;
      const y = (event.clientY - rect.top) / rect.height - 0.5;
      card.style.setProperty("--tilt-x", `${(-y * maxTilt).toFixed(2)}deg`);
      card.style.setProperty("--tilt-y", `${(x * maxTilt).toFixed(2)}deg`);
    });

    card.addEventListener("mouseleave", reset);
    card.addEventListener("blur", reset);
  });
}
