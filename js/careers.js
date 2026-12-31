(() => {
  "use strict";

  const $ = (selector) => document.querySelector(selector);
  const form = $("#careers-search-form");
  if (!form) return;

  const input = {
    keyword: $("#careers-keyword"),
    role: $("#careers-role"),
    field: $("#careers-field"),
    location: $("#careers-location"),
    workplace: $("#careers-workplace")
  };

  const ROLE_TERMS = {
    all: "",
    phd: "PhD doctoral researcher studentship",
    postdoc: "postdoctoral postdoc research fellow",
    job: "chemist scientist industry research role",
    academic: "academic research associate staff scientist lecturer",
    internship: "chemistry internship graduate placement"
  };

  const CONTINENT_COUNTRIES = {
    europe: [
      "albania", "andorra", "austria", "belarus", "belgium", "bosnia",
      "bulgaria", "croatia", "cyprus", "czechia", "czech republic",
      "denmark", "estonia", "finland", "france", "germany", "greece",
      "hungary", "iceland", "ireland", "italy", "kosovo", "latvia",
      "liechtenstein", "lithuania", "luxembourg", "malta", "moldova",
      "monaco", "montenegro", "netherlands", "north macedonia", "norway",
      "poland", "portugal", "romania", "russia", "san marino", "serbia",
      "slovakia", "slovenia", "spain", "sweden", "switzerland", "turkey",
      "ukraine", "united kingdom", "great britain", "england", "scotland",
      "wales", "vatican"
    ],
    "north america": ["united states", "usa", "canada", "mexico"],
    "south america": ["argentina", "bolivia", "brazil", "chile", "colombia", "ecuador", "peru", "uruguay", "venezuela"],
    asia: ["china", "india", "japan", "south korea", "singapore", "taiwan", "israel", "saudi arabia", "united arab emirates", "uae", "thailand", "malaysia", "indonesia", "pakistan", "bangladesh", "vietnam"],
    africa: ["south africa", "egypt", "morocco", "tunisia", "kenya", "nigeria", "ghana", "ethiopia"],
    oceania: ["australia", "new zealand"]
  };

  const LOCATION_ALIASES = {
    uk: ["uk", "united kingdom", "great britain", "england", "scotland", "wales"],
    usa: ["usa", "united states", "united states of america", "us"],
    us: ["usa", "united states", "united states of america", "us"],
    "the netherlands": ["netherlands", "the netherlands", "holland"],
    "south korea": ["south korea", "republic of korea"]
  };

  // These are outbound discovery links, not feeds. Search terms are carried
  // into each destination through a native search URL or a domain-restricted
  // web search when a stable public search URL has not been verified.
  const EXTERNAL_SOURCES = [
    { name: "EURAXESS", domain: "euraxess.ec.europa.eu/jobs", description: "European research vacancies, doctoral roles, fellowships and research staff.", roles: ["phd", "postdoc", "job", "academic", "internship"], kind: "site" },
    { name: "EFMC Job Portal", domain: "efmc.info/jobportal", description: "Medicinal chemistry and chemical biology jobs, PhDs and postdocs.", roles: ["phd", "postdoc", "job", "academic"], kind: "site" },
    { name: "FindAPhD", domain: "findaphd.com/phds", description: "Funded PhD projects and doctoral programmes.", roles: ["phd"], kind: "site" },
    { name: "Nature Careers", domain: "nature.com/naturecareers", description: "International scientific and academic positions.", roles: ["phd", "postdoc", "job", "academic", "internship"], kind: "site" },
    { name: "Science Careers", domain: "jobs.sciencecareers.org", description: "Research and science opportunities across disciplines.", roles: ["phd", "postdoc", "job", "academic", "internship"], kind: "site" },
    { name: "jobs.ac.uk", domain: "jobs.ac.uk/jobs", description: "University and higher-education jobs, including research roles.", roles: ["phd", "postdoc", "job", "academic", "internship"], kind: "site" },
    { name: "Academic Positions", domain: "academicpositions.com", description: "Academic, doctoral and research positions internationally.", roles: ["phd", "postdoc", "job", "academic"], kind: "site" },
    { name: "EuroPharmaJobs", domain: "europharmajobs.com", description: "Pharmaceutical and biotechnology jobs across Europe.", roles: ["job", "academic", "internship"], kind: "site" },
    { name: "ACS Chemistry Jobs", domain: "chemistryjobs.acs.org", description: "A dedicated chemistry job board for industry, academic, internship and research opportunities.", roles: ["phd", "postdoc", "job", "academic", "internship"], kind: "site" },
    { name: "EuroScienceJobs", domain: "eurosciencejobs.com/job_search", description: "European science jobs and postdocs, with Chemistry, computing, country and workplace filters.", roles: ["phd", "postdoc", "job", "academic"], kind: "site" },
    { name: "Chemistry World Jobs", domain: "chemistryworld.com", description: "Chemistry-sector careers and job-related opportunities.", roles: ["phd", "postdoc", "job", "academic", "internship"], kind: "site" },
    { name: "PhDScanner", domain: "phdscanner.com", description: "Additional discovery route for funded PhD positions.", roles: ["phd"], kind: "site" },
    { name: "PostdocScanner", domain: "postdocscanner.com", description: "Additional discovery route for postdoctoral positions.", roles: ["postdoc"], kind: "site" },
    { name: "Organic Chemistry Portal", domain: "organic-chemistry.org/jobs", description: "Organic and synthetic chemistry job listings.", roles: ["phd", "postdoc", "job", "academic"], kind: "site" },
    { name: "LinkedIn Jobs", domain: "linkedin.com/jobs", description: "Broad employer search. Your query and location are passed to LinkedIn; listings remain on LinkedIn.", roles: ["phd", "postdoc", "job", "academic", "internship"], kind: "linkedin" },
    { name: "Indeed", domain: "indeed.com", description: "Search broad industry, research and academic vacancies; listings remain on Indeed.", roles: ["phd", "postdoc", "job", "academic", "internship"], kind: "site" },
    { name: "Glassdoor", domain: "glassdoor.com", description: "Search employer vacancies and company opportunities; listings remain on Glassdoor.", roles: ["phd", "postdoc", "job", "academic", "internship"], kind: "site" },
    { name: "X research posts", domain: "x.com/search", description: "Search public posts from research groups, universities and scientists announcing opportunities.", roles: ["phd", "postdoc", "job", "academic", "internship"], kind: "x" },
    { name: "University & research institute careers", domain: "", description: "Discover vacancies published directly on university, laboratory and research-institute websites.", roles: ["phd", "postdoc", "job", "academic", "internship"], kind: "broad" },
    { name: "Ashby-hosted employer boards", domain: "jobs.ashbyhq.com", description: "Discover other employer vacancies hosted by Ashby; direct aggregation through its public Job Postings API is not supported.", roles: ["phd", "postdoc", "job", "academic", "internship"], kind: "site" },
    { name: "Greenhouse-hosted employer boards", domain: "greenhouse.io", description: "Search company career pages hosted by Greenhouse; third-party aggregation requires permission.", roles: ["phd", "postdoc", "job", "academic", "internship"], kind: "site" },
    { name: "Lever-hosted employer boards", domain: "jobs.lever.co", description: "Search other employer career pages hosted by Lever beyond the feeds currently registered with ChemIsFree.", roles: ["phd", "postdoc", "job", "academic", "internship"], kind: "site" }
  ];

  let allJobs = [];
  let sourceMetadata = null;
  let searchHasRun = false;

  function escapeHtml(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#039;");
  }

  function currentCriteria() {
    return {
      keyword: input.keyword.value.trim(),
      role: input.role.value,
      field: input.field.value,
      location: input.location.value.trim(),
      workplace: input.workplace.value
    };
  }

  function searchPhrase(criteria) {
    const parts = [];
    if (criteria.keyword) parts.push(criteria.keyword);
    if (criteria.field) parts.push(criteria.field);
    if (criteria.role !== "all" && ROLE_TERMS[criteria.role]) parts.push(ROLE_TERMS[criteria.role]);
    if (criteria.workplace !== "all") {
      const workplaceTerms = {
        remote: "remote",
        hybrid: "hybrid",
        onsite: '"on-site" onsite "on site"'
      };
      if (workplaceTerms[criteria.workplace]) parts.push(workplaceTerms[criteria.workplace]);
    }
    return parts.join(" ").trim() || "chemistry jobs PhD postdoc";
  }

  function googleSearchUrl(domain, criteria) {
    const phrase = searchPhrase(criteria);
    const query = "site:" + domain + " " + phrase + (criteria.location ? " " + criteria.location : "");
    return "https://www.google.com/search?q=" + encodeURIComponent(query);
  }

  function externalUrl(source, criteria) {
    if (source.kind === "linkedin") {
      const url = new URL("https://www.linkedin.com/jobs/search/");
      url.searchParams.set("keywords", searchPhrase(criteria));
      if (criteria.location) url.searchParams.set("location", criteria.location);
      return url.toString();
    }
    return googleSearchUrl(source.domain, criteria);
  }

  const SOURCE_GROUPS = [
    { label: "Academic & research", names: ["EURAXESS", "FindAPhD", "Nature Careers", "Science Careers", "jobs.ac.uk", "Academic Positions", "EuroScienceJobs", "PhDScanner", "PostdocScanner", "University & research institute careers", "X research posts"] },
    { label: "Chemistry & pharma", names: ["EFMC Job Portal", "EuroPharmaJobs", "ACS Chemistry Jobs", "Chemistry World Jobs", "Organic Chemistry Portal"] },
    { label: "General & employer platforms", names: ["LinkedIn Jobs", "Indeed", "Glassdoor", "Ashby-hosted employer boards", "Greenhouse-hosted employer boards", "Lever-hosted employer boards"] }
  ];

  function renderExternalSearches(criteria) {
    const container = $("#careers-external-searches");
    const role = criteria.role || "all";
    const relevant = EXTERNAL_SOURCES.filter(source => role === "all" || source.roles.includes(role));
    const byName = new Map(relevant.map(source => [source.name, source]));
    container.innerHTML = SOURCE_GROUPS.map(group => {
      const links = group.names.map(name => byName.get(name)).filter(Boolean);
      if (!links.length) return "";
      return '<div class="careers-source-row"><h3>' + escapeHtml(group.label) + '</h3><div class="careers-source-links">' +
        links.map(source => {
          const href = externalUrl(source, criteria);
          const action = source.kind === "linkedin" ? "Search LinkedIn Jobs" : source.kind === "x" ? "Search public posts on X" : "Find matching vacancies";
          return '<a class="careers-source-link" href="' + escapeHtml(href) + '" title="' + escapeHtml(source.description) + '" aria-label="' + escapeHtml(action + " — " + source.name) + '" target="_blank" rel="noopener noreferrer">' +
            escapeHtml(source.name) + '<span aria-hidden="true">↗</span></a>';
        }).join("") + '</div></div>';
    }).join("");
  }

  function roleMatches(job, role) {
    if (role === "all") return true;
    const value = String(job.position_type || "job").toLowerCase();
    if (role === "academic") return value === "academic" || value === "research";
    return value === role;
  }

  function jobSearchText(job) {
    return [
      job.title, job.organisation, job.organization, job.location, job.country,
      job.department, job.team, job.position_type,
      ...(Array.isArray(job.chemistry_subcategories) ? job.chemistry_subcategories : []),
      ...(Array.isArray(job.search_terms) ? job.search_terms : [])
    ].filter(Boolean).join(" ").toLowerCase();
  }

  function locationMatches(job, requestedLocation) {
    const query = requestedLocation.toLowerCase().trim();
    if (!query) return true;
    const value = [job.location, job.country, job.location_label]
      .filter(Boolean).join(" ").toLowerCase();
    if (value.includes(query)) return true;
    const continent = CONTINENT_COUNTRIES[query];
    if (continent) return continent.some(country => value.includes(country));
    const aliases = LOCATION_ALIASES[query] || [];
    if (aliases.length) return aliases.some(alias => value.includes(alias));
    for (const values of Object.values(LOCATION_ALIASES)) {
      if (values.includes(query) && values.some(alias => value.includes(alias))) return true;
    }
    return false;
  }

  function keywordMatches(job, keyword) {
    const query = keyword.toLowerCase().trim();
    if (!query) return true;
    const text = jobSearchText(job);
    if (text.includes(query)) return true;
    const aliases = {
      chemist: ["chemistry", "chemical", "cheminformatics", "chemist"],
      chemistry: ["chemist", "chemical", "cheminformatics", "chemistry"],
      modelling: ["modeling", "modelling"],
      modeling: ["modelling", "modeling"],
      medchem: ["medicinal chemistry", "medicinal chemist", "medchem"],
      postdoc: ["postdoctoral", "post-doctoral", "post doc", "postdoc"],
      phd: ["doctoral", "doctorate", "phd"]
    };
    return query.split(/\s+/).filter(Boolean).every(token => {
      if (text.includes(token)) return true;
      return (aliases[token] || []).some(variant => text.includes(variant));
    });
  }

  function filterJobs(criteria) {
    const keyword = criteria.keyword.toLowerCase();
    const field = criteria.field.toLowerCase();
    return allJobs.filter(job => {
      if (job.status && !["open", "unverified"].includes(String(job.status).toLowerCase())) return false;
      if (job.deadline) {
        const deadline = new Date(/^\d{4}-\d{2}-\d{2}$/.test(job.deadline) ? job.deadline + "T23:59:59" : job.deadline);
        if (!Number.isNaN(deadline.getTime()) && deadline.getTime() < Date.now()) return false;
      }
      if (!roleMatches(job, criteria.role)) return false;
      if (criteria.workplace !== "all" && String(job.workplace_mode || "").toLowerCase() !== criteria.workplace) return false;
      const text = jobSearchText(job);
      if (!keywordMatches(job, keyword)) return false;
      if (field && !text.includes(field)) {
        const requestedTerms = field.split(/\s+/).filter(Boolean);
        if (!requestedTerms.some(term => text.includes(term))) return false;
      }
      if (!locationMatches(job, criteria.location)) return false;
      return true;
    }).sort((a, b) => {
      const ad = Date.parse(a.published_at || a.first_seen_at || 0) || 0;
      const bd = Date.parse(b.published_at || b.first_seen_at || 0) || 0;
      return bd - ad;
    });
  }

  function safeHttpUrl(value) {
    try {
      const url = new URL(String(value || ""));
      return ["http:", "https:"].includes(url.protocol) ? url.href : "";
    } catch (_) {
      return "";
    }
  }

  function prettyDate(value) {
    if (!value) return "";
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "";
    return new Intl.DateTimeFormat(undefined, { year: "numeric", month: "short", day: "numeric" }).format(date);
  }

  function deadlineBadge(value) {
    if (!value) return '<span class="career-deadline grey">No confirmed deadline</span>';
    const date = new Date(/^\d{4}-\d{2}-\d{2}$/.test(value) ? value + "T23:59:59" : value);
    if (Number.isNaN(date.getTime())) return '<span class="career-deadline grey">Deadline not verified</span>';
    const hours = (date.getTime() - Date.now()) / 3600000;
    if (hours < 0) return "";
    const days = Math.ceil(hours / 24);
    const tone = hours <= 72 ? "red" : days <= 7 ? "orange" : "green";
    const when = prettyDate(value);
    return '<span class="career-deadline ' + tone + '">Deadline: ' + escapeHtml(when) + "</span>";
  }

  function renderJob(job) {
    const title = job.title || "Untitled vacancy";
    const organisation = job.organisation || job.organization || "Employer not specified";
    const location = job.location || job.location_label || job.country || "Location not specified";
    const position = String(job.position_type || "job").replace(/_/g, " ");
    const mode = job.workplace_mode && job.workplace_mode !== "not_disclosed"
      ? job.workplace_mode.replace(/_/g, " ") : "Workplace not disclosed";
    const published = prettyDate(job.published_at);
    const checked = prettyDate(job.source_checked_at);
    const tags = Array.isArray(job.chemistry_subcategories) ? job.chemistry_subcategories.slice(0, 3) : [];
    const source = job.source_name || "Employer feed";
    const destination = safeHttpUrl(job.apply_url || job.canonical_url);
    const deadline = deadlineBadge(job.deadline);
    const safeDestination = escapeHtml(destination || "#");
    return '<article class="career-job-card"><div class="career-job-main">' +
      '<div class="career-job-source"><span>' + escapeHtml(source) + '</span><span>·</span><span>' + escapeHtml(position) + "</span></div>" +
      '<h3><a href="' + safeDestination + '" target="_blank" rel="noopener noreferrer">' + escapeHtml(title) + "</a></h3>" +
      '<p class="career-job-employer">' + escapeHtml(organisation) + "</p>" +
      '<div class="career-job-details"><span>' + escapeHtml(location) + "</span><span>" + escapeHtml(mode) + "</span>" +
      (published ? "<span>Posted " + escapeHtml(published) + "</span>" : "") +
      (checked ? "<span>Checked " + escapeHtml(checked) + "</span>" : "") + "</div>" +
      (tags.length ? '<div class="career-job-tags">' + tags.map(tag => "<span>" + escapeHtml(tag) + "</span>").join("") + "</div>" : "") +
      "</div><div class=\"career-job-side\">" + (deadline || "") +
      (destination ? '<a class="career-apply-link" href="' + safeDestination + '" target="_blank" rel="noopener noreferrer">Original vacancy ↗</a>' : "") +
      "</div></article>";
  }

  function renderResults(criteria) {
    const results = filterJobs(criteria);
    const container = $("#careers-results");
    $("#careers-results-count").textContent = results.length + (results.length === 1 ? " vacancy" : " vacancies");
    if (!results.length) {
      const message = allJobs.length
        ? "No collected vacancies match these filters. Broaden the keywords or location, or use the source links above to check the original platforms."
        : "The employer-feed collector has not published any verified vacancies yet. You can still search the specialist platforms above using the same keywords and location.";
      container.innerHTML = '<div class="careers-empty"><h3>No matching collected vacancies</h3><p>' + escapeHtml(message) + "</p></div>";
      return;
    }
    container.innerHTML = results.map(renderJob).join("");
  }

  function updateSearchSummary(criteria) {
    const parts = [];
    if (criteria.keyword) parts.push(criteria.keyword);
    if (criteria.field) parts.push(criteria.field);
    if (criteria.role !== "all") parts.push(criteria.role);
    if (criteria.location) parts.push(criteria.location);
    if (criteria.workplace !== "all") parts.push(criteria.workplace);
    $("#careers-search-summary").textContent = parts.length ? "Search: " + parts.join(" · ") : "Showing all matching chemistry opportunities.";
  }

  function runSearch() {
    const criteria = currentCriteria();
    searchHasRun = true;
    updateSearchSummary(criteria);
    renderResults(criteria);
    renderExternalSearches(criteria);
  }

  async function loadCareers() {
    try {
      const response = await fetch("data/careers.json", { cache: "no-store" });
      if (!response.ok) throw new Error("Careers data is not available yet.");
      const data = await response.json();
      allJobs = Array.isArray(data.items) ? data.items : [];
      sourceMetadata = data;
      const generated = prettyDate(data.generated_at);
      const sourceCount = Array.isArray(data.sources_checked) ? data.sources_checked.length : 0;
      const okCount = Array.isArray(data.sources_checked)
        ? data.sources_checked.filter(source => source.status === "success").length : 0;
      if (generated) {
        $("#careers-data-status").textContent = "Last collection: " + generated + " · " + okCount + " of " + sourceCount + " registered feeds checked successfully.";
      } else {
        $("#careers-data-status").textContent = "No automated collection has been published yet. External source links are available above.";
      }
    } catch (error) {
      allJobs = [];
      sourceMetadata = null;
      $("#careers-data-status").textContent = "Collected listings are temporarily unavailable. External searches remain available.";
    }
    runSearch();
  }

  form.addEventListener("submit", event => {
    event.preventDefault();
    runSearch();
  });

  form.addEventListener("reset", () => {
    window.setTimeout(runSearch, 0);
  });

  for (const control of Object.values(input)) {
    control.addEventListener("change", () => {
      if (searchHasRun) runSearch();
    });
  }

  loadCareers();
})();