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


// =====================================================
// DATA
// =====================================================

let packages = [];


// =====================================================
// LANGUAGE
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
      "Select a package",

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
      "Please confirm my booking."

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
      "একটি প্যাকেজ নির্বাচন করুন",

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
      "অনুগ্রহ করে আমার বুকিং নিশ্চিত করুন।"

  }

};


function getLanguage() {

  const language =
    localStorage.getItem(
      "rhsLanguage"
    );

  return language === "bn"
    ? "bn"
    : "en";

}


function setLanguage(language) {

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

  updateLanguageSwitcher();

}


// =====================================================
// UPDATE STATIC HTML LANGUAGE
// =====================================================

function updateLanguage() {

  const language =
    getLanguage();

  document.documentElement.lang =
    language === "bn"
      ? "bn"
      : "en";


  // -----------------------------------------------
  // Normal text
  // -----------------------------------------------

  document
    .querySelectorAll(
      "[data-en]"
    )
    .forEach(element => {

      const value =
        element.getAttribute(
          `data-${language}`
        );

      if (value !== null) {

        element.textContent =
          value;

      }

    });


  // -----------------------------------------------
  // Placeholder
  // -----------------------------------------------

  document
    .querySelectorAll(
      "[data-placeholder-en]"
    )
    .forEach(element => {

      const value =
        element.getAttribute(
          `data-placeholder-${language}`
        );

      if (value !== null) {

        element.placeholder =
          value;

      }

    });


  // -----------------------------------------------
  // Title
  // -----------------------------------------------

  document
    .querySelectorAll(
      "[data-title-en]"
    )
    .forEach(element => {

      const value =
        element.getAttribute(
          `data-title-${language}`
        );

      if (value !== null) {

        element.title =
          value;

      }

    });


  // -----------------------------------------------
  // Aria label
  // -----------------------------------------------

  document
    .querySelectorAll(
      "[data-aria-en]"
    )
    .forEach(element => {

      const value =
        element.getAttribute(
          `data-aria-${language}`
        );

      if (value !== null) {

        element.setAttribute(
          "aria-label",
          value
        );

      }

    });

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
    () => {

      const next =
        getLanguage() === "en"
          ? "bn"
          : "en";

      setLanguage(next);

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
// FACEBOOK LINKS
// =====================================================

function setupFacebookLinks() {

  document
    .querySelectorAll(
      'a[href*="facebook.com"]'
    )
    .forEach(link => {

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
// NUMBER OF PEOPLE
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
// PACKAGE TEXT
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


  if (language === "bn") {

    const categoryTranslations = {

      adventure:
        "অ্যাডভেঞ্চার",

      beach:
        "সমুদ্র সৈকত",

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
// PACKAGE LOAD
// =====================================================

async function loadPackages() {

  try {

    if (grid) {

      grid.innerHTML =
        `<div>${translations[getLanguage()].loading}</div>`;

    }


    const response =
      await fetch(
        "/api/packages",
        {
          cache: "no-store"
        }
      );


    const data =
      await response.json();


    if (
      !response.ok ||
      !data.ok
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


    renderPackages();

    populatePackageSelect();


  } catch (error) {

    console.error(
      "PACKAGE LOAD ERROR:",
      error
    );


    if (grid) {

      grid.innerHTML = `
        <div>
          ${
            getLanguage() === "bn"
              ? "প্যাকেজ লোড করা যায়নি।"
              : "Could not load packages."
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


  if (!packages.length) {

    grid.innerHTML = `
      <div>
        ${t.noPackages}
      </div>
    `;

    return;

  }


  grid.innerHTML =
    packages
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
    .forEach(button => {

      button.addEventListener(
        "click",
        () => {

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

    });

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
    async event => {

      event.preventDefault();


      const form =
        event.currentTarget;


      const f =
        new FormData(
          form
        );


      // =============================================
      // SELECTED PACKAGE
      // =============================================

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


      // =============================================
      // FORM DATA
      // =============================================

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
        getPeopleCount(f);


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


      // =============================================
      // PRICE
      // =============================================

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


      // =============================================
      // DISABLE BUTTON
      // =============================================

      const submitButton =
        form.querySelector(
          'button[type="submit"], input[type="submit"]'
        );


      const oldText =
        submitButton
          ? submitButton.textContent
          : "";


      if (submitButton) {

        submitButton.disabled =
          true;


        submitButton.textContent =
          translations[
            getLanguage()
          ].savingBooking;

      }


      try {

        // =========================================
        // CREATE BOOKING
        // =========================================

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

                  package_id:
                    String(
                      selectedPackage.id
                    ),

                  package_name:
                    selectedPackage.name ||
                    "",

                  customer_name:
                    customerName,

                  phone:
                    phone,

                  email:
                    email,

                  travel_date:
                    travelDate,

                  people:
                    people,

                  message:
                    message

                })
            }
          );


        const data =
          await response.json();


        if (
          !response.ok ||
          !data.ok
        ) {

          throw new Error(
            data.error ||
            translations[
              getLanguage()
            ].bookingError
          );

        }


        const savedId =
          data.booking_id;


        if (!savedId) {

          throw new Error(
            "Booking ID was not returned by the server."
          );

        }


        // =========================================
        // WHATSAPP MESSAGE
        // =========================================

        const language =
          getLanguage();


        const t =
          translations[
            language
          ];


        const whatsappMessage =
          [
            "RHS TOUR & TRAVELS",
            "",
            t.bookingRequest,
            "",
            `Booking ID: ${savedId}`,
            `Package: ${getPackageName(selectedPackage)}`,
            `Name: ${customerName}`,
            `Phone: ${phone}`,
            `Travel Date: ${travelDate}`,
            `Travellers: ${people}`,
            email
              ? `Email: ${email}`
              : "",
            message
              ? `Message: ${message}`
              : "",
            price > 0
              ? `${t.total}: ${formatMoney(total)}`
              : "",
            price > 0
              ? `${t.advance}: ${formatMoney(advance)}`
              : "",
            "",
            t.pleaseConfirm
          ]
            .filter(Boolean)
            .join("\n");


        // =========================================
        // PAYMENT PAGE
        // =========================================

        if (
          price > 0
        ) {

          const paymentUrl =
            "/payment.html" +
            `?booking=${encodeURIComponent(savedId)}` +
            `&package=${encodeURIComponent(selectedPackage.id)}` +
            `&amount=${encodeURIComponent(advance)}` +
            `&name=${encodeURIComponent(customerName)}` +
            `&phone=${encodeURIComponent(phone)}`;


          window.location.href =
            paymentUrl;


          return;

        }


        // =========================================
        // NO PRICE
        // =========================================

        const whatsappUrl =
          `https://wa.me/${RHS_WHATSAPP_NUMBER}` +
          `?text=${encodeURIComponent(
            whatsappMessage
          )}`;


        window.open(
          whatsappUrl,
          "_blank",
          "noopener,noreferrer"
        );


        alert(
          translations[
            getLanguage()
          ].bookingSuccess
        );


        form.reset();


      } catch (error) {

        console.error(
          "BOOKING ERROR:",
          error
        );


        alert(
          error?.message ||
          translations[
            getLanguage()
          ].bookingError
        );


      } finally {

        if (submitButton) {

          submitButton.disabled =
            false;


          submitButton.textContent =
            oldText ||
            translations[
              getLanguage()
            ].bookNow;

        }

      }

    }
  );

}


// =====================================================
// STARTUP
// =====================================================

createLanguageSwitcher();

setupFacebookLinks();

setupDateField();

updateLanguage();

loadPackages();
