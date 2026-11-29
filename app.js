// RHS contact details
const RHS_WHATSAPP_NUMBER = "8801353895907";
const RHS_FACEBOOK_URL = "https://www.facebook.com/share/19zwvpPRVj/";


// =========================
// LANGUAGE SYSTEM
// =========================

let currentLanguage =
  localStorage.getItem("rhsLanguage") || "en";

const translations = {

  en: {
    topbar1: "✦ Discover Bangladesh with RHS",
    topbar2: "Easy booking · Friendly service · Memorable journeys",

    home: "Home",
    packagesNav: "Tour Packages",
    aboutNav: "About us",
    galleryNav: "Gallery",
    contactNav: "Contact",
    exploreTrips: "Explore trips ↗",

    heroEyebrow: "TRAVEL MORE · WORRY LESS",
    heroTitle: "Find your next",
    heroTitle2: "beautiful escape.",
    heroText:
      "From misty hills and quiet rivers to golden beaches and unforgettable adventures, discover the beauty of Bangladesh with RHS TOUR AND TRAVELS.",
    explorePackages: "Explore packages →",
    discoverRHS: "Discover RHS ↗",
    heroProofTitle: "Journeys made memorable",
    heroProofText:
      "Thoughtfully planned group tours across Bangladesh",
    heroNote1: "YOUR NEXT STORY STARTS HERE",
    heroNote2: "Explore · Experience · Remember",

    searchTitle: "Where do you want to go?",
    searchText:
      "Choose a destination and discover your next journey",
    findTour: "Find a tour →",

    packagesEyebrow: "HANDPICKED FOR YOU",
    packagesTitle: "Explore our",
    packagesTitle2: "tour packages",
    packagesText:
      "Beautiful destinations. Thoughtful planning. Memories waiting to be made.",
    customTrip: "Need a custom trip? ↗",

    allPackages: "All packages",
    hills: "Hills & nature",
    water: "Water & beach",
    adventure: "Adventure",

    priceNote:
      "Prices and dates may vary by departure. Confirm the latest details with our team before payment.",

    aboutEyebrow: "WHY TRAVEL WITH RHS?",
    aboutTitle: "Good trips are about",
    aboutTitle2: "the moments.",
    aboutText:
      "We believe travel is more than reaching a destination. It is the people you meet, the views you remember, the stories you tell and the moments you share.",

    feature1Title: "Clear package information",
    feature1Text:
      "Know the price, itinerary and inclusions before you book.",

    feature2Title: "Easy booking assistance",
    feature2Text:
      "Talk directly with our team about your travel plans and questions.",

    feature3Title: "Group travel experiences",
    feature3Text:
      "Explore Bangladesh together and make memories worth keeping.",

    galleryEyebrow: "A GLIMPSE OF BANGLADESH",
    galleryTitle: "Places that make you",
    galleryTitle2: "feel alive.",
    galleryText: "Get inspired for your next journey.",

    gallery1: "Hills & waterfalls",
    gallery2: "Blue horizons",
    gallery3: "Green escapes",
    gallery4: "River adventures",

    bannerEyebrow: "LET'S PLAN YOUR NEXT ADVENTURE",
    bannerTitle: "Your seat to a new",
    bannerTitle2: "experience awaits.",
    choosePackage: "Choose your package →",

    contactEyebrow: "WE'RE HERE TO HELP",
    contactTitle: "Let's talk about",
    contactTitle2: "your next trip.",
    contactText:
      "Have a question about a package, payment or departure date? Send us a message and our team can assist you.",

    whatsapp: "WhatsApp",
    whatsappText:
      "Chat with our travel team · 01353895907",

    facebook: "Facebook",
    facebookText: "Follow RHS TOUR AND TRAVELS",

    callTeam: "Call our team",
    email: "Email",

    bookingTitle: "Start your booking",
    bookingSubtitle:
      "Share your details. No account required.",

    choosePackageLabel: "Choose a package",
    selectPackage: "Select a tour package",

    fullName: "Your full name",
    namePlaceholder: "Enter your name",

    phone: "Phone number",
    phonePlaceholder: "01XXXXXXXXX",

    travelDate: "Travel date",
    travellers: "Travellers",

    emailAddress: "Email address",
    emailPlaceholder: "you@example.com",

    message: "Message",
    messagePlaceholder:
      "Any questions or special requests?",

    optional: "(optional)",

    advanceText:
      "Advance payment is generally 50% of the package total. Our team will confirm the final amount and payment instructions.",

    bookingOptions: "Choose how you want to book",

    whatsappBooking: "📱 Book via WhatsApp →",
    onlineBooking: "💳 Pay & Book Online →",

    disclaimer:
      "WhatsApp booking sends your booking details directly to our team. Online payment takes you to the secure payment information page.",

    footerText:
      "Explore more. Experience more.",
    footerText2:
      "Make memories with RHS.",
    backTop: "Back to top ↑",

    footerMade:
      "Made for curious travellers in Bangladesh.",

    developer:
      "Developed by RIFAT HASAN SRIJON",

    bookNow: "Book now →",
    from: "From",
    perPerson: " / person",
    seasonal: "Seasonal reference:",
    contactUs: "Contact us",

    loading: "Loading tour packages...",
    noPackages: "No tour packages available.",
    packageError:
      "Tour packages could not be loaded. Please try again later.",

    selectWarning:
      "Please select a tour package.",

    submitting:
      "Submitting your booking…",

    bookingSaved:
      "Booking saved. WhatsApp is opening. Your booking is not confirmed until RHS staff confirms it.",

    paymentOpening:
      "Booking saved. Opening secure payment page…",

    paymentUnavailable:
      "This package does not have a fixed online payment amount yet. Please contact RHS on WhatsApp.",

    bookingError:
      "Your booking could not be saved:"
  },


  bn: {
    topbar1: "✦ RHS-এর সাথে বাংলাদেশ আবিষ্কার করুন",
    topbar2: "সহজ বুকিং · বন্ধুত্বপূর্ণ সেবা · স্মরণীয় ভ্রমণ",

    home: "হোম",
    packagesNav: "ট্যুর প্যাকেজ",
    aboutNav: "আমাদের সম্পর্কে",
    galleryNav: "গ্যালারি",
    contactNav: "যোগাযোগ",
    exploreTrips: "ভ্রমণ দেখুন ↗",

    heroEyebrow: "আরও ভ্রমণ করুন · কম চিন্তা করুন",
    heroTitle: "আপনার পরবর্তী",
    heroTitle2: "সুন্দর গন্তব্য খুঁজুন।",
    heroText:
      "কুয়াশাচ্ছন্ন পাহাড়, শান্ত নদী, সোনালি সমুদ্রসৈকত এবং দারুণ সব অ্যাডভেঞ্চারের মাধ্যমে RHS TOUR AND TRAVELS-এর সাথে বাংলাদেশের সৌন্দর্য আবিষ্কার করুন।",
    explorePackages: "প্যাকেজ দেখুন →",
    discoverRHS: "RHS সম্পর্কে জানুন ↗",
    heroProofTitle: "ভ্রমণ হোক স্মরণীয়",
    heroProofText:
      "বাংলাদেশজুড়ে যত্নসহকারে পরিকল্পিত গ্রুপ ট্যুর",
    heroNote1: "আপনার পরবর্তী গল্প এখান থেকেই শুরু",
    heroNote2: "আবিষ্কার করুন · উপভোগ করুন · মনে রাখুন",

    searchTitle: "কোথায় যেতে চান?",
    searchText:
      "একটি গন্তব্য বেছে নিয়ে আপনার পরবর্তী ভ্রমণ আবিষ্কার করুন",
    findTour: "ট্যুর খুঁজুন →",

    packagesEyebrow: "আপনার জন্য বাছাই করা",
    packagesTitle: "আমাদের",
    packagesTitle2: "ট্যুর প্যাকেজ দেখুন",
    packagesText:
      "সুন্দর গন্তব্য। যত্নশীল পরিকল্পনা। অপেক্ষায় থাকা অসাধারণ স্মৃতি।",
    customTrip: "নিজের মতো ট্রিপ চান? ↗",

    allPackages: "সব প্যাকেজ",
    hills: "পাহাড় ও প্রকৃতি",
    water: "সমুদ্র ও পানি",
    adventure: "অ্যাডভেঞ্চার",

    priceNote:
      "ভ্রমণের তারিখ অনুযায়ী মূল্য পরিবর্তিত হতে পারে। পেমেন্টের আগে আমাদের টিমের কাছ থেকে সর্বশেষ তথ্য নিশ্চিত করুন।",

    aboutEyebrow: "কেন RHS-এর সাথে ভ্রমণ করবেন?",
    aboutTitle: "ভালো ভ্রমণ মানে",
    aboutTitle2: "সুন্দর মুহূর্ত।",
    aboutText:
      "আমাদের কাছে ভ্রমণ শুধু একটি গন্তব্যে পৌঁছানো নয়। এটি নতুন মানুষের সাথে পরিচয়, মনে রাখার মতো দৃশ্য, বলা যায় এমন গল্প এবং একসাথে কাটানো সুন্দর মুহূর্ত।",

    feature1Title: "পরিষ্কার প্যাকেজ তথ্য",
    feature1Text:
      "বুকিংয়ের আগে মূল্য, ভ্রমণ পরিকল্পনা এবং সুবিধাগুলো জেনে নিন।",

    feature2Title: "সহজ বুকিং সহায়তা",
    feature2Text:
      "আপনার ভ্রমণ পরিকল্পনা ও প্রশ্ন নিয়ে সরাসরি আমাদের টিমের সাথে কথা বলুন।",

    feature3Title: "গ্রুপ ভ্রমণের অভিজ্ঞতা",
    feature3Text:
      "একসাথে বাংলাদেশ ঘুরে দেখুন এবং মনে রাখার মতো স্মৃতি তৈরি করুন।",

    galleryEyebrow: "বাংলাদেশের এক ঝলক",
    galleryTitle: "যেসব জায়গা আপনাকে",
    galleryTitle2: "প্রাণবন্ত করে তুলবে।",
    galleryText: "আপনার পরবর্তী ভ্রমণের জন্য অনুপ্রেরণা নিন।",

    gallery1: "পাহাড় ও ঝরনা",
    gallery2: "নীল সমুদ্রের দিগন্ত",
    gallery3: "সবুজের মাঝে ভ্রমণ",
    gallery4: "নদীর অ্যাডভেঞ্চার",

    bannerEyebrow: "চলুন আপনার পরবর্তী অ্যাডভেঞ্চার পরিকল্পনা করি",
    bannerTitle: "নতুন একটি",
    bannerTitle2: "অভিজ্ঞতা আপনার অপেক্ষায়।",
    choosePackage: "আপনার প্যাকেজ বেছে নিন →",

    contactEyebrow: "আমরা সাহায্য করতে প্রস্তুত",
    contactTitle: "আপনার পরবর্তী",
    contactTitle2: "ভ্রমণ নিয়ে কথা বলি।",
    contactText:
      "প্যাকেজ, পেমেন্ট অথবা ভ্রমণের তারিখ সম্পর্কে কোনো প্রশ্ন আছে? আমাদের মেসেজ করুন, আমাদের টিম আপনাকে সাহায্য করবে।",

    whatsapp: "হোয়াটসঅ্যাপ",
    whatsappText:
      "আমাদের ট্রাভেল টিমের সাথে কথা বলুন · 01353895907",

    facebook: "ফেসবুক",
    facebookText: "RHS TOUR AND TRAVELS ফলো করুন",

    callTeam: "আমাদের কল করুন",
    email: "ইমেইল",

    bookingTitle: "বুকিং শুরু করুন",
    bookingSubtitle:
      "আপনার তথ্য দিন। কোনো অ্যাকাউন্ট প্রয়োজন নেই।",

    choosePackageLabel: "প্যাকেজ বেছে নিন",
    selectPackage: "একটি ট্যুর প্যাকেজ নির্বাচন করুন",

    fullName: "আপনার পূর্ণ নাম",
    namePlaceholder: "আপনার নাম লিখুন",

    phone: "ফোন নম্বর",
    phonePlaceholder: "01XXXXXXXXX",

    travelDate: "ভ্রমণের তারিখ",
    travellers: "ভ্রমণকারী",

    emailAddress: "ইমেইল ঠিকানা",
    emailPlaceholder: "you@example.com",

    message: "মেসেজ",
    messagePlaceholder:
      "কোনো প্রশ্ন বা বিশেষ অনুরোধ আছে?",

    optional: "(ঐচ্ছিক)",

    advanceText:
      "সাধারণত প্যাকেজের মোট মূল্যের ৫০% অগ্রিম পেমেন্ট করতে হয়। আমাদের টিম চূড়ান্ত মূল্য ও পেমেন্টের নির্দেশনা নিশ্চিত করবে।",

    bookingOptions: "কীভাবে বুক করতে চান?",

    whatsappBooking: "📱 হোয়াটসঅ্যাপে বুক করুন →",
    onlineBooking: "💳 পেমেন্ট করে বুক করুন →",

    disclaimer:
      "হোয়াটসঅ্যাপ বুকিং আপনার বুকিংয়ের তথ্য সরাসরি আমাদের টিমের কাছে পাঠাবে। অনলাইন পেমেন্ট নির্বাচন করলে নিরাপদ পেমেন্ট তথ্যের পেজে নিয়ে যাওয়া হবে।",

    footerText:
      "আরও ঘুরুন। আরও উপভোগ করুন।",
    footerText2:
      "RHS-এর সাথে স্মৃতি তৈরি করুন।",
    backTop: "উপরে যান ↑",

    footerMade:
      "বাংলাদেশের ভ্রমণপ্রেমীদের জন্য তৈরি।",

    developer:
      "Developed by RIFAT HASAN SRIJON",

    bookNow: "বুক করুন →",
    from: "থেকে",
    perPerson: " / জন",
    seasonal: "মৌসুমি রেফারেন্স:",
    contactUs: "যোগাযোগ করুন",

    loading: "ট্যুর প্যাকেজ লোড হচ্ছে...",
    noPackages: "কোনো ট্যুর প্যাকেজ পাওয়া যায়নি।",
    packageError:
      "ট্যুর প্যাকেজ লোড করা যায়নি। পরে আবার চেষ্টা করুন।",

    selectWarning:
      "অনুগ্রহ করে একটি ট্যুর প্যাকেজ নির্বাচন করুন।",

    submitting:
      "আপনার বুকিং জমা দেওয়া হচ্ছে…",

    bookingSaved:
      "বুকিং সংরক্ষণ হয়েছে। হোয়াটসঅ্যাপ খুলছে। RHS টিম নিশ্চিত না করা পর্যন্ত আপনার বুকিং নিশ্চিত নয়।",

    paymentOpening:
      "বুকিং সংরক্ষণ হয়েছে। নিরাপদ পেমেন্ট পেজ খোলা হচ্ছে…",

    paymentUnavailable:
      "এই প্যাকেজের জন্য এখনো নির্দিষ্ট অনলাইন পেমেন্টের পরিমাণ নেই। অনুগ্রহ করে হোয়াটসঅ্যাপে RHS-এর সাথে যোগাযোগ করুন।",

    bookingError:
      "আপনার বুকিং সংরক্ষণ করা যায়নি:"
  }

};


// =========================
// TRANSLATION HELPERS
// =========================

function t(key) {

  return (
    translations[currentLanguage]?.[key] ||
    translations.en[key] ||
    key
  );

}


function setText(selector, key) {

  const element =
    document.querySelector(selector);

  if (element) {

    element.textContent =
      t(key);

  }

}


function setHTML(selector, html) {

  const element =
    document.querySelector(selector);

  if (element) {

    element.innerHTML =
      html;

  }

}


// =========================
// LANGUAGE BUTTON
// =========================

function createLanguageSwitcher() {

  const header =
    document.querySelector(".header");

  if (!header) return;


  if (
    document.getElementById(
      "languageSwitcher"
    )
  ) return;


  const wrapper =
    document.createElement("div");

  wrapper.id =
    "languageSwitcher";

  wrapper.style.cssText = `
    display:flex;
    align-items:center;
    gap:4px;
    margin-left:10px;
    padding:4px;
    border:1px solid #dfe5df;
    border-radius:999px;
    background:#ffffff;
    box-shadow:0 4px 14px rgba(0,0,0,.05);
    z-index:20;
  `;


  const english =
    document.createElement("button");

  english.type =
    "button";

  english.textContent =
    "English";

  english.dataset.lang =
    "en";


  const bangla =
    document.createElement("button");

  bangla.type =
    "button";

  bangla.textContent =
    "বাংলা";

  bangla.dataset.lang =
    "bn";


  [english, bangla].forEach(button => {

    button.style.cssText = `
      border:0;
      background:transparent;
      color:#0b3b35;
      font:700 10px "DM Sans",sans-serif;
      padding:6px 9px;
      border-radius:999px;
      cursor:pointer;
    `;


    button.addEventListener(
      "click",
      () => {

        currentLanguage =
          button.dataset.lang;

        localStorage.setItem(
          "rhsLanguage",
          currentLanguage
        );

        updateLanguage();

      }
    );

    wrapper.appendChild(button);

  });


  const nav =
    document.getElementById("nav");


  if (nav) {

    header.insertBefore(
      wrapper,
      nav
    );

  } else {

    header.appendChild(
      wrapper
    );

  }

}


// =========================
// UPDATE LANGUAGE
// =========================

function updateLanguage() {

  document.documentElement.lang =
    currentLanguage === "bn"
      ? "bn"
      : "en";


  // Top bar

  setText(
    ".topbar span:first-child",
    "topbar1"
  );

  setText(
    ".topbar span:last-child",
    "topbar2"
  );


  // Navigation

  const navLinks =
    document.querySelectorAll(
      "#nav > a"
    );


  if (navLinks.length >= 6) {

    navLinks[0].textContent =
      t("home");

    navLinks[1].textContent =
      t("packagesNav");

    navLinks[2].textContent =
      t("aboutNav");

    navLinks[3].textContent =
      t("galleryNav");

    navLinks[4].textContent =
      t("contactNav");

    navLinks[5].innerHTML =
      `${t("exploreTrips")}`;

  }


  // Hero

  setText(
    ".hero .eyebrow",
    "heroEyebrow"
  );


  const heroH1 =
    document.querySelector(
      ".hero h1"
    );

  if (heroH1) {

    heroH1.innerHTML =
      `${t("heroTitle")}<br><em>${t("heroTitle2")}</em>`;

  }


  setText(
    ".hero-content > p",
    "heroText"
  );


  const heroButtons =
    document.querySelectorAll(
      ".hero-actions a"
    );


  if (heroButtons.length >= 2) {

    heroButtons[0].textContent =
      t("explorePackages");

    heroButtons[1].textContent =
      t("discoverRHS");

  }


  const proofTitle =
    document.querySelector(
      ".hero-proof b"
    );

  const proofText =
    document.querySelector(
      ".hero-proof small"
    );

  if (proofTitle)
    proofTitle.textContent =
      t("heroProofTitle");

  if (proofText)
    proofText.textContent =
      t("heroProofText");


  const heroNote =
    document.querySelector(
      ".hero-note"
    );

  if (heroNote) {

    const b =
      heroNote.querySelector("b");

    const span =
      heroNote.querySelector("span");

    if (b)
      b.textContent =
        t("heroNote1");

    if (span)
      span.textContent =
        t("heroNote2");

  }


  // Search strip

  setText(
    ".search-strip b",
    "searchTitle"
  );

  setText(
    ".search-strip small",
    "searchText"
  );

  setText(
    ".search-strip .btn",
    "findTour"
  );


  // Packages

  const packageEyebrow =
    document.querySelector(
      ".packages-section .eyebrow"
    );

  if (packageEyebrow)
    packageEyebrow.textContent =
      t("packagesEyebrow");


  const packageTitle =
    document.querySelector(
      ".packages-section h2"
    );

  if (packageTitle) {

    packageTitle.innerHTML =
      `${t("packagesTitle")} <em>${t("packagesTitle2")}</em>`;

  }


  setText(
    ".packages-section .section-head p",
    "packagesText"
  );

  setText(
    ".packages-section .under-link",
    "customTrip"
  );


  const filterButtons =
    document.querySelectorAll(
      "#filters .filter"
    );


  if (filterButtons.length >= 4) {

    filterButtons[0].textContent =
      t("allPackages");

    filterButtons[1].textContent =
      t("hills");

    filterButtons[2].textContent =
      t("water");

    filterButtons[3].textContent =
      t("adventure");

  }


  setText(
    ".price-note",
    "priceNote"
  );


  // About

  setText(
    ".why-copy .eyebrow",
    "aboutEyebrow"
  );


  const aboutTitle =
    document.querySelector(
      ".why-copy h2"
    );

  if (aboutTitle) {

    aboutTitle.innerHTML =
      `${t("aboutTitle")}<br><em>${t("aboutTitle2")}</em>`;

  }


  setText(
    ".why-copy > p",
    "aboutText"
  );


  const features =
    document.querySelectorAll(
      ".feature-list > div"
    );


  if (features.length >= 3) {

    features[0]
      .querySelector("b")
      .textContent =
      t("feature1Title");

    features[0]
      .querySelector("small")
      .textContent =
      t("feature1Text");


    features[1]
      .querySelector("b")
      .textContent =
      t("feature2Title");

    features[1]
      .querySelector("small")
      .textContent =
      t("feature2Text");


    features[2]
      .querySelector("b")
      .textContent =
      t("feature3Title");

    features[2]
      .querySelector("small")
      .textContent =
      t("feature3Text");

  }


  // Gallery

  const galleryEyebrow =
    document.querySelector(
      ".gallery-section .eyebrow"
    );

  if (galleryEyebrow)
    galleryEyebrow.textContent =
      t("galleryEyebrow");


  const galleryTitle =
    document.querySelector(
      ".gallery-section h2"
    );

  if (galleryTitle) {

    galleryTitle.innerHTML =
      `${t("galleryTitle")} <em>${t("galleryTitle2")}</em>`;

  }


  setText(
    ".gallery-section .section-head p",
    "galleryText"
  );


  const galleryItems =
    document.querySelectorAll(
      ".gallery-item span"
    );


  if (galleryItems.length >= 4) {

    galleryItems[0].textContent =
      t("gallery1");

    galleryItems[1].textContent =
      t("gallery2");

    galleryItems[2].textContent =
      t("gallery3");

    galleryItems[3].textContent =
      t("gallery4");

  }


  // Booking banner

  setText(
    ".booking-banner .eyebrow",
    "bannerEyebrow"
  );


  const bannerTitle =
    document.querySelector(
      ".booking-banner h2"
    );

  if (bannerTitle) {

    bannerTitle.innerHTML =
      `${t("bannerTitle")}<br><em>${t("bannerTitle2")}</em>`;

  }


  setText(
    ".booking-banner .btn",
    "choosePackage"
  );


  // Contact

  setText(
    ".contact-copy .eyebrow",
    "contactEyebrow"
  );


  const contactTitle =
    document.querySelector(
      ".contact-copy h2"
    );

  if (contactTitle) {

    contactTitle.innerHTML =
      `${t("contactTitle")}<br><em>${t("contactTitle2")}</em>`;

  }


  setText(
    ".contact-copy > p",
    "contactText"
  );


  const contactMethods =
    document.querySelectorAll(
      ".contact-method"
    );


  if (contactMethods.length >= 4) {

    contactMethods[0]
      .querySelector("b")
      .textContent =
      t("whatsapp");

    contactMethods[0]
      .querySelector("small")
      .textContent =
      t("whatsappText");


    contactMethods[1]
      .querySelector("b")
      .textContent =
      t("facebook");

    contactMethods[1]
      .querySelector("small")
      .textContent =
      t("facebookText");


    contactMethods[2]
      .querySelector("b")
      .textContent =
      t("callTeam");

    contactMethods[2]
      .querySelector("small")
      .textContent =
      "01826593290";


    contactMethods[3]
      .querySelector("b")
      .textContent =
      t("email");

  }


  // Booking form

  const formTitle =
    document.querySelector(
      ".form-title b"
    );

  const formSubtitle =
    document.querySelector(
      ".form-title small"
    );


  if (formTitle)
    formTitle.textContent =
      t("bookingTitle");

  if (formSubtitle)
    formSubtitle.textContent =
      t("bookingSubtitle");


  const labels =
    document.querySelectorAll(
      "#bookingForm label"
    );


  if (labels.length >= 7) {

    setLabelText(
      labels[0],
      t("choosePackageLabel")
    );

    setLabelText(
      labels[1],
      t("fullName")
    );

    setLabelText(
      labels[2],
      t("phone")
    );

    setLabelText(
      labels[3],
      t("travelDate")
    );

    setLabelText(
      labels[4],
      t("travellers")
    );

    setLabelText(
      labels[5],
      t("emailAddress")
    );

    setLabelText(
      labels[6],
      t("message")
    );

  }


  if (select) {

    const firstOption =
      select.querySelector(
        "option"
      );

    if (firstOption)
      firstOption.textContent =
        t("selectPackage");

  }


  const nameInput =
    document.querySelector(
      "#bookingForm input[name='name']"
    );

  if (nameInput)
    nameInput.placeholder =
      t("namePlaceholder");


  const phoneInput =
    document.querySelector(
      "#bookingForm input[name='phone']"
    );

  if (phoneInput)
    phoneInput.placeholder =
      t("phonePlaceholder");


  const emailInput =
    document.querySelector(
      "#bookingForm input[name='email']"
    );

  if (emailInput)
    emailInput.placeholder =
      t("emailPlaceholder");


  const messageInput =
    document.querySelector(
      "#bookingForm textarea[name='message']"
    );

  if (messageInput)
    messageInput.placeholder =
      t("messagePlaceholder");


  setText(
    ".advance-note p",
    "advanceText"
  );


  setText(
    ".booking-options-title",
    "bookingOptions"
  );


  const submitButtons =
    document.querySelectorAll(
      ".submit-btn"
    );


  if (submitButtons.length >= 2) {

    submitButtons[0].textContent =
      t("whatsappBooking");

    submitButtons[1].textContent =
      t("onlineBooking");

  }


  setText(
    ".form-disclaimer",
    "disclaimer"
  );


  // Footer

  const footerText =
    document.querySelector(
      ".footer-top p"
    );

  if (footerText) {

    footerText.innerHTML =
      `${t("footerText")}<br>${t("footerText2")}`;

  }


  setText(
    ".back-top",
    "backTop"
  );


  const footerBottom =
    document.querySelectorAll(
      ".footer-bottom > span"
    );


  if (footerBottom.length >= 2) {

    footerBottom[1].textContent =
      t("footerMade");

  }


  if (footerBottom.length >= 3) {

    footerBottom[2].textContent =
      t("developer");

  }


  updateLanguageButtons();

  renderPackages();

}


// =========================
// LABEL HELPER
// =========================

function setLabelText(
  label,
  text
) {

  if (!label) return;


  const textNode =
    Array.from(label.childNodes)
      .find(
        node =>
          node.nodeType ===
          Node.TEXT_NODE &&
          node.textContent.trim()
      );


  if (textNode) {

    textNode.textContent =
      ` ${text} `;

  }

}


// =========================
// LANGUAGE BUTTON STYLE
// =========================

function updateLanguageButtons() {

  const buttons =
    document.querySelectorAll(
      "#languageSwitcher button"
    );


  buttons.forEach(button => {

    const active =
      button.dataset.lang ===
      currentLanguage;


    button.style.background =
      active
        ? "#0b3b35"
        : "transparent";


    button.style.color =
      active
        ? "#ffffff"
        : "#0b3b35";

  });

}


// =========================
// PACKAGE DATA
// =========================

let packages = [];


// =========================
// ELEMENTS
// =========================

const grid =
  document.getElementById("packageGrid");

const select =
  document.getElementById("packageSelect");


// =========================
// MONEY FORMAT
// =========================

function money(n) {

  return "৳" +
    Number(n).toLocaleString("en-BD");

}


// =========================
// LOAD PACKAGES
// =========================

async function loadPackages() {

  try {

    const response =
      await fetch("/api/packages");

    const data =
      await response.json();

    if (!response.ok) {

      throw new Error(
        data.error ||
        "Could not load packages."
      );

    }


    packages =
      (data.packages || []).map(p => ({

        id: p.id,

        name: p.name,

        category: p.category,

        price: p.price,

        oldPrice: p.old_price,

        tag: p.tag,

        image: p.image,

        desc: p.description,

        priceLabel:
          p.price_label || "From"

      }));


    renderPackages();

    loadPackageSelect();


  } catch (error) {

    console.error(
      "Package loading error:",
      error
    );


    if (grid) {

      grid.innerHTML =
        `<p>${t("packageError")}</p>`;

    }

  }

}


// =========================
// RENDER PACKAGES
// =========================

function renderPackages(filter = "all") {

  if (!grid) return;

  grid.innerHTML = "";


  const filtered =
    packages.filter(p =>
      filter === "all" ||
      p.category === filter
    );


  if (!filtered.length) {

    grid.innerHTML =
      `<p>${t("noPackages")}</p>`;

    return;

  }


  filtered.forEach(p => {

    const card =
      document.createElement("article");


    card.className =
      "package-card";


    const priceExists =
      p.price !== null &&
      p.price !== undefined &&
      p.price !== "";


    const oldPriceHTML =
      p.oldPrice
        ? `<small>
            ${t("seasonal")}
            ${money(p.oldPrice)}
          </small>`
        : "";


    card.innerHTML = `

      <div
        class="package-image"
        style="background-image:url('${p.image}')"
      >

        <span class="tag">
          ${p.tag || ""}
        </span>

      </div>


      <div class="package-body">

        <h3>
          ${p.name}
        </h3>


        <p>
          ${p.desc || ""}
        </p>


        <div class="package-meta">

          <div class="price">

            <small>
              ${
                p.priceLabel ||
                t("from")
              }
            </small>


            <b>

              ${
                priceExists
                  ? money(p.price)
                  : t("contactUs")
              }


              ${
                priceExists
                  ? `<span>${t("perPerson")}</span>`
                  : ""
              }

            </b>


            ${oldPriceHTML}

          </div>


          <button
            class="card-book"
            data-book="${p.id}"
            type="button"
          >
            ${t("bookNow")}
          </button>

        </div>

      </div>

    `;


    grid.appendChild(card);

  });

}


// =========================
// PACKAGE SELECT
// =========================

function loadPackageSelect() {

  if (!select) return;


  select.innerHTML =
    `<option value="">${t("selectPackage")}</option>`;


  packages.forEach(p => {

    const option =
      document.createElement("option");


    option.value =
      p.id;


    option.textContent =
      p.name;


    select.appendChild(option);

  });

}


// =========================
// FILTERS
// =========================

const filters =
  document.getElementById("filters");


if (filters) {

  filters.addEventListener(
    "click",
    e => {

      const button =
        e.target.closest(
          "[data-filter]"
        );


      if (!button) return;


      document
        .querySelectorAll(".filter")
        .forEach(x =>
          x.classList.remove("active")
        );


      button.classList.add("active");


      renderPackages(
        button.dataset.filter
      );

    }
  );

}


// =========================
// PACKAGE BOOK BUTTON
// =========================

if (grid) {

  grid.addEventListener(
    "click",
    e => {

      const button =
        e.target.closest(
          "[data-book]"
        );


      if (!button) return;


      if (select) {

        select.value =
          button.dataset.book;

      }


      const contact =
        document.getElementById("contact");


      if (contact) {

        contact.scrollIntoView({
          behavior: "smooth"
        });

      }

    }
  );

}


// =========================
// MOBILE MENU
// =========================

const menuToggle =
  document.getElementById("menuToggle");


const nav =
  document.getElementById("nav");


if (menuToggle && nav) {

  menuToggle.addEventListener(
    "click",
    () =>
      nav.classList.toggle("open")
  );

}


document
  .querySelectorAll("#nav a")
  .forEach(a => {

    a.addEventListener(
      "click",
      () => {

        if (nav) {

          nav.classList.remove("open");

        }

      }
    );

  });


// =========================
// YEAR
// =========================

const year =
  document.getElementById("year");


if (year) {

  year.textContent =
    new Date().getFullYear();

}


// =========================
// BOOKING FORM
// =========================

const bookingForm =
  document.getElementById("bookingForm");


if (bookingForm) {

  bookingForm.addEventListener(
    "submit",
    async e => {

      e.preventDefault();


      const form =
        e.currentTarget;


      const f =
        new FormData(form);


      // Get selected package

      const selectedPackageId =
        select
          ? select.value
          : "";


      const p =
        packages.find(
          x =>
            x.id ===
            selectedPackageId
        );


      if (!p) {

        alert(
          t("selectWarning")
        );

        return;

      }


      // Find which button was clicked

      const bookingMethod =
        e.submitter
          ? e.submitter.value
          : "whatsapp";


      const status =
        document.getElementById(
          "formStatus"
        );


      // Temporary reference

      const temporaryId =
        "RHS-" +
        Date.now()
          .toString(36)
          .toUpperCase();


      // Calculate amount

      const people =
        Number(
          f.get("people") || 1
        );


      const packagePrice =
        Number(p.price || 0);


      const totalAmount =
        packagePrice * people;


      const advanceAmount =
        Math.ceil(
          totalAmount * 0.5
        );


      // WhatsApp message

      const msg = [

        "Assalamu Alaikum, RHS TOUR AND TRAVELS.",

        "I would like to request a tour booking.",

        `Booking reference: ${temporaryId}`,

        `Package: ${p.name}`,

        `Name: ${f.get("name") || ""}`,

        `Phone: ${f.get("phone") || ""}`,

        `Travel date: ${f.get("date") || ""}`,

        `Travellers: ${people}`,

        `Package price: ${
          p.price !== null &&
          p.price !== undefined &&
          p.price !== ""
            ? money(p.price) +
              " per person"
            : "Price to be confirmed"
        }`,

        `Estimated total: ${
          totalAmount > 0
            ? money(totalAmount)
            : "To be confirmed"
        }`,

        `Estimated 50% advance: ${
          advanceAmount > 0
            ? money(advanceAmount)
            : "To be confirmed"
        }`,

        `Email: ${
          f.get("email") ||
          "Not provided"
        }`,

        `Message: ${
          f.get("message") ||
          "None"
        }`,

        "Please confirm availability and payment instructions."

      ].join("\n");


      if (status) {

        status.textContent =
          t("submitting");

      }


      // Disable buttons

      const buttons =
        bookingForm.querySelectorAll(
          "button[type='submit']"
        );


      buttons.forEach(button => {

        button.disabled = true;

      });


      try {

        // =========================
        // SAVE BOOKING
        // =========================

        const response =
          await fetch(
            "/api/bookings",
            {
              method: "POST",

              headers: {
                "content-type":
                  "application/json"
              },

              body:
                JSON.stringify({

                  packageId:
                    p.id,

                  packageName:
                    p.name,

                  name:
                    f.get("name"),

                  phone:
                    f.get("phone"),

                  date:
                    f.get("date"),

                  people:
                    people,

                  email:
                    f.get("email"),

                  message:
                    f.get("message")

                })

            }
          );


        const data =
          await response.json();


        if (!response.ok) {

          throw new Error(
            data.error ||
            "Could not save the booking."
          );

        }


        const savedId =
          data.bookingId;


        // =========================
        // WHATSAPP BOOKING
        // =========================

        if (
          bookingMethod ===
          "whatsapp"
        ) {

          const whatsappMsg =
            msg.replace(
              `Booking reference: ${temporaryId}`,
              `Booking reference: ${savedId}`
            );


          window.open(
            `https://wa.me/${RHS_WHATSAPP_NUMBER}?text=${encodeURIComponent(whatsappMsg)}`,
            "_blank",
            "noopener"
          );


          if (status) {

            status.textContent =
              `${t("bookingSaved").replace(
                "Booking saved",
                `Booking ${savedId} saved`
              )}`;

          }


          form.reset();


          if (select) {

            select.value = "";

          }


          return;

        }


        // =========================
        // ONLINE PAYMENT
        // =========================

        if (
          bookingMethod ===
          "payment"
        ) {

          if (
            !p.price ||
            Number(p.price) <= 0
          ) {

            if (status) {

              status.textContent =
                `Booking ${savedId} saved. ${t("paymentUnavailable")}`;

            }


            const paymentMessage = [

              "Assalamu Alaikum, RHS TOUR AND TRAVELS.",

              `Booking reference: ${savedId}`,

              `Package: ${p.name}`,

              `Name: ${f.get("name")}`,

              `Phone: ${f.get("phone")}`,

              `Travel date: ${f.get("date")}`,

              `Travellers: ${people}`,

              "I want to make an advance payment."

            ].join("\n");


            window.open(
              `https://wa.me/${RHS_WHATSAPP_NUMBER}?text=${encodeURIComponent(paymentMessage)}`,
              "_blank",
              "noopener"
            );


            form.reset();


            if (select) {

              select.value = "";

            }


            return;

          }


          const paymentUrl =
            `/payment.html?booking=${encodeURIComponent(savedId)}&package=${encodeURIComponent(p.id)}&amount=${encodeURIComponent(advanceAmount)}&name=${encodeURIComponent(f.get("name") || "")}&phone=${encodeURIComponent(f.get("phone") || "")}`;


          if (status) {

            status.textContent =
              `Booking ${savedId} saved. ${t("paymentOpening")}`;

          }


          window.location.href =
            paymentUrl;


          return;

        }


      } catch (err) {

        console.error(
          "Booking error:",
          err
        );


        if (status) {

          status.textContent =
            `${t("bookingError")} ${err.message}.`;

        }

      } finally {

        buttons.forEach(button => {

          button.disabled = false;

        });

      }

    }
  );

}


// =========================
// START
// =========================

createLanguageSwitcher();

updateLanguage();

loadPackages();
