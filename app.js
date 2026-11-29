// RHS contact details
const RHS_WHATSAPP_NUMBER = "8801353895907";
const RHS_FACEBOOK_URL = "https://www.facebook.com/share/19zwvpPRVj/";


// =========================
// PACKAGE DATA
// =========================

let packages = [];


// =========================
// ELEMENTS
// =========================

const grid = document.getElementById("packageGrid");
const select = document.getElementById("packageSelect");


// =========================
// MONEY FORMAT
// =========================

function money(n) {
  return "৳" + Number(n).toLocaleString("en-BD");
}


// =========================
// LOAD PACKAGES FROM DATABASE
// =========================

async function loadPackages() {

  try {

    const response = await fetch("/api/packages");

    const data = await response.json();

    if (!response.ok) {
      throw new Error(
        data.error || "Could not load packages."
      );
    }

    packages = (data.packages || []).map(p => ({
      id: p.id,
      name: p.name,
      category: p.category,
      price: p.price,
      oldPrice: p.old_price,
      tag: p.tag,
      image: p.image,
      desc: p.description,
      priceLabel: p.price_label || "From"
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
        "<p>Tour packages could not be loaded. Please try again later.</p>";
    }

  }

}


// =========================
// RENDER PACKAGES
// =========================

function renderPackages(filter = "all") {

  if (!grid) return;

  grid.innerHTML = "";

  const filtered = packages.filter(p =>
    filter === "all" ||
    p.category === filter
  );

  if (!filtered.length) {

    grid.innerHTML =
      "<p>No tour packages available.</p>";

    return;
  }

  filtered.forEach(p => {

    const card =
      document.createElement("article");

    card.className =
      "package-card";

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
              ${p.priceLabel || "From"}
            </small>

            <b>
              ${
                p.price !== null &&
                p.price !== undefined &&
                p.price !== ""
                  ? money(p.price)
                  : "Contact us"
              }

              ${
                p.price !== null &&
                p.price !== undefined &&
                p.price !== ""
                  ? "<span> / person</span>"
                  : ""
              }

            </b>

            ${
              p.oldPrice
                ? `<small>
                    Seasonal reference:
                    ${money(p.oldPrice)}
                  </small>`
                : ""
            }

          </div>

          <button
            class="card-book"
            data-book="${p.id}"
            type="button"
          >
            Book now →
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
    '<option value="">Select a tour</option>';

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
// BOOK BUTTON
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

        // Make sure the selected package
        // is actually available in the dropdown.
        const selectedPackage =
          packages.find(
            p => p.id === button.dataset.book
          );

        if (selectedPackage) {
          select.value = selectedPackage.id;
        }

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
  .forEach(a =>
    a.addEventListener(
      "click",
      () => {

        if (nav) {
          nav.classList.remove("open");
        }

      }
    )
  );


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


      // IMPORTANT:
      // Read the selected package directly
      // from the dropdown instead of depending
      // on the HTML "name" attribute.

      const selectedPackageId =
        select ? select.value : "";


      const p =
        packages.find(
          x =>
            x.id === selectedPackageId
        );


      if (!p) {

        alert(
          "Please select a tour package."
        );

        return;
      }


      const status =
        document.getElementById(
          "formStatus"
        );


      const bookingId =
        "RHS-" +
        Date.now()
          .toString(36)
          .toUpperCase();


      const msg = [

        "Assalamu Alaikum, RHS TOUR AND TRAVELS.",

        "I would like to request a tour booking.",

        `Booking reference: ${bookingId}`,

        `Package: ${p.name}`,

        `Name: ${f.get("name") || ""}`,

        `Phone: ${f.get("phone") || ""}`,

        `Travel date: ${f.get("date") || ""}`,

        `Travellers: ${f.get("people") || ""}`,

        `Package price: ${
          p.price !== null &&
          p.price !== undefined &&
          p.price !== ""
            ? money(p.price) +
              " per person"
            : "Price to be confirmed"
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
          "Submitting your enquiry…";

      }


      try {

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
                    Number(
                      f.get("people")
                    ),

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
            "Could not save the enquiry."
          );

        }


        const savedId =
          data.bookingId;


        const whatsappMsg =
          msg.replace(
            `Booking reference: ${bookingId}`,
            `Booking reference: ${savedId}`
          );


        // Open WhatsApp

        window.open(
          `https://wa.me/${RHS_WHATSAPP_NUMBER}?text=${encodeURIComponent(whatsappMsg)}`,
          "_blank",
          "noopener"
        );


        if (status) {

          status.textContent =
            `Enquiry ${savedId} saved. WhatsApp is opening. Your booking is not confirmed until RHS staff confirms it.`;

        }


        form.reset();


        // Reset package dropdown

        if (select) {

          select.value = "";

        }


      } catch (err) {

        console.error(
          "Booking error:",
          err
        );


        if (status) {

          status.textContent =
            `Your enquiry could not be saved to the dashboard: ${err.message}. Please contact RHS on WhatsApp directly.`;

        }

      }

    }
  );

}


// =========================
// START WEBSITE
// =========================

loadPackages();
