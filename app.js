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
  document.getElementById("filters");


// =====================================================
// DATA
// =====================================================

let packages = [];

let gallery = [];

let currentFilter = "all";


// =====================================================
// TRANSLATIONS
// =====================================================

const translations = {

  en: {

    bookingSuccess:
      "Your booking has been created successfully.",

    bookingError:
      "Could not create booking.",

    required:
      "Please complete all required booking fields.",

    selectPackage:
      "Please select a package.",

    invalidPeople:
      "Please enter a valid number of travellers.",

    loading:
      "Loading...",

    noPackages:
      "No tour packages available.",

    contactUs:
      "Contact us",

    bookNow:
      "Book Now",

    savingBooking:
      "Saving booking...",

    selectPackageOption:
      "Select a tour package",

    tourPackage:
      "Tour Package",

    packageCategory:
      "Tour",

    total:
      "Total",

    advance:
      "50% Advance",

    bookingRequest:
      "Booking Request",

    pleaseConfirm:
      "Please confirm my booking.",

    noGallery:
      "No gallery photos available.",

    galleryLoading:
      "Loading gallery..."

  },

  bn: {

    bookingSuccess:
      "আপনার বুকিং সফলভাবে তৈরি হয়েছে।",

    bookingError:
      "বুকিং তৈরি করা যায়নি।",

    required:
      "অনুগ্রহ করে সব প্রয়োজনীয় তথ্য পূরণ করুন।",

    selectPackage:
      "অনুগ্রহ করে একটি প্যাকেজ নির্বাচন করুন।",

    invalidPeople:
      "অনুগ্রহ করে ভ্রমণকারীর সঠিক সংখ্যা দিন।",

    loading:
      "লোড হচ্ছে...",

    noPackages:
      "কোনো ট্যুর প্যাকেজ পাওয়া যায়নি।",

    contactUs:
      "যোগাযোগ করুন",

    bookNow:
      "বুকিং করুন",

    savingBooking:
      "বুকিং সংরক্ষণ হচ্ছে...",

    selectPackageOption:
      "একটি ট্যুর প্যাকেজ নির্বাচন করুন",

    tourPackage:
      "ট্যুর প্যাকেজ",

    packageCategory:
      "ট্যুর",

    total:
      "মোট",

    advance:
      "৫০% অগ্রিম",

    bookingRequest:
      "বুকিং অনুরোধ",

    pleaseConfirm:
      "অনুগ্রহ করে আমার বুকিং নিশ্চিত করুন।",

    noGallery:
      "কোনো গ্যালারি ছবি পাওয়া যায়নি।",

    galleryLoading:
      "গ্যালারি লোড হচ্ছে..."

  }

};


// =====================================================
// STATIC LANGUAGE TEXT
// =====================================================

const staticTranslations = {

  en: {

    "Discover Bangladesh with RHS":
      "Discover Bangladesh with RHS",

    "Easy booking · Friendly service · Memorable journeys":
      "Easy booking · Friendly service · Memorable journeys",

    "Home":
      "Home",

    "Tour Packages":
      "Tour Packages",

    "About us":
      "About us",

    "Gallery":
      "Gallery",

    "Contact":
      "Contact",

    "Explore trips":
      "Explore trips",

    "TRAVEL MORE · WORRY LESS":
      "TRAVEL MORE · WORRY LESS",

    "Find your next":
      "Find your next",

    "beautiful escape.":
      "beautiful escape.",

    "Explore packages":
      "Explore packages",

    "Discover RHS":
      "Discover RHS",

    "Journeys made memorable":
      "Journeys made memorable",

    "Thoughtfully planned group tours across Bangladesh":
      "Thoughtfully planned group tours across Bangladesh",

    "YOUR NEXT STORY STARTS HERE":
      "YOUR NEXT STORY STARTS HERE",

    "Explore · Experience · Remember":
      "Explore · Experience · Remember",

    "Where do you want to go?":
      "Where do you want to go?",

    "Choose a destination and discover your next journey":
      "Choose a destination and discover your next journey",

    "Find a tour":
      "Find a tour",

    "HANDPICKED FOR YOU":
      "HANDPICKED FOR YOU",

    "Explore our":
      "Explore our",

    "tour packages":
      "tour packages",

    "Beautiful destinations. Thoughtful planning. Memories waiting to be made.":
      "Beautiful destinations. Thoughtful planning. Memories waiting to be made.",

    "Need a custom trip?":
      "Need a custom trip?",

    "All packages":
      "All packages",

    "Hills & nature":
      "Hills & nature",

    "Water & beach":
      "Water & beach",

    "Adventure":
      "Adventure",

    "Prices and dates may vary by departure. Confirm the latest details with our team before payment.":
      "Prices and dates may vary by departure. Confirm the latest details with our team before payment.",

    "WHY TRAVEL WITH RHS?":
      "WHY TRAVEL WITH RHS?",

    "Good trips are about":
      "Good trips are about",

    "the moments.":
      "the moments.",

    "We believe travel is more than reaching a destination. It is the people you meet, the views you remember, the stories you tell and the moments you share.":
      "We believe travel is more than reaching a destination. It is the people you meet, the views you remember, the stories you tell and the moments you share.",

    "Clear package information":
      "Clear package information",

    "Know the price, itinerary and inclusions before you book.":
      "Know the price, itinerary and inclusions before you book.",

    "Easy booking assistance":
      "Easy booking assistance",

    "Talk directly with our team about your travel plans and questions.":
      "Talk directly with our team about your travel plans and questions.",

    "Group travel experiences":
      "Group travel experiences",

    "Explore Bangladesh together and make memories worth keeping.":
      "Explore Bangladesh together and make memories worth keeping.",

    "A GLIMPSE OF BANGLADESH":
      "A GLIMPSE OF BANGLADESH",

    "Places that make you":
      "Places that make you",

    "feel alive.":
      "feel alive.",

    "Get inspired for your next journey.":
      "Get inspired for your next journey.",

    "Hills & waterfalls":
      "Hills & waterfalls",

    "Blue horizons":
      "Blue horizons",

    "Green escapes":
      "Green escapes",

    "River adventures":
      "River adventures",

    "LET'S PLAN YOUR NEXT ADVENTURE":
      "LET'S PLAN YOUR NEXT ADVENTURE",

    "Your seat to a new":
      "Your seat to a new",

    "experience awaits.":
      "experience awaits.",

    "Choose your package":
      "Choose your package",

    "WE'RE HERE TO HELP":
      "WE'RE HERE TO HELP",

    "Let's talk about":
      "Let's talk about",

    "your next trip.":
      "your next trip.",

    "Have a question about a package, payment or departure date? Send us a message and our team can assist you.":
      "Have a question about a package, payment or departure date? Send us a message and our team can assist you.",

    "WhatsApp":
      "WhatsApp",

    "Chat with our travel team · 01353895907":
      "Chat with our travel team · 01353895907",

    "Facebook":
      "Facebook",

    "Follow RHS TOUR AND TRAVELS":
      "Follow RHS TOUR AND TRAVELS",

    "Call our team":
      "Call our team",

    "Email":
      "Email",

    "Start your booking":
      "Start your booking",

    "Share your details. No account required.":
      "Share your details. No account required.",

    "Choose a package":
      "Choose a package",

    "Your full name":
      "Your full name",

    "Phone number":
      "Phone number",

    "Travel date":
      "Travel date",

    "Travellers":
      "Travellers",

    "Email address":
      "Email address",

    "Message":
      "Message",

    "Advance payment is generally 50% of the package total. Our team will confirm the final amount and payment instructions.":
      "Advance payment is generally 50% of the package total. Our team will confirm the final amount and payment instructions.",

    "Choose how you want to book":
      "Choose how you want to book",

    "📱 Book via WhatsApp":
      "📱 Book via WhatsApp",

    "💳 Pay & Book Online":
      "💳 Pay & Book Online",

    "WhatsApp booking sends your booking details directly to our team. Online payment takes you to the secure payment information page.":
      "WhatsApp booking sends your booking details directly to our team. Online payment takes you to the secure payment information page.",

    "Explore more. Experience more.":
      "Explore more. Experience more.",

    "Make memories with RHS.":
      "Make memories with RHS.",

    "Back to top ↑":
      "Back to top ↑"

  },

  bn: {

    "Discover Bangladesh with RHS":
      "RHS-এর সাথে বাংলাদেশ আবিষ্কার করুন",

    "Easy booking · Friendly service · Memorable journeys":
      "সহজ বুকিং · বন্ধুত্বপূর্ণ সেবা · স্মরণীয় ভ্রমণ",

    "Home":
      "হোম",

    "Tour Packages":
      "ট্যুর প্যাকেজ",

    "About us":
      "আমাদের সম্পর্কে",

    "Gallery":
      "গ্যালারি",

    "Contact":
      "যোগাযোগ",

    "Explore trips":
      "ভ্রমণ দেখুন",

    "TRAVEL MORE · WORRY LESS":
      "বেশি ভ্রমণ করুন · কম চিন্তা করুন",

    "Find your next":
      "আপনার পরবর্তী",

    "beautiful escape.":
      "সুন্দর ভ্রমণ খুঁজে নিন।",

    "Explore packages":
      "প্যাকেজ দেখুন",

    "Discover RHS":
      "RHS সম্পর্কে জানুন",

    "Journeys made memorable":
      "ভ্রমণ হোক স্মরণীয়",

    "Thoughtfully planned group tours across Bangladesh":
      "বাংলাদেশজুড়ে যত্নসহকারে পরিকল্পিত গ্রুপ ট্যুর",

    "YOUR NEXT STORY STARTS HERE":
      "আপনার পরবর্তী গল্প শুরু হোক এখানে",

    "Explore · Experience · Remember":
      "আবিষ্কার করুন · উপভোগ করুন · মনে রাখুন",

    "Where do you want to go?":
      "আপনি কোথায় যেতে চান?",

    "Choose a destination and discover your next journey":
      "একটি গন্তব্য বেছে নিয়ে আপনার পরবর্তী ভ্রমণ আবিষ্কার করুন",

    "Find a tour":
      "ট্যুর খুঁজুন",

    "HANDPICKED FOR YOU":
      "আপনার জন্য বিশেষভাবে নির্বাচিত",

    "Explore our":
      "আমাদের",

    "tour packages":
      "ট্যুর প্যাকেজ দেখুন",

    "Beautiful destinations. Thoughtful planning. Memories waiting to be made.":
      "সুন্দর গন্তব্য। যত্নসহকারে পরিকল্পনা। অপেক্ষায় রয়েছে অসাধারণ স্মৃতি।",

    "Need a custom trip?":
      "নিজস্ব ভ্রমণ পরিকল্পনা চান?",

    "All packages":
      "সব প্যাকেজ",

    "Hills & nature":
      "পাহাড় ও প্রকৃতি",

    "Water & beach":
      "জল ও সমুদ্র সৈকত",

    "Adventure":
      "অ্যাডভেঞ্চার",

    "Prices and dates may vary by departure. Confirm the latest details with our team before payment.":
      "যাত্রার তারিখ অনুযায়ী মূল্য পরিবর্তিত হতে পারে। পেমেন্টের আগে আমাদের টিমের সাথে সর্বশেষ তথ্য নিশ্চিত করুন।",

    "WHY TRAVEL WITH RHS?":
      "কেন RHS-এর সাথে ভ্রমণ করবেন?",

    "Good trips are about":
      "ভালো ভ্রমণ মানে",

    "the moments.":
      "সুন্দর মুহূর্ত।",

    "We believe travel is more than reaching a destination. It is the people you meet, the views you remember, the stories you tell and the moments you share.":
      "আমরা বিশ্বাস করি ভ্রমণ শুধু একটি গন্তব্যে পৌঁছানোর বিষয় নয়। এটি হলো নতুন মানুষের সাথে পরিচয়, মনে রাখার মতো দৃশ্য, বলার মতো গল্প এবং একসাথে কাটানো সুন্দর মুহূর্ত।",

    "Clear package information":
      "প্যাকেজের পরিষ্কার তথ্য",

    "Know the price, itinerary and inclusions before you book.":
      "বুকিংয়ের আগে মূল্য, ভ্রমণসূচি এবং সুবিধাগুলো জেনে নিন।",

    "Easy booking assistance":
      "সহজ বুকিং সহায়তা",

    "Talk directly with our team about your travel plans and questions.":
      "আপনার ভ্রমণ পরিকল্পনা ও প্রশ্ন নিয়ে সরাসরি আমাদের টিমের সাথে কথা বলুন।",

    "Group travel experiences":
      "গ্রুপ ভ্রমণের অভিজ্ঞতা",

    "Explore Bangladesh together and make memories worth keeping.":
      "একসাথে বাংলাদেশ ঘুরে দেখুন এবং স্মরণীয় মুহূর্ত তৈরি করুন।",

    "A GLIMPSE OF BANGLADESH":
      "বাংলাদেশের এক ঝলক",

    "Places that make you":
      "যেসব স্থান আপনাকে",

    "feel alive.":
      "প্রাণবন্ত করে তোলে।",

    "Get inspired for your next journey.":
      "আপনার পরবর্তী ভ্রমণের জন্য অনুপ্রেরণা নিন।",

    "Hills & waterfalls":
      "পাহাড় ও ঝরনা",

    "Blue horizons":
      "নীল দিগন্ত",

    "Green escapes":
      "সবুজের ঠিকানা",

    "River adventures":
      "নদীর অ্যাডভেঞ্চার",

    "LET'S PLAN YOUR NEXT ADVENTURE":
      "আপনার পরবর্তী অ্যাডভেঞ্চার পরিকল্পনা করি",

    "Your seat to a new":
      "নতুন এক",

    "experience awaits.":
      "অভিজ্ঞতা আপনার অপেক্ষায়।",

    "Choose your package":
      "আপনার প্যাকেজ বেছে নিন",

    "WE'RE HERE TO HELP":
      "আমরা সাহায্য করতে প্রস্তুত",

    "Let's talk about":
      "চলুন কথা বলি",

    "your next trip.":
      "আপনার পরবর্তী ভ্রমণ নিয়ে।",

    "Have a question about a package, payment or departure date? Send us a message and our team can assist you.":
      "প্যাকেজ, পেমেন্ট বা যাত্রার তারিখ সম্পর্কে কোনো প্রশ্ন আছে? আমাদের মেসেজ পাঠান, আমাদের টিম আপনাকে সাহায্য করবে।",

    "WhatsApp":
      "হোয়াটসঅ্যাপ",

    "Chat with our travel team · 01353895907":
      "আমাদের ট্রাভেল টিমের সাথে চ্যাট করুন · 01353895907",

    "Facebook":
      "ফেসবুক",

    "Follow RHS TOUR AND TRAVELS":
      "RHS TOUR AND TRAVELS ফলো করুন",

    "Call our team":
      "আমাদের টিমকে কল করুন",

    "Email":
      "ইমেইল",

    "Start your booking":
      "আপনার বুকিং শুরু করুন",

    "Share your details. No account required.":
      "আপনার তথ্য দিন। কোনো অ্যাকাউন্টের প্রয়োজন নেই।",

    "Choose a package":
      "একটি প্যাকেজ নির্বাচন করুন",

    "Your full name":
      "আপনার পূর্ণ নাম",

    "Phone number":
      "ফোন নম্বর",

    "Travel date":
      "ভ্রমণের তারিখ",

    "Travellers":
      "ভ্রমণকারী",

    "Email address":
      "ইমেইল ঠিকানা",

    "Message":
      "বার্তা",

    "Advance payment is generally 50% of the package total. Our team will confirm the final amount and payment instructions.":
      "সাধারণত প্যাকেজের মোট মূল্যের ৫০% অগ্রিম পেমেন্ট দিতে হয়। আমাদের টিম চূড়ান্ত মূল্য ও পেমেন্টের নির্দেশনা নিশ্চিত করবে।",

    "Choose how you want to book":
      "আপনি যেভাবে বুক করতে চান তা বেছে নিন",

    "📱 Book via WhatsApp":
      "📱 হোয়াটসঅ্যাপে বুক করুন",

    "💳 Pay & Book Online":
      "💳 অনলাইনে পেমেন্ট ও বুকিং করুন",

    "WhatsApp booking sends your booking details directly to our team. Online payment takes you to the secure payment information page.":
      "হোয়াটসঅ্যাপ বুকিং আপনার বুকিংয়ের তথ্য সরাসরি আমাদের টিমের কাছে পাঠাবে। অনলাইন পেমেন্ট আপনাকে নিরাপদ পেমেন্ট পেজে নিয়ে যাবে।",

    "Explore more. Experience more.":
      "আরও আবিষ্কার করুন। আরও উপভোগ করুন।",

    "Make memories with RHS.":
      "RHS-এর সাথে স্মৃতি তৈরি করুন।",

    "Back to top ↑":
      "উপরে ফিরে যান ↑"

  }

};


// =====================================================
// LANGUAGE
// =====================================================

function getLanguage() {

  const language =
    localStorage.getItem(
      "rhsLanguage"
    );

  return language === "bn"
    ? "bn"
    : "en";

}


function setLanguage(
  language
) {

  if (
    language !== "en" &&
    language !== "bn"
  ) {

    language = "en";

  }

  localStorage.setItem(
    "rhsLanguage",
    language
  );

  updateLanguage();

  renderPackages();

  populatePackageSelect();

  renderGallery();

  updateLanguageSwitcher();

}


// =====================================================
// TRANSLATE TEXT NODES
// =====================================================

function translateTextNodes() {

  const language =
    getLanguage();

  const dictionary =
    staticTranslations[
      language
    ];

  const walker =
    document.createTreeWalker(
      document.body,
      NodeFilter.SHOW_TEXT
    );

  const nodes = [];

  let node;

  while (
    node =
      walker.nextNode()
  ) {

    nodes.push(node);

  }


  nodes.forEach(
    textNode => {

      const original =
        textNode.nodeValue
          .replace(
            /\s+/g,
            " "
          )
          .trim();


      if (!original) {
        return;
      }


      if (
        dictionary[original]
      ) {

        textNode.nodeValue =
          textNode.nodeValue.replace(
            original,
            dictionary[original]
          );

      }

    }
  );

}


// =====================================================
// UPDATE LANGUAGE
// =====================================================

function updateLanguage() {

  const language =
    getLanguage();


  document.documentElement.lang =
    language === "bn"
      ? "bn"
      : "en";


  document
    .querySelectorAll(
      "[data-en]"
    )
    .forEach(
      element => {

        const value =
          element.getAttribute(
            `data-${language}`
          );


        if (
          value !== null
        ) {

          element.textContent =
            value;

        }

      }
    );


  document
    .querySelectorAll(
      "[data-placeholder-en]"
    )
    .forEach(
      element => {

        const value =
          element.getAttribute(
            `data-placeholder-${language}`
          );


        if (
          value !== null
        ) {

          element.placeholder =
            value;

        }

      }
    );


  document
    .querySelectorAll(
      "[data-title-en]"
    )
    .forEach(
      element => {

        const value =
          element.getAttribute(
            `data-title-${language}`
          );


        if (
          value !== null
        ) {

          element.title =
            value;

        }

      }
    );


  translateTextNodes();

}


// =====================================================
// LANGUAGE SWITCHER
// =====================================================

function createLanguageSwitcher() {

  const existing =
    document.getElementById(
      "rhsLanguageSwitcher"
    );


  if (existing) {

    updateLanguageSwitcher();

    return;

  }


  const button =
    document.createElement(
      "button"
    );


  button.id =
    "rhsLanguageSwitcher";

  button.type =
    "button";


  button.addEventListener(
    "click",
    function () {

      const next =
        getLanguage() === "en"
          ? "bn"
          : "en";


      setLanguage(
        next
      );

    }
  );


  button.style.cssText = `
    position:fixed;
    right:18px;
    bottom:18px;
    z-index:9999;
    border:0;
    border-radius:999px;
    padding:11px 18px;
    background:#0b3b35;
    color:#fff;
    font-weight:700;
    font-size:14px;
    cursor:pointer;
    box-shadow:0 8px 25px rgba(0,0,0,.18);
  `;


  document.body.appendChild(
    button
  );


  updateLanguageSwitcher();

}


function updateLanguageSwitcher() {

  const button =
    document.getElementById(
      "rhsLanguageSwitcher"
    );


  if (!button) {
    return;
  }


  button.textContent =
    getLanguage() === "bn"
      ? "English"
      : "বাংলা";

}


// =====================================================
// FACEBOOK
// =====================================================

function setupFacebookLinks() {

  document
    .querySelectorAll(
      'a[href*="facebook.com"]'
    )
    .forEach(
      link => {

        link.href =
          RHS_FACEBOOK_URL;

        link.target =
          "_blank";

        link.rel =
          "noopener noreferrer";

      }
    );

}


// =====================================================
// DATE
// =====================================================

function setupDateField() {

  const dateInput =
    bookingForm?.querySelector(
      '[name="date"]'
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
    ).padStart(
      2,
      "0"
    );


  const day =
    String(
      today.getDate()
    ).padStart(
      2,
      "0"
    );


  dateInput.min =
    `${year}-${month}-${day}`;

}


// =====================================================
// PEOPLE
// =====================================================

function getPeopleCount(
  formData
) {

  const value =
    Number(
      formData.get("people")
    );


  if (
    Number.isFinite(value) &&
    value >= 1
  ) {

    return Math.floor(
      value
    );

  }


  return 1;

}


// =====================================================
// PRICE
// =====================================================

function getPackagePrice(
  packageItem
) {

  if (!packageItem) {
    return 0;
  }


  const value =
    Number(
      packageItem.price
    );


  if (
    Number.isFinite(value) &&
    value > 0
  ) {

    return value;

  }


  return 0;

}


function formatMoney(
  amount
) {

  return new Intl.NumberFormat(
    "en-BD",
    {
      style: "currency",
      currency: "BDT",
      maximumFractionDigits: 0
    }
  ).format(
    Number(amount) || 0
  );

}


// =====================================================
// PACKAGE NAME
// =====================================================

function getPackageName(
  packageItem
) {

  const language =
    getLanguage();


  if (
    language === "bn" &&
    packageItem.name_bn
  ) {

    return packageItem.name_bn;

  }


  return (
    packageItem.name ||
    translations[
      language
    ].tourPackage
  );

}


// =====================================================
// PACKAGE CATEGORY
// =====================================================

function getPackageCategory(
  packageItem
) {

  const language =
    getLanguage();


  if (
    language === "bn" &&
    packageItem.category_bn
  ) {

    return packageItem.category_bn;

  }


  const category =
    String(
      packageItem.category ||
      ""
    ).toLowerCase();


  if (
    language === "bn"
  ) {

    const categoryTranslations = {

      adventure:
        "অ্যাডভেঞ্চার",

      beach:
        "সমুদ্র সৈকত",

      water:
        "জল ও সমুদ্র সৈকত",

      hill:
        "পাহাড় ও প্রকৃতি",

      city:
        "শহর ভ্রমণ",

      nature:
        "প্রকৃতি",

      honeymoon:
        "হানিমুন",

      family:
        "পরিবার",

      international:
        "আন্তর্জাতিক",

      domestic:
        "দেশীয় ভ্রমণ"

    };


    return (
      categoryTranslations[
        category
      ] ||
      packageItem.category ||
      translations.bn.packageCategory
    );

  }


  return (
    packageItem.category ||
    translations.en.packageCategory
  );

}


// =====================================================
// DESCRIPTION
// =====================================================

function getPackageDescription(
  packageItem
) {

  const language =
    getLanguage();


  if (
    language === "bn" &&
    packageItem.description_bn
  ) {

    return packageItem.description_bn;

  }


  return (
    packageItem.description ||
    packageItem.desc ||
    ""
  );

}


// =====================================================
// TAG
// =====================================================

function getPackageTag(
  packageItem
) {

  const language =
    getLanguage();


  if (
    language === "bn" &&
    packageItem.tag_bn
  ) {

    return packageItem.tag_bn;

  }


  return (
    packageItem.tag ||
    ""
  );

}


// =====================================================
// FILTER SETUP
// =====================================================

function setupPackageFilters() {

  if (!filters) {
    return;
  }


  filters
    .querySelectorAll(
      "[data-filter]"
    )
    .forEach(
      button => {

        button.addEventListener(
          "click",
          function () {

            filters
              .querySelectorAll(
                "[data-filter]"
              )
              .forEach(
                item => {

                  item.classList.remove(
                    "active"
                  );

                }
              );


            button.classList.add(
              "active"
            );


            currentFilter =
              String(
                button.dataset.filter ||
                "all"
              ).toLowerCase();


            renderPackages();

          }
        );

      }
    );

}


// =====================================================
// PACKAGE LOAD
// =====================================================

async function loadPackages() {

  try {

    if (grid) {

      grid.innerHTML =
        `<div>${translations[getLanguage()].loading}</div>`;

    }


    console.log(
      "RHS: Loading packages..."
    );


    const response =
      await fetch(
        "/api/packages",
        {
          method: "GET",
          cache: "no-store",
          headers: {
            "Accept":
              "application/json"
          }
        }
      );


    const data =
      await response.json();


    console.log(
      "RHS: Package API response:",
      data
    );


    if (
      !response.ok
    ) {

      throw new Error(
        data.error ||
        `Package request failed (${response.status})`
      );

    }


    if (
      data.ok === false
    ) {

      throw new Error(
        data.error ||
        "Could not load packages."
      );

    }


    packages =
      Array.isArray(
        data.packages
      )
        ? data.packages
        : [];


    console.log(
      "RHS: Packages loaded:",
      packages.length
    );


    renderPackages();

    populatePackageSelect();


  } catch (error) {

    console.error(
      "RHS PACKAGE LOAD ERROR:",
      error
    );


    packages = [];


    if (grid) {

      grid.innerHTML = `
        <div>
          ${
            getLanguage() === "bn"
              ? "প্যাকেজ লোড করা যায়নি। আবার চেষ্টা করুন।"
              : "Could not load packages. Please try again."
          }
        </div>
      `;

    }

  }

}


// =====================================================
// RENDER PACKAGES
// =====================================================

function renderPackages() {

  if (!grid) {
    return;
  }


  const language =
    getLanguage();


  const t =
    translations[
      language
    ];


  let visiblePackages =
    packages;


  if (
    currentFilter !== "all"
  ) {

    visiblePackages =
      packages.filter(
        packageItem => {

          const category =
            String(
              packageItem.category ||
              ""
            ).toLowerCase();


          return (
            category ===
              currentFilter
          );

        }
      );

  }


  if (
    !visiblePackages.length
  ) {

    grid.innerHTML = `
      <div>
        ${
          currentFilter === "all"
            ? t.noPackages
            : (
                language === "bn"
                  ? "এই বিভাগে কোনো প্যাকেজ নেই।"
                  : "No packages found in this category."
              )
        }
      </div>
    `;

    return;

  }


  grid.innerHTML =
    visiblePackages
      .map(
        packageItem => {

          const id =
            packageItem.id;


          const name =
            getPackageName(
              packageItem
            );


          const category =
            getPackageCategory(
              packageItem
            );


          const price =
            getPackagePrice(
              packageItem
            );


          const oldPrice =
            Number(
              packageItem.old_price ??
              packageItem.oldPrice ??
              0
            );


          const tag =
            getPackageTag(
              packageItem
            );


          const image =
            packageItem.image ||
            "";


          const description =
            getPackageDescription(
              packageItem
            );


          return `
            <article class="package-card">

              ${
                image
                  ? `
                    <div class="package-image">

                      <img
                        src="${escapeHtml(image)}"
                        alt="${escapeHtml(name)}"
                        loading="lazy"
                        onerror="this.parentElement.style.display='none'"
                      >

                    </div>
                  `
                  : ""
              }

              <div class="package-content">

                ${
                  tag
                    ? `
                      <div class="package-tag">
                        ${escapeHtml(tag)}
                      </div>
                    `
                    : ""
                }

                <div class="package-category">
                  ${escapeHtml(category)}
                </div>

                <h3>
                  ${escapeHtml(name)}
                </h3>

                <p>
                  ${escapeHtml(description)}
                </p>

                <div class="package-price">

                  ${
                    oldPrice > price
                      ? `
                        <del>
                          ${formatMoney(oldPrice)}
                        </del>
                      `
                      : ""
                  }

                  ${
                    price > 0
                      ? `
                        <strong>
                          ${formatMoney(price)}
                        </strong>
                      `
                      : `
                        <strong>
                          ${t.contactUs}
                        </strong>
                      `
                  }

                </div>

                <button
                  type="button"
                  class="package-book-btn"
                  data-package-id="${escapeHtml(id)}"
                >
                  ${t.bookNow}
                </button>

              </div>

            </article>
          `;

        }
      )
      .join("");


  grid
    .querySelectorAll(
      "[data-package-id]"
    )
    .forEach(
      button => {

        button.addEventListener(
          "click",
          function () {

            const id =
              String(
                button.dataset.packageId
              );


            if (select) {

              select.value =
                id;


              select.dispatchEvent(
                new Event(
                  "change",
                  {
                    bubbles: true
                  }
                )
              );

            }


            const contact =
              document.getElementById(
                "contact"
              );


            if (contact) {

              contact.scrollIntoView({
                behavior: "smooth"
              });

            }

          }
        );

      }
    );

}


// =====================================================
// PACKAGE SELECT
// =====================================================

function populatePackageSelect() {

  if (!select) {
    return;
  }


  const language =
    getLanguage();


  const t =
    translations[
      language
    ];


  select.innerHTML = `
    <option value="">
      ${t.selectPackageOption}
    </option>
  `;


  packages.forEach(
    packageItem => {

      const option =
        document.createElement(
          "option"
        );


      option.value =
        String(
          packageItem.id
        );


      option.textContent =
        getPackageName(
          packageItem
        );


      select.appendChild(
        option
      );

    }
  );

}


// =====================================================
// GALLERY ELEMENT FINDER
// =====================================================

function getGalleryContainer() {

  const possibleIds = [
    "galleryGrid",
    "gallery",
    "galleryRows",
    "photoGallery"
  ];


  for (
    const id of possibleIds
  ) {

    const element =
      document.getElementById(
        id
      );


    if (element) {

      return element;

    }

  }


  const selectors = [
    ".gallery-grid",
    ".gallery",
    ".gallery-items",
    ".gallery-list"
  ];


  for (
    const selector of selectors
  ) {

    const element =
      document.querySelector(
        selector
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

    const container =
      getGalleryContainer();


    if (!container) {

      console.warn(
        "RHS: Gallery container was not found in index.html."
      );

      return;

    }


    const language =
      getLanguage();


    container.innerHTML =
      `<div>${translations[language].galleryLoading}</div>`;


    console.log(
      "RHS: Loading gallery..."
    );


    const response =
      await fetch(
        "/api/gallery",
        {
          method: "GET",
          cache: "no-store",
          headers: {
            "Accept":
              "application/json"
          }
        }
      );


    const data =
      await response.json();


    console.log(
      "RHS: Gallery API response:",
      data
    );


    if (
      !response.ok
    ) {

      throw new Error(
        data.error ||
        `Gallery request failed (${response.status})`
      );

    }


    if (
      data.ok === false
    ) {

      throw new Error(
        data.error ||
        "Could not load gallery."
      );

    }


    gallery =
      Array.isArray(
        data.gallery
      )
        ? data.gallery
        : [];


    console.log(
      "RHS: Gallery photos loaded:",
      gallery.length
    );


    renderGallery();


  } catch (error) {

    console.error(
      "RHS GALLERY LOAD ERROR:",
      error
    );


    const container =
      getGalleryContainer();


    if (container) {

      container.innerHTML = `
        <div>
          ${
            getLanguage() === "bn"
              ? "গ্যালারি লোড করা যায়নি।"
              : "Could not load gallery."
          }
        </div>
      `;

    }

  }

}


// =====================================================
// RENDER GALLERY
// =====================================================

function renderGallery() {

  const container =
    getGalleryContainer();


  if (!container) {

    console.warn(
      "RHS: Gallery container not found."
    );

    return;

  }


  const language =
    getLanguage();


  if (
    !gallery.length
  ) {

    container.innerHTML = `
      <div>
        ${translations[language].noGallery}
      </div>
    `;

    return;

  }


  container.innerHTML =
    gallery
      .map(
        item => {

          const image =
            item.image_url ||
            item.image ||
            "";


          const title =
            item.title ||
            item.caption ||
            "RHS TOUR AND TRAVELS";


          if (!image) {

            return "";

          }


          return `
            <article class="rhs-gallery-item">

              <a
                href="${escapeHtml(image)}"
                target="_blank"
                rel="noopener noreferrer"
                class="rhs-gallery-link"
              >

                <img
                  src="${escapeHtml(image)}"
                  alt="${escapeHtml(title)}"
                  loading="lazy"
                  class="rhs-gallery-image"
                >

              </a>

              ${
                title
                  ? `
                    <div class="rhs-gallery-caption">
                      ${escapeHtml(title)}
                    </div>
                  `
                  : ""
              }

            </article>
          `;

        }
      )
      .join("");


  // ===================================================
  // GALLERY IMAGE ERROR HANDLING
  // ===================================================

  container
    .querySelectorAll(
      "img"
    )
    .forEach(
      image => {

        image.addEventListener(
          "error",
          function () {

            const item =
              image.closest(
                ".rhs-gallery-item"
              );


            if (item) {

              item.style.display =
                "none";

            }

          }
        );

      }
    );

}


// =====================================================
// ESCAPE HTML
// =====================================================

function escapeHtml(
  value
) {

  return String(
    value ?? ""
  )
    .replace(
      /&/g,
      "&amp;"
    )
    .replace(
      /</g,
      "&lt;"
    )
    .replace(
      />/g,
      "&gt;"
    )
    .replace(
      /"/g,
      "&quot;"
    )
    .replace(
      /'/g,
      "&#039;"
    );

}


// =====================================================
// BOOKING SUBMIT
// =====================================================

if (bookingForm) {

  bookingForm.addEventListener(
    "submit",
    async function (event) {

      event.preventDefault();


      const form =
        event.currentTarget;


      const f =
        new FormData(
          form
        );


      const packageId =
        String(
          f.get("package") ||
          f.get("package_id") ||
          select?.value ||
          ""
        ).trim();


      const selectedPackage =
        packages.find(
          item =>
            String(
              item.id
            ) === packageId
        );


      if (!selectedPackage) {

        alert(
          translations[
            getLanguage()
          ].selectPackage
        );

        return;

      }


      const customerName =
        String(
          f.get("name") || ""
        ).trim();


      const phone =
        String(
          f.get("phone") || ""
        ).trim();


      const travelDate =
        String(
          f.get("date") || ""
        ).trim();


      const email =
        String(
          f.get("email") || ""
        ).trim();


      const message =
        String(
          f.get("message") || ""
        ).trim();


      const people =
        getPeopleCount(
          f
        );


      if (
        !customerName ||
        !phone ||
        !travelDate
      ) {

        alert(
          translations[
            getLanguage()
          ].required
        );

        return;

      }


      if (
        !Number.isFinite(
          people
        ) ||
        people < 1
      ) {

        alert(
          translations[
            getLanguage()
          ].invalidPeople
        );

        return;

      }


      const price =
        getPackagePrice(
          selectedPackage
        );


      const total =
        price * people;


      const advance =
        total > 0
          ? Math.round(
              total * 0.5
            )
          : 0;


      const submitButton =
        form.querySelector(
          'button[type="submit"]:focus'
        ) ||
        form.querySelector(
          'button[type="submit"]'
        );


      const oldText =
        submitButton
          ? submitButton.textContent
          : "";


      if (submitButton) {

        submitButton.disabled =
          true;

        submitButton.textContent =
          translations
