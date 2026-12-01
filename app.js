// =====================================================
// RHS TOUR AND TRAVELS
// APP.JS
// =====================================================

const RHS_WHATSAPP_NUMBER = "8801353895907";

const RHS_FACEBOOK_URL =
  "https://www.facebook.com/share/19zwvpPRVj/";


// =====================================================
// ELEMENTS
// =====================================================

const grid =
  document.getElementById("packageGrid");

const select =
  document.getElementById("packageSelect");

const bookingForm =
  document.getElementById("bookingForm");

const filters =
  document.querySelectorAll("[data-filter]");


// =====================================================
// STATE
// =====================================================

let packages = [];
let gallery = [];
let destinations = [];

let currentFilter = "all";

let currentLanguage =
  localStorage.getItem("rhsLanguage") || "en";


// =====================================================
// TRANSLATIONS
// =====================================================

const translations = {

  en: {

    allPackages: "All packages",

    hillsNature: "Hills & nature",

    waterBeach: "Water & beach",

    adventure: "Adventure",

    choosePackage: "Choose a package",

    loading: "Loading...",

    noPackages:
      "No packages available right now.",

    noGallery:
      "No gallery photos available right now.",

    noDestinations:
      "No destinations available right now.",

    destinationsTitle:
      "Explore our destinations",

    destinationsEyebrow:
      "DISCOVER BANGLADESH",

    destinationsDescription:
      "Choose a destination and discover the tours, places and experiences waiting for you.",

    viewPackages:
      "View packages",

    viewGallery:
      "View gallery",

    bookNow:
      "Book now",

    from:
      "From",

    people:
      "people",

    submit:
      "Submit booking",

    submitting:
      "Submitting...",

    bookingSuccess:
      "Booking submitted successfully.",

    bookingFailed:
      "Booking failed. Please try again.",

    openWhatsApp:
      "Open WhatsApp",

    nameRequired:
      "Please enter your name.",

    phoneRequired:
      "Please enter your phone number.",

    dateRequired:
      "Please select a travel date.",

    peopleRequired:
      "Please enter the number of people.",

    packageRequired:
      "Please select a package."

  },

  bn: {

    allPackages:
      "সব প্যাকেজ",

    hillsNature:
      "পাহাড় ও প্রকৃতি",

    waterBeach:
      "সমুদ্র ও সৈকত",

    adventure:
      "অ্যাডভেঞ্চার",

    choosePackage:
      "একটি প্যাকেজ নির্বাচন করুন",

    loading:
      "লোড হচ্ছে...",

    noPackages:
      "এই মুহূর্তে কোনো প্যাকেজ পাওয়া যায়নি।",

    noGallery:
      "এই মুহূর্তে কোনো গ্যালারি ছবি নেই।",

    noDestinations:
      "এই মুহূর্তে কোনো গন্তব্য পাওয়া যায়নি।",

    destinationsTitle:
      "আমাদের গন্তব্যসমূহ",

    destinationsEyebrow:
      "বাংলাদেশ আবিষ্কার করুন",

    destinationsDescription:
      "একটি গন্তব্য নির্বাচন করুন এবং সেখানে থাকা ট্যুর, দর্শনীয় স্থান ও অভিজ্ঞতাগুলো দেখুন।",

    viewPackages:
      "প্যাকেজ দেখুন",

    viewGallery:
      "গ্যালারি দেখুন",

    bookNow:
      "বুক করুন",

    from:
      "থেকে",

    people:
      "জন",

    submit:
      "বুকিং জমা দিন",

    submitting:
      "জমা হচ্ছে...",

    bookingSuccess:
      "বুকিং সফলভাবে জমা হয়েছে।",

    bookingFailed:
      "বুকিং ব্যর্থ হয়েছে। আবার চেষ্টা করুন।",

    openWhatsApp:
      "WhatsApp খুলুন",

    nameRequired:
      "আপনার নাম লিখুন।",

    phoneRequired:
      "আপনার ফোন নম্বর লিখুন।",

    dateRequired:
      "ভ্রমণের তারিখ নির্বাচন করুন।",

    peopleRequired:
      "কতজন যাবেন তা লিখুন।",

    packageRequired:
      "একটি প্যাকেজ নির্বাচন করুন।"

  }

};


// =====================================================
// STATIC TRANSLATIONS
// =====================================================

const staticTranslations = {

  "Home": "হোম",
  "Packages": "প্যাকেজ",
  "Gallery": "গ্যালারি",
  "About": "আমাদের সম্পর্কে",
  "Contact": "যোগাযোগ",
  "Book your trip": "আপনার ট্রিপ বুক করুন",
  "Book Your Trip": "আপনার ট্রিপ বুক করুন",
  "Explore Bangladesh": "বাংলাদেশ ঘুরে দেখুন",
  "Travel with us": "আমাদের সাথে ভ্রমণ করুন",
  "Travel": "ভ্রমণ",
  "Tour": "ট্যুর",
  "Tours": "ট্যুরসমূহ",
  "Travel & Tours": "ট্রাভেল ও ট্যুর",
  "Tour and Travels": "ট্যুর অ্যান্ড ট্রাভেলস",
  "Beautiful Bangladesh": "সুন্দর বাংলাদেশ",
  "Discover": "আবিষ্কার করুন",
  "Explore": "ঘুরে দেখুন",
  "Contact us": "যোগাযোগ করুন",
  "Send enquiry": "জিজ্ঞাসা পাঠান",
  "Send Enquiry": "জিজ্ঞাসা পাঠান",
  "Customer Enquiries": "কাস্টমার জিজ্ঞাসা",
  "Price": "মূল্য",
  "Category": "ক্যাটাগরি",
  "Description": "বিবরণ",
  "Name": "নাম",
  "Phone": "ফোন",
  "Email": "ইমেইল",
  "Date": "তারিখ",
  "Travel date": "ভ্রমণের তারিখ",
  "People": "জনসংখ্যা",
  "Message": "বার্তা",
  "Optional": "ঐচ্ছিক",
  "Submit": "জমা দিন",
  "Submit booking": "বুকিং জমা দিন",
  "Book Now": "বুক করুন",
  "Gallery": "গ্যালারি",
  "Our Gallery": "আমাদের গ্যালারি",
  "Follow us": "আমাদের অনুসরণ করুন",
  "WhatsApp": "WhatsApp",
  "Facebook": "Facebook",
  "Bangladesh": "বাংলাদেশ",
  "Adventure": "অ্যাডভেঞ্চার",
  "Hills & nature": "পাহাড় ও প্রকৃতি",
  "Water & beach": "সমুদ্র ও সৈকত",
  "All packages": "সব প্যাকেজ"

};


// =====================================================
// HTML ESCAPE
// =====================================================

function escapeHTML(value) {

  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");

}


// =====================================================
// LANGUAGE
// =====================================================

function t(key) {

  return (
    translations[currentLanguage]?.[key] ||
    translations.en[key] ||
    key
  );

}


function setLanguage(language) {

  if (
    language !== "en" &&
    language !== "bn"
  ) {
    language = "en";
  }

  currentLanguage = language;

  localStorage.setItem(
    "rhsLanguage",
    language
  );

  updateLanguage();

  renderDestinations();

  renderPackages();

  populatePackageSelect();

  renderGallery();

  updateLanguageSwitcher();

}


function updateLanguage() {

  const elements =
    document.querySelectorAll(
      "[data-en][data-bn]"
    );

  elements.forEach(function (element) {

    const text =
      currentLanguage === "bn"
        ? element.getAttribute("data-bn")
        : element.getAttribute("data-en");

    if (text !== null) {
      element.textContent = text;
    }

  });

  translateStaticText();

}


function translateStaticText() {

  if (currentLanguage !== "bn") {
    return;
  }

  const walker =
    document.createTreeWalker(
      document.body,
      NodeFilter.SHOW_TEXT
    );

  const nodes = [];

  while (walker.nextNode()) {
    nodes.push(walker.currentNode);
  }

  nodes.forEach(function (node) {

    const text =
      node.nodeValue.trim();

    if (!text) {
      return;
    }

    if (
      staticTranslations[text]
    ) {

      node.nodeValue =
        node.nodeValue.replace(
          text,
          staticTranslations[text]
        );

    }

  });

}


// =====================================================
// LANGUAGE SWITCHER
// =====================================================

function createLanguageSwitcher() {

  if (
    document.getElementById(
      "rhsLanguageSwitcher"
    )
  ) {
    return;
  }

  const wrapper =
    document.createElement("div");

  wrapper.id =
    "rhsLanguageSwitcher";

  wrapper.style.position =
    "fixed";

  wrapper.style.right =
    "18px";

  wrapper.style.bottom =
    "18px";

  wrapper.style.zIndex =
    "99999";

  wrapper.style.display =
    "flex";

  wrapper.style.gap =
    "5px";

  wrapper.style.padding =
    "5px";

  wrapper.style.borderRadius =
    "999px";

  wrapper.style.background =
    "rgba(255,255,255,.95)";

  wrapper.style.boxShadow =
    "0 5px 20px rgba(0,0,0,.15)";


  const enButton =
    document.createElement("button");

  enButton.type =
    "button";

  enButton.textContent =
    "EN";

  enButton.id =
    "rhsLangEN";

  enButton.style.cursor =
    "pointer";


  const bnButton =
    document.createElement("button");

  bnButton.type =
    "button";

  bnButton.textContent =
    "বাংলা";

  bnButton.id =
    "rhsLangBN";

  bnButton.style.cursor =
    "pointer";


  enButton.addEventListener(
    "click",
    function () {
      setLanguage("en");
    }
  );


  bnButton.addEventListener(
    "click",
    function () {
      setLanguage("bn");
    }
  );


  wrapper.appendChild(enButton);
  wrapper.appendChild(bnButton);

  document.body.appendChild(wrapper);

}


function updateLanguageSwitcher() {

  const enButton =
    document.getElementById(
      "rhsLangEN"
    );

  const bnButton =
    document.getElementById(
      "rhsLangBN"
    );

  if (!enButton || !bnButton) {
    return;
  }

  enButton.style.fontWeight =
    currentLanguage === "en"
      ? "700"
      : "400";

  bnButton.style.fontWeight =
    currentLanguage === "bn"
      ? "700"
      : "400";

}


// =====================================================
// FACEBOOK LINKS
// =====================================================

function setupFacebookLinks() {

  const links =
    document.querySelectorAll(
      'a[href*="facebook.com"]'
    );

  links.forEach(function (link) {

    link.href =
      RHS_FACEBOOK_URL;

    link.target =
      "_blank";

    link.rel =
      "noopener noreferrer";

  });

}


// =====================================================
// DATE FIELD
// =====================================================

function setupDateField() {

  const dateInput =
    document.querySelector(
      'input[name="date"]'
    ) ||
    document.querySelector(
      'input[name="travel_date"]'
    );

  if (!dateInput) {
    return;
  }

  const today =
    new Date();

  const year =
    today.getFullYear();

  const month =
    String(
      today.getMonth() + 1
    ).padStart(2, "0");

  const day =
    String(
      today.getDate()
    ).padStart(2, "0");

  dateInput.min =
    `${year}-${month}-${day}`;

}


// =====================================================
// PEOPLE FIELD
// =====================================================

function setupPeopleField() {

  const peopleInput =
    document.querySelector(
      'input[name="people"]'
    );

  if (!peopleInput) {
    return;
  }

  peopleInput.min =
    "1";

  if (!peopleInput.value) {
    peopleInput.value =
      "1";
  }

}


// =====================================================
// MONEY
// =====================================================

function formatMoney(value) {

  const number =
    Number(value);

  if (
    !Number.isFinite(number)
  ) {
    return "";
  }

  return new Intl.NumberFormat(
    "en-BD"
  ).format(number);

}


// =====================================================
// DESTINATION HELPERS
// =====================================================

function destinationName(destination) {

  return (
    destination?.name ||
    "Destination"
  );

}


function destinationDescription(destination) {

  return (
    destination?.description ||
    ""
  );

}


function destinationImage(destination) {

  return (
    destination?.image ||
    ""
  );

}


// =====================================================
// CREATE DESTINATION SECTION
// =====================================================

function createDestinationSection() {

  if (
    document.getElementById(
      "rhsDestinationsSection"
    )
  ) {
    return;
  }


  const packageSection =
    document.querySelector(
      ".packages-section"
    );


  if (!packageSection) {
    return;
  }


  const section =
    document.createElement("section");

  section.className =
    "section destinations-section";

  section.id =
    "rhsDestinationsSection";


  const head =
    document.createElement("div");

  head.className =
    "section-head";


  const content =
    document.createElement("div");


  const eyebrow =
    document.createElement("div");

  eyebrow.className =
    "eyebrow";

  eyebrow.textContent =
    t("destinationsEyebrow");


  const title =
    document.createElement("h2");

  title.innerHTML =
    `${escapeHTML(
      t("destinationsTitle")
    )} <em>with RHS</em>`;


  const description =
    document.createElement("p");

  description.textContent =
    t("destinationsDescription");


  content.appendChild(
    eyebrow
  );

  content.appendChild(
    title
  );

  content.appendChild(
    description
  );


  head.appendChild(
    content
  );


  const grid =
    document.createElement("div");

  grid.id =
    "destinationGrid";

  grid.className =
    "destination-grid";


  section.appendChild(
    head
  );

  section.appendChild(
    grid
  );


  packageSection.parentNode.insertBefore(
    section,
    packageSection
  );

}


// =====================================================
// LOAD DESTINATIONS
// =====================================================

async function loadDestinations() {

  createDestinationSection();


  const container =
    document.getElementById(
      "destinationGrid"
    );


  if (!container) {
    return;
  }


  container.innerHTML =
    `<p>${escapeHTML(
      t("loading")
    )}</p>`;


  try {

    const response =
      await fetch(
        "/api/destinations",
        {
          method: "GET",
          headers: {
            "Accept":
              "application/json"
          },
          cache: "no-store"
        }
      );


    if (!response.ok) {

      throw new Error(
        "Could not load destinations."
      );

    }


    const data =
      await response.json();


    if (
      data &&
      Array.isArray(
        data.destinations
      )
    ) {

      destinations =
        data.destinations;

    } else {

      destinations = [];

    }


    renderDestinations();

  } catch (error) {

    console.error(
      "Destination loading error:",
      error
    );

    destinations = [];

    renderDestinations();

  }

}


// =====================================================
// RENDER DESTINATIONS
// =====================================================

function renderDestinations() {

  createDestinationSection();


  const container =
    document.getElementById(
      "destinationGrid"
    );


  if (!container) {
    return;
  }


  container.innerHTML =
    "";


  if (!destinations.length) {

    container.innerHTML =
      `<p>${escapeHTML(
        t("noDestinations")
      )}</p>`;

    return;

  }


  destinations.forEach(
    function (destination) {

      const card =
        document.createElement(
          "article"
        );

      card.className =
        "destination-card";


      const image =
        document.createElement(
          "img"
        );

      image.className =
        "destination-image";

      image.loading =
        "lazy";

      image.alt =
        destinationName(
          destination
        );

      image.src =
        destinationImage(
          destination
        );


      const body =
        document.createElement(
          "div"
        );

      body.className =
        "destination-body";


      const title =
        document.createElement(
          "h3"
        );

      title.textContent =
        destinationName(
          destination
        );


      const description =
        document.createElement(
          "p"
        );

      description.className =
        "destination-description";

      description.textContent =
        destinationDescription(
          destination
        );


      const actions =
        document.createElement(
          "div"
        );

      actions.className =
        "destination-actions";


      const packagesLink =
        document.createElement(
          "a"
        );

      packagesLink.className =
        "destination-link";

      packagesLink.href =
        `packages.html?destination=${encodeURIComponent(
          destination.id
        )}`;

      packagesLink.textContent =
        t("viewPackages") +
        " →";


      const galleryLink =
        document.createElement(
          "a"
        );

      galleryLink.className =
        "destination-link";

      galleryLink.href =
        `gallery.html?destination=${encodeURIComponent(
          destination.id
        )}`;

      galleryLink.textContent =
        t("viewGallery") +
        " →";


      actions.appendChild(
        packagesLink
      );

      actions.appendChild(
        galleryLink
      );


      body.appendChild(
        title
      );

      if (
        destinationDescription(
          destination
        )
      ) {

        body.appendChild(
          description
        );

      }

      body.appendChild(
        actions
      );


      card.appendChild(
        image
      );

      card.appendChild(
        body
      );


      container.appendChild(
        card
      );

    }
  );

}


// =====================================================
// PACKAGE HELPERS
// =====================================================

function packageName(pkg) {

  return (
    pkg.name ||
    "Tour Package"
  );

}


function packageCategory(pkg) {

  return String(
    pkg.category ||
    ""
  ).toLowerCase();

}


function packageDescription(pkg) {

  return (
    pkg.description ||
    ""
  );

}


function packageTag(pkg) {

  return (
    pkg.tag ||
    ""
  );

}


function packagePrice(pkg) {

  const value =
    Number(pkg.price);

  if (
    !Number.isFinite(value)
  ) {
    return 0;
  }

  return value;

}


// =====================================================
// FILTER
// =====================================================

function setupPackageFilters() {

  if (!filters.length) {
    return;
  }

  filters.forEach(function (button) {

    button.addEventListener(
      "click",
      function () {

        currentFilter =
          button.dataset.filter ||
          "all";

        filters.forEach(
          function (item) {
            item.classList.remove(
              "active"
            );
          }
        );

        button.classList.add(
          "active"
        );

        renderPackages();

      }
    );

  });

}


// =====================================================
// LOAD PACKAGES
// =====================================================

async function loadPackages() {

  if (!grid) {
    return;
  }

  grid.innerHTML =
    `<p>${escapeHTML(
      t("loading")
    )}</p>`;

  try {

    const response =
      await fetch(
        "/api/packages",
        {
          method: "GET",
          headers: {
            "Accept":
              "application/json"
          },
          cache: "no-store"
        }
      );


    if (!response.ok) {

      throw new Error(
        "Could not load packages."
      );

    }


    const data =
      await response.json();


    if (
      data &&
      Array.isArray(
        data.packages
      )
    ) {

      packages =
        data.packages;

    } else {

      packages = [];

    }


    renderPackages();

    populatePackageSelect();

  } catch (error) {

    console.error(
      "Package loading error:",
      error
    );

    packages = [];

    grid.innerHTML =
      `<p>${escapeHTML(
        t("noPackages")
      )}</p>`;

  }

}


// =====================================================
// RENDER PACKAGES
// =====================================================

function renderPackages() {

  if (!grid) {
    return;
  }


  let visiblePackages =
    packages.slice();


  if (
    currentFilter !== "all"
  ) {

    visiblePackages =
      visiblePackages.filter(
        function (pkg) {

          return (
            packageCategory(pkg) ===
            currentFilter
          );

        }
      );

  }


  if (!visiblePackages.length) {

    grid.innerHTML =
      `<p>${escapeHTML(
        t("noPackages")
      )}</p>`;

    return;

  }


  grid.innerHTML = "";


  visiblePackages.forEach(
    function (pkg) {

      const card =
        document.createElement(
          "article"
        );

      card.className =
        "package-card";


      const image =
        document.createElement(
          "img"
        );

      image.className =
        "package-image";

      image.loading =
        "lazy";

      image.alt =
        packageName(pkg);

      image.src =
        pkg.image || "";


      const body =
        document.createElement(
          "div"
        );

      body.className =
        "package-body";


      const tag =
        packageTag(pkg);

      if (tag) {

        const tagElement =
          document.createElement(
            "span"
          );

        tagElement.className =
          "package-tag";

        tagElement.textContent =
          tag;

        body.appendChild(
          tagElement
        );

      }


      const title =
        document.createElement(
          "h3"
        );

      title.textContent =
        packageName(pkg);


      const category =
        document.createElement(
          "div"
        );

      category.className =
        "package-category";

      category.textContent =
        packageCategory(pkg);


      const description =
        document.createElement(
          "p"
        );

      description.className =
        "package-description";

      description.textContent =
        packageDescription(pkg);


      const footer =
        document.createElement(
          "div"
        );

      footer.className =
        "package-footer";


      const price =
        document.createElement(
          "div"
        );

      price.className =
        "package-price";


      const priceValue =
        packagePrice(pkg);


      if (priceValue > 0) {

        price.textContent =
          `${pkg.price_label || t("from")} ৳${formatMoney(priceValue)}`;

      } else {

        price.textContent =
          "Contact us";

      }


      const button =
        document.createElement(
          "button"
        );

      button.type =
        "button";

      button.className =
        "package-book-button";

      button.textContent =
        t("bookNow");


      button.addEventListener(
        "click",
        function () {

          selectPackage(
            pkg.id
          );

        }
      );


      footer.appendChild(
        price
      );

      footer.appendChild(
        button
      );


      body.appendChild(
        title
      );

      body.appendChild(
        category
      );

      body.appendChild(
        description
      );

      body.appendChild(
        footer
      );


      card.appendChild(
        image
      );

      card.appendChild(
        body
      );


      grid.appendChild(
        card
      );

    }
  );

}


// =====================================================
// SELECT PACKAGE
// =====================================================

function selectPackage(id) {

  if (!select) {
    return;
  }

  select.value =
    id;

  if (
    bookingForm
  ) {

    bookingForm.scrollIntoView(
      {
        behavior: "smooth",
        block: "start"
      }
    );

  }

}


// =====================================================
// POPULATE BOOKING SELECT
// =====================================================

function populatePackageSelect() {

  if (!select) {
    return;
  }


  const oldValue =
    select.value;


  select.innerHTML =
    "";


  const firstOption =
    document.createElement(
      "option"
    );

  firstOption.value =
    "";

  firstOption.textContent =
    t("choosePackage");

  firstOption.disabled =
    false;

  firstOption.selected =
    true;


  select.appendChild(
    firstOption
  );


  packages.forEach(
    function (pkg) {

      const option =
        document.createElement(
          "option"
        );

      option.value =
        pkg.id;

      option.textContent =
        `${packageName(pkg)}${
          packagePrice(pkg) > 0
            ? ` — ৳${formatMoney(
                packagePrice(pkg)
              )}`
            : ""
        }`;


      select.appendChild(
        option
      );

    }
  );


  if (
    oldValue &&
    packages.some(
      function (pkg) {
        return pkg.id === oldValue;
      }
    )
  ) {

    select.value =
      oldValue;

  }

}


// =====================================================
// GALLERY CONTAINER
// =====================================================

function getGalleryContainer() {

  const ids = [
    "galleryGrid",
    "galleryRows",
    "photoGallery"
  ];


  for (
    let i = 0;
    i < ids.length;
    i++
  ) {

    const element =
      document.getElementById(
        ids[i]
      );

    if (element) {
      return element;
    }

  }


  const classes = [
    ".gallery-grid",
    ".gallery-items",
    ".gallery-list"
  ];


  for (
    let i = 0;
    i < classes.length;
    i++
  ) {

    const element =
      document.querySelector(
        classes[i]
      );

    if (element) {
      return element;
    }

  }


  return null;

}


// =====================================================
// LOAD GALLERY
// =====================================================

async function loadGallery() {

  try {

    const response =
      await fetch(
        "/api/gallery",
        {
          method: "GET",
          headers: {
            "Accept":
              "application/json"
          },
          cache: "no-store"
        }
      );


    if (!response.ok) {
      throw new Error(
        "Could not load gallery."
      );
    }


    const data =
      await response.json();


    gallery =
      Array.isArray(
        data.gallery
      )
        ? data.gallery
        : [];


    renderGallery();

  } catch (error) {

    console.error(
      "Gallery loading error:",
      error
    );

    gallery = [];

    renderGallery();

  }

}


// =====================================================
// RENDER GALLERY
// =====================================================

function renderGallery() {

  const container =
    getGalleryContainer();


  if (!container) {
    return;
  }


  container.innerHTML =
    "";


  if (!gallery.length) {

    container.innerHTML =
      `<p>${escapeHTML(
        t("noGallery")
      )}</p>`;

    return;

  }


  gallery.forEach(
    function (item) {

      const wrapper =
        document.createElement(
          "figure"
        );

      wrapper.className =
        "gallery-item";


      const image =
        document.createElement(
          "img"
        );

      image.src =
        item.image_url ||
        item.image ||
        "";

      image.alt =
        item.title ||
        item.caption ||
        "RHS Tour and Travels";


      image.loading =
        "lazy";


      const caption =
        item.title ||
        item.caption ||
        "";


      wrapper.appendChild(
        image
      );


      if (caption) {

        const figcaption =
          document.createElement(
            "figcaption"
          );

        figcaption.textContent =
          caption;

        wrapper.appendChild(
          figcaption
        );

      }


      container.appendChild(
        wrapper
      );

    }
  );

}


// =====================================================
// GET FORM VALUE
// =====================================================

function getFormValue(
  name
) {

  if (!bookingForm) {
    return "";
  }


  const element =
    bookingForm.querySelector(
      `[name="${name}"]`
    );


  return element
    ? element.value.trim()
    : "";

}


// =====================================================
// BOOKING SUBMIT
// =====================================================

async function handleBookingSubmit(
  event
) {

  event.preventDefault();


  if (!bookingForm) {
    return;
  }


  const submitButton =
    event.submitter ||
    bookingForm.querySelector(
      'button[type="submit"]'
    );


  const packageId =
    getFormValue("package");


  const customerName =
    getFormValue("name");


  const phone =
    getFormValue("phone");


  const travelDate =
    getFormValue("date");


  const people =
    getFormValue("people");


  const email =
    getFormValue("email");


  const message =
    getFormValue("message");


  if (!packageId) {

    alert(
      t("packageRequired")
    );

    return;

  }


  if (!customerName) {

    alert(
      t("nameRequired")
    );

    return;

  }


  if (!phone) {

    alert(
      t("phoneRequired")
    );

    return;

  }


  if (!travelDate) {

    alert(
      t("dateRequired")
    );

    return;

  }


  if (
    !people ||
    Number(people) < 1
  ) {

    alert(
      t("peopleRequired")
    );

    return;

  }


  const selectedPackage =
    packages.find(
      function (pkg) {
        return (
          pkg.id === packageId
        );
      }
    );


  if (!selectedPackage) {

    alert(
      "Selected package was not found."
    );

    return;

  }


  const oldText =
    submitButton
      ? submitButton.textContent
      : "";


  if (submitButton) {

    submitButton.disabled =
      true;

    submitButton.textContent =
      t("submitting");

  }


  try {

    const response =
      await fetch(
        "/api/bookings",
        {
          method: "POST",

          headers: {
            "content-type":
              "application/json",

            "accept":
              "application/json"
          },

          body:
            JSON.stringify({

              package_id:
                selectedPackage.id,

              package_name:
                packageName(
                  selectedPackage
                ),

              customer_name:
                customerName,

              phone:
                phone,

              travel_date:
                travelDate,

              people:
                Number(people),

              email:
                email,

              message:
                message

            })

        }
      );


    let data = {};

    try {
      data =
        await response.json();
    } catch {
      data = {};
    }


    if (
      !response.ok ||
      !data.ok
    ) {

      throw new Error(
        data.message ||
        data.error ||
        t("bookingFailed")
      );

    }


    const bookingId =
      data.booking_id;


    if (!bookingId) {

      throw new Error(
        "Booking was created but no booking ID was returned."
      );

    }


    /*
     * If the package has a price,
     * continue to the payment page.
     */

    const price =
      packagePrice(
        selectedPackage
      );


    if (price > 0) {

      const params =
        new URLSearchParams();


      params.set(
        "booking_id",
        bookingId
      );


      window.location.href =
        `/payment.html?${params.toString()}`;


      return;

    }


    /*
     * Free / contact packages:
     * open WhatsApp after booking.
     */

    const whatsappMessage =
      [
        "RHS TOUR AND TRAVELS - NEW BOOKING",
        "",
        `Booking ID: ${bookingId}`,
        `Package: ${packageName(selectedPackage)}`,
        `Name: ${customerName}`,
        `Phone: ${phone}`,
        `Travel Date: ${travelDate}`,
        `People: ${people}`,
        email
          ? `Email: ${email}`
          : "",
        message
          ? `Message: ${message}`
          : ""
      ]
        .filter(Boolean)
        .join("\n");


    const whatsappURL =
      `https://wa.me/${RHS_WHATSAPP_NUMBER}?text=${encodeURIComponent(
        whatsappMessage
      )}`;


    alert(
      t("bookingSuccess") +
      `\n\nBooking ID: ${bookingId}`
    );


    window.open(
      whatsappURL,
      "_blank"
    );


    bookingForm.reset();

    setupPeopleField();

  } catch (error) {

    console.error(
      "Booking error:",
      error
    );


    alert(
      error.message ||
      t("bookingFailed")
    );

  } finally {

    if (submitButton) {

      submitButton.disabled =
        false;

      submitButton.textContent =
        oldText ||
        t("submit");

    }

  }

}


// =====================================================
// BOOKING FORM
// =====================================================

function setupBookingForm() {

  if (!bookingForm) {
    return;
  }


  bookingForm.addEventListener(
    "submit",
    handleBookingSubmit
  );

}


// =====================================================
// INITIALIZE
// =====================================================

async function initRHS() {

  createLanguageSwitcher();

  setupFacebookLinks();

  setupDateField();

  setupPeopleField();

  setupPackageFilters();

  setupBookingForm();

  updateLanguage();

  updateLanguageSwitcher();


  await Promise.allSettled([
    loadDestinations(),
    loadPackages(),
    loadGallery()
  ]);

}


// =====================================================
// START APP
// =====================================================

if (
  document.readyState ===
  "loading"
) {

  document.addEventListener(
    "DOMContentLoaded",
    initRHS
  );

} else {

  initRHS();

}
