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
      "Loading..."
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
      "লোড হচ্ছে..."
  }

};


function getLanguage() {

  return (
    localStorage.getItem(
      "rhsLanguage"
    ) || "en"
  );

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

}


function updateLanguage() {

  const language =
    getLanguage();

  document.documentElement.lang =
    language === "bn"
      ? "bn"
      : "en";

  document
    .querySelectorAll("[data-en]")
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
    return;
  }

  const button =
    document.createElement("button");

  button.id =
    "rhsLanguageSwitcher";

  button.type =
    "button";

  button.textContent =
    getLanguage() === "bn"
      ? "English"
      : "বাংলা";

  button.style.cssText = `
    position:fixed;
    right:18px;
    bottom:18px;
    z-index:9999;
    border:0;
    border-radius:999px;
    padding:10px 16px;
    background:#0b3b35;
    color:#fff;
    font-weight:700;
    cursor:pointer;
    box-shadow:0 8px 25px rgba(0,0,0,.18);
  `;

  button.addEventListener(
    "click",
    () => {

      const next =
        getLanguage() === "en"
          ? "bn"
          : "en";

      setLanguage(next);

      button.textContent =
        next === "bn"
          ? "English"
          : "বাংলা";

    }
  );

  document.body.appendChild(
    button
  );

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
    ).padStart(2, "0");

  const day =
    String(
      today.getDate()
    ).padStart(2, "0");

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

    return Math.floor(value);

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
          Could not load packages.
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


  if (!packages.length) {

    grid.innerHTML = `
      <div>
        No tour packages available.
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
            packageItem.name ||
            "Tour Package";

          const category =
            packageItem.category ||
            "";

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
            packageItem.tag ||
            "";

          const image =
            packageItem.image ||
            "";

          const description =
            packageItem.description ||
            packageItem.desc ||
            "";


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
                          Contact us
                        </strong>
                      `
                  }

                </div>

                <button
                  type="button"
                  class="package-book-btn"
                  data-package-id="${escapeHtml(id)}"
                >
                  Book Now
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


  select.innerHTML = `
    <option value="">
      Select a package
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
        packageItem.name ||
        "Tour Package";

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
        new FormData(form);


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
          "Saving booking...";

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

        const whatsappMessage =
          [
            "RHS TOUR & TRAVELS",
            "",
            "Booking Request",
            "",
            `Booking ID: ${savedId}`,
            `Package: ${selectedPackage.name || ""}`,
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
              ? `Total: ${formatMoney(total)}`
              : "",
            price > 0
              ? `50% Advance: ${formatMoney(advance)}`
              : "",
            "",
            "Please confirm my booking."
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
            "Book Now";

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
