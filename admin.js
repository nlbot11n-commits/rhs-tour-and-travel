/* =====================================================
   RHS TOUR AND TRAVELS
   ADMIN.JS
   ===================================================== */

const $ = (id) => document.getElementById(id);

const state = {
  bookings: [],
  destinations: [],
  packages: [],
  gallery: [],
  editingPackage: false,
  editingDestination: false
};


/* =====================================================
   BASIC HELPERS
   ===================================================== */

function showLogin() {

  const login =
    $("loginPanel");

  const dashboard =
    $("dashboard");


  if (login) {

    login.style.display =
      "block";

    login.hidden =
      false;

  }


  if (dashboard) {

    dashboard.style.display =
      "none";

    dashboard.hidden =
      true;

  }

}


function showDashboard() {

  const login =
    $("loginPanel");

  const dashboard =
    $("dashboard");


  if (login) {

    login.style.display =
      "none";

    login.hidden =
      true;

  }


  if (dashboard) {

    dashboard.style.display =
      "block";

    dashboard.hidden =
      false;

  }

}


function setMessage(
  id,
  message,
  type = ""
) {

  const el =
    $(id);


  if (!el) return;


  el.textContent =
    message;


  el.className =
    type
      ? `message ${type}`
      : "message";

}


function escapeHtml(value) {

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


function cell(value) {

  return escapeHtml(
    value ?? ""
  );

}


function capitalize(value) {

  if (!value) {
    return "";
  }


  return String(value)
    .charAt(0)
    .toUpperCase() +
    String(value).slice(1);

}


function formatPrice(value) {

  const number =
    Number(value || 0);


  return `৳${number.toLocaleString("en-BD")}`;

}


function formatDate(value) {

  if (!value) {
    return "-";
  }


  const date =
    new Date(value);


  if (
    Number.isNaN(
      date.getTime()
    )
  ) {

    return cell(value);

  }


  return date.toLocaleDateString(
    "en-GB"
  );

}


function formatDateTime(value) {

  if (!value) {
    return "-";
  }


  const date =
    new Date(value);


  if (
    Number.isNaN(
      date.getTime()
    )
  ) {

    return cell(value);

  }


  return date.toLocaleString(
    "en-GB"
  );

}


/* =====================================================
   API
   ===================================================== */

async function api(
  path,
  options = {}
) {

  const response =
    await fetch(
      `/api${path}`,
      {
        credentials:
          "include",

        ...options,

        headers: {
          ...(options.body
            ? {
                "Content-Type":
                  "application/json"
              }
            : {}),

          ...(options.headers || {})
        }

      }
    );


  let data = {};


  try {

    data =
      await response.json();

  } catch (_) {

    data = {};

  }


  if (!response.ok) {

    throw new Error(
      data.error ||
      data.message ||
      `Request failed (${response.status})`
    );

  }


  return data;

}


/* =====================================================
   LOGIN
   ===================================================== */

async function login() {

  const email =
    document.querySelector(
      '#loginForm input[name="email"]'
    )?.value.trim() ||
    "";


  const password =
    document.querySelector(
      '#loginForm input[name="password"]'
    )?.value ||
    "";


  if (
    !email ||
    !password
  ) {

    setMessage(
      "loginMessage",
      "Please enter email and password.",
      "error"
    );

    return;

  }


  setMessage(
    "loginMessage",
    "Signing in..."
  );


  try {

    await api(
      "/admin/login",
      {
        method:
          "POST",

        body:
          JSON.stringify({
            email,
            password
          })

      }
    );


    setMessage(
      "loginMessage",
      "Login successful.",
      "success"
    );


    showDashboard();


    await loadAll();


  } catch (error) {

    showLogin();


    setMessage(
      "loginMessage",
      error.message ||
      "Login failed.",
      "error"
    );

  }

}


/* =====================================================
   LOGOUT
   ===================================================== */

async function logout() {

  try {

    await api(
      "/admin/logout",
      {
        method:
          "POST"
      }
    );

  } catch (_) {
    // Ignore logout errors.
  }


  showLogin();


  const passwordInput =
    document.querySelector(
      '#loginForm input[name="password"]'
    );


  if (passwordInput) {

    passwordInput.value =
      "";

  }


  setMessage(
    "loginMessage",
    "You have been signed out."
  );

}


/* =====================================================
   SESSION CHECK
   ===================================================== */

async function checkSession() {

  showLogin();


  try {

    await api(
      "/admin/me"
    );


    showDashboard();


    await loadAll();


  } catch (_) {

    showLogin();

  }

}


/* =====================================================
   LOAD EVERYTHING
   ===================================================== */

async function loadAll() {

  /*
   * Destinations are loaded first because
   * package and gallery forms use them.
   */

  await loadDestinations();


  await Promise.all([
    loadBookings(),
    loadPackages(),
    loadGallery()
  ]);

}


/* =====================================================
   CUSTOMER ENQUIRY / BOOKINGS
   ===================================================== */

async function loadBookings() {

  try {

    const data =
      await api(
        "/admin/bookings"
      );


    state.bookings =
      Array.isArray(data)
        ? data
        : (
            data.bookings ||
            []
          );


    renderBookings();


  } catch (error) {

    console.error(
      "Bookings:",
      error
    );


    const rows =
      $("bookingRows");


    if (rows) {

      rows.innerHTML = `
        <tr>
          <td colspan="10">
            Unable to load bookings.
          </td>
        </tr>
      `;

    }

  }

}


function renderBookings() {

  const rows =
    $("bookingRows");


  if (!rows) return;


  if (!state.bookings.length) {

    rows.innerHTML = `
      <tr>
        <td colspan="10">
          No customer enquiries yet.
        </td>
      </tr>
    `;

    return;

  }


  rows.innerHTML =
    state.bookings.map(
      (booking) => {

        const paymentStatus =
          booking.payment_status ||
          "unpaid";


        const bookingStatus =
          booking.status ||
          "pending";


        const total =
          Number(
            booking.full_amount ||
            0
          );


        const advance =
          Number(
            booking.advance_amount ||
            0
          );


        const due =
          Math.max(
            total - advance,
            0
          );


        return `
          <tr>

            <td>
              <strong>
                ${cell(
                  booking.booking_id
                )}
              </strong>
            </td>

            <td>

              <strong>
                ${cell(
                  booking.customer_name
                )}
              </strong>

              <br>

              <small>
                ${cell(
                  booking.phone
                )}
              </small>

              ${
                booking.email
                  ? `
                    <br>
                    <small>
                      ${cell(
                        booking.email
                      )}
                    </small>
                  `
                  : ""
              }

              ${
                booking.message
                  ? `
                    <br>
                    <small>
                      ${cell(
                        booking.message
                      )}
                    </small>
                  `
                  : ""
              }

            </td>

            <td>
              ${cell(
                booking.package_name
              )}
            </td>

            <td>
              ${formatDate(
                booking.travel_date
              )}
            </td>

            <td>
              ${Number(
                booking.people || 0
              )}
              person(s)
            </td>

            <td>

              ${capitalize(
                booking.payment_method ||
                "-"
              )}

              ${
                booking.transaction_id
                  ? `
                    <br>
                    <small>
                      ${cell(
                        booking.transaction_id
                      )}
                    </small>
                  `
                  : ""
              }

            </td>

            <td>

              <strong>
                ${capitalize(
                  paymentStatus
                )}
              </strong>

              <br>

              Total:
              ${formatPrice(
                total
              )}

              <br>

              Advance:
              ${formatPrice(
                advance
              )}

              <br>

              Due:
              ${formatPrice(
                due
              )}

              ${
                paymentStatus !==
                "paid"
                  ? `
                    <div
                      class="admin-action-row"
                    >

                      <button
                        type="button"
                        onclick="
                          markPayment(
                            '${encodeURIComponent(
                              booking.id
                            )}',
                            'paid'
                          )
                        "
                      >
                        Mark Paid
                      </button>

                      <button
                        type="button"
                        onclick="
                          markPayment(
                            '${encodeURIComponent(
                              booking.id
                            )}',
                            'rejected'
                          )
                        "
                      >
                        Reject
                      </button>

                    </div>
                  `
                  : ""
              }

            </td>


            <td>

              <select
                onchange="
                  updateBookingStatus(
                    '${encodeURIComponent(
                      booking.id
                    )}',
                    this.value
                  )
                "
              >

                <option
                  value="pending"
                  ${
                    bookingStatus ===
                    "pending"
                      ? "selected"
                      : ""
                  }
                >
                  Pending
                </option>


                <option
                  value="confirmed"
                  ${
                    bookingStatus ===
                    "confirmed"
                      ? "selected"
                      : ""
                  }
                >
                  Confirmed
                </option>


                <option
                  value="completed"
                  ${
                    bookingStatus ===
                    "completed"
                      ? "selected"
                      : ""
                  }
                >
                  Completed
                </option>


                <option
                  value="cancelled"
                  ${
                    bookingStatus ===
                    "cancelled"
                      ? "selected"
                      : ""
                  }
                >
                  Cancelled
                </option>

              </select>

            </td>


            <td>

              <div
                class="admin-action-column"
              >

                <button
                  type="button"
                  onclick="
                    openReceipt(
                      '${encodeURIComponent(
                        booking.id
                      )}'
                    )
                  "
                >
                  Receipt
                </button>


                <button
                  type="button"
                  onclick="
                    emailReceipt(
                      '${encodeURIComponent(
                        booking.id
                      )}'
                    )
                  "
                >
                  Email
                </button>


                <button
                  type="button"
                  onclick="
                    openWhatsApp(
                      '${encodeURIComponent(
                        booking.id
                      )}'
                    )
                  "
                >
                  WhatsApp
                </button>

              </div>

            </td>

          </tr>
        `;

      }
    ).join("");

}


/* =====================================================
   UPDATE BOOKING STATUS
   ===================================================== */

async function updateBookingStatus(
  encodedId,
  status
) {

  const id =
    decodeURIComponent(
      encodedId
    );


  try {

    await api(
      `/admin/bookings/${encodeURIComponent(id)}`,
      {
        method:
          "PATCH",

        body:
          JSON.stringify({
            status
          })
      }
    );


    await loadBookings();


  } catch (error) {

    alert(
      error.message ||
      "Unable to update booking status."
    );


    await loadBookings();

  }

}


/* =====================================================
   PAYMENT STATUS
   ===================================================== */

async function markPayment(
  encodedId,
  status
) {

  const id =
    decodeURIComponent(
      encodedId
    );


  const question =
    status === "paid"
      ? "Mark this payment as PAID?"
      : "Reject this payment?";


  if (!confirm(question)) {
    return;
  }


  try {

    await api(
      `/admin/bookings/${encodeURIComponent(id)}/payment`,
      {
        method:
          "PATCH",

        body:
          JSON.stringify({
            paymentStatus:
              status
          })
      }
    );


    await loadBookings();


  } catch (error) {

    alert(
      error.message ||
      "Unable to update payment."
    );


    await loadBookings();

  }

}


/* =====================================================
   RECEIPT
   ===================================================== */

async function openReceipt(
  encodedId
) {

  const id =
    decodeURIComponent(
      encodedId
    );


  try {

    const data =
      await api(
        `/admin/bookings/${encodeURIComponent(id)}/receipt`
      );


    const receiptUrl =
      data.receiptUrl ||
      data.receipt_url;


    if (!receiptUrl) {

      throw new Error(
        "Receipt URL was not returned."
      );

    }


    window.open(
      receiptUrl,
      "_blank"
    );


  } catch (error) {

    alert(
      error.message ||
      "Unable to open receipt."
    );

  }

}


/* =====================================================
   EMAIL RECEIPT
   ===================================================== */

async function emailReceipt(
  encodedId
) {

  const id =
    decodeURIComponent(
      encodedId
    );


  if (!confirm(
    "Send the receipt by email?"
  )) {

    return;

  }


  try {

    await api(
      `/admin/bookings/${encodeURIComponent(id)}/email-receipt`,
      {
        method:
          "POST"
      }
    );


    alert(
      "Receipt email sent successfully."
    );


  } catch (error) {

    alert(
      error.message ||
      "Unable to send receipt email."
    );

  }

}


/* =====================================================
   WHATSAPP
   ===================================================== */

function openWhatsApp(
  encodedId
) {

  const id =
    decodeURIComponent(
      encodedId
    );


  const booking =
    state.bookings.find(
      (item) =>
        String(item.id) ===
        String(id)
    );


  if (!booking) {

    alert(
      "Booking not found."
    );

    return;

  }


  const phone =
    String(
      booking.phone || ""
    )
    .replace(
      /[^\d+]/g,
      ""
    );


  if (!phone) {

    alert(
      "Customer phone number is missing."
    );

    return;

  }


  const message = `
RHS TOUR AND TRAVELS

Booking ID: ${
    booking.booking_id || "-"
  }
Customer: ${
    booking.customer_name || "-"
  }
Package: ${
    booking.package_name || "-"
  }
Travel Date: ${
    booking.travel_date || "-"
  }
People: ${
    booking.people || "-"
  }
Payment Status: ${
    booking.payment_status || "-"
  }
Booking Status: ${
    booking.status || "-"
  }
`.trim();


  const whatsappUrl =
    `https://wa.me/${phone.replace(
      "+",
      ""
    )}?text=${encodeURIComponent(
      message
    )}`;


  window.open(
    whatsappUrl,
    "_blank"
  );

}


/* =====================================================
   DESTINATIONS
   ===================================================== */

async function loadDestinations() {

  try {

    const data =
      await api(
        "/admin/destinations"
      );


    state.destinations =
      Array.isArray(data)
        ? data
        : (
            data.destinations ||
            []
          );


    renderDestinations();


    updateDestinationSelectors();


  } catch (error) {

    console.error(
      "Destinations:",
      error
    );


    const rows =
      $("destinationRows");


    if (rows) {

      rows.innerHTML = `
        <div class="empty-state">
          Unable to load destinations.
        </div>
      `;

    }


    updateDestinationSelectors();

  }

}


/* =====================================================
   DESTINATION SELECTORS
   ===================================================== */

function updateDestinationSelectors() {

  const packageSelect =
    $("packageDestination");


  const gallerySelect =
    $("galleryDestination");


  const options =
    state.destinations
      .filter(
        (destination) =>
          Number(
            destination.active ?? 1
          ) === 1
      )
      .map(
        (destination) => `
          <option
            value="${cell(
              destination.id
            )}"
          >
            ${cell(
              destination.name
            )}
          </option>
        `
      )
      .join("");


  if (packageSelect) {

    const current =
      packageSelect.value;


    packageSelect.innerHTML = `
      <option value="">
        Select destination
      </option>
      ${options}
    `;


    if (
      current &&
      state.destinations.some(
        (item) =>
          String(item.id) ===
          String(current)
      )
    ) {

      packageSelect.value =
        current;

    }

  }


  if (gallerySelect) {

    const current =
      gallerySelect.value;


    gallerySelect.innerHTML = `
      <option value="">
        Select destination
      </option>
      ${options}
    `;


    if (
      current &&
      state.destinations.some(
        (item) =>
          String(item.id) ===
          String(current)
      )
    ) {

      gallerySelect.value =
        current;

    }

  }

}


/* =====================================================
   DESTINATION NAME HELPER
   ===================================================== */

function getDestinationName(
  destinationId
) {

  if (
    destinationId ===
    null ||
    destinationId ===
    undefined ||
    destinationId === ""
  ) {

    return "";

  }


  const destination =
    state.destinations.find(
      (item) =>
        String(item.id) ===
        String(destinationId)
    );


  return destination
    ? destination.name
    : "";

}


/* =====================================================
   RENDER DESTINATIONS
   ===================================================== */

function renderDestinations() {

  const rows =
    $("destinationRows");


  if (!rows) return;


  if (!state.destinations.length) {

    rows.innerHTML = `
      <div class="empty-state">
        No destinations yet.
        Create your first destination above.
      </div>
    `;

    return;

  }


  rows.innerHTML =
    state.destinations.map(
      (destination) => {

        const image =
          destination.image ||
          "";


        return `
          <article
            class="destination-card"
          >

            ${
              image
                ? `
                  <img
                    src="${cell(image)}"
                    alt="${cell(
                      destination.name ||
                      "Destination"
                    )}"
                  >
                `
                : `
                  <div
                    style="
                      width:90px;
                      height:65px;
                      border-radius:9px;
                      background:#eef4f1;
                      display:flex;
                      align-items:center;
                      justify-content:center;
                      color:#718079;
                      font-size:11px;
                      text-align:center;
                    "
                  >
                    No image
                  </div>
                `
            }


            <div>

              <h3>
                ${cell(
                  destination.name
                )}
              </h3>


              <span
                class="destination-code"
              >
                ${cell(
                  destination.id
                )}
              </span>


              ${
                destination.description
                  ? `
                    <p>
                      ${cell(
                        destination.description
                      )}
                    </p>
                  `
                  : ""
              }


              <small>
                ${
                  Number(
                    destination.active ??
                    1
                  ) === 1
                    ? "Active"
                    : "Inactive"
                }
              </small>

            </div>


            <div
              class="destination-actions"
            >

              <button
                type="button"
                onclick="
                  editDestination(
                    '${encodeURIComponent(
                      destination.id
                    )}'
                  )
                "
              >
                Edit
              </button>


              <button
                type="button"
                onclick="
                  deleteDestination(
                    '${encodeURIComponent(
                      destination.id
                    )}'
                  )
                "
              >
                Delete
              </button>

            </div>

          </article>
        `;

      }
    ).join("");

}


/* =====================================================
   EDIT DESTINATION
   ===================================================== */

function editDestination(
  encodedId
) {

  const id =
    decodeURIComponent(
      encodedId
    );


  const destination =
    state.destinations.find(
      (item) =>
        String(item.id) ===
        String(id)
    );


  if (!destination) {

    alert(
      "Destination not found."
    );

    return;

  }


  state.editingDestination =
    true;


  if ($("destinationId")) {

    $("destinationId").value =
      destination.id || "";

    $("destinationId").readOnly =
      true;

  }


  if ($("destinationEditId")) {

    $("destinationEditId").value =
      destination.id || "";

  }


  if ($("destinationName")) {

    $("destinationName").value =
      destination.name || "";

  }


  if ($("destinationImage")) {

    $("destinationImage").value =
      destination.image || "";

  }


  if ($("destinationDescription")) {

    $("destinationDescription").value =
      destination.description || "";

  }


  const saveButton =
    $("destinationSave");


  if (saveButton) {

    saveButton.textContent =
      "Update Destination";

  }


  setMessage(
    "destinationMessage",
    "Editing destination: " +
      (
        destination.name ||
        ""
      )
  );


  const section =
    $("destination-management");


  if (section) {

    section.scrollIntoView({
      behavior:
        "smooth",

      block:
        "start"
    });

  }

}


/* =====================================================
   RESET DESTINATION FORM
   ===================================================== */

function resetDestinationForm() {

  state.editingDestination =
    false;


  const form =
    $("destinationForm");


  if (form) {

    form.reset();

  }


  if ($("destinationEditId")) {

    $("destinationEditId").value =
      "";

  }


  if ($("destinationId")) {

    $("destinationId").value =
      "";

    $("destinationId").readOnly =
      false;

  }


  const saveButton =
    $("destinationSave");


  if (saveButton) {

    saveButton.textContent =
      "Add Destination";

  }


  setMessage(
    "destinationMessage",
    ""
  );

}


/* =====================================================
   ADD / UPDATE DESTINATION
   ===================================================== */

async function saveDestination(
  event
) {

  if (event) {

    event.preventDefault();

  }


  const id =
    $("destinationEditId")
      ?.value.trim() ||
    $("destinationId")
      ?.value.trim() ||
    "";


  const name =
    $("destinationName")
      ?.value.trim() ||
    "";


  const image =
    $("destinationImage")
      ?.value.trim() ||
    "";


  const description =
    $("destinationDescription")
      ?.value.trim() ||
    "";


  if (!id) {

    setMessage(
      "destinationMessage",
      "Please enter destination ID.",
      "error"
    );

    return;

  }


  if (!name) {

    setMessage(
      "destinationMessage",
      "Please enter destination name.",
      "error"
    );

    return;

  }


  setMessage(
    "destinationMessage",
    id &&
    state.editingDestination
      ? "Updating destination..."
      : "Adding destination..."
  );


  try {

    await api(
      "/admin/destinations",
      {
        method:
          "POST",

        body:
          JSON.stringify({
            id,
            name,
            description,
            image,
            active: 1
          })
      }
    );


    setMessage(
      "destinationMessage",
      state.editingDestination
        ? "Destination updated successfully."
        : "Destination added successfully.",
      "success"
    );


    resetDestinationForm();


    await loadDestinations();


  } catch (error) {

    setMessage(
      "destinationMessage",
      error.message ||
      "Unable to save destination.",
      "error"
    );

  }

}


/* =====================================================
   DELETE DESTINATION
   ===================================================== */

async function deleteDestination(
  encodedId
) {

  const id =
    decodeURIComponent(
      encodedId
    );


  const destination =
    state.destinations.find(
      (item) =>
        String(item.id) ===
        String(id)
    );


  const name =
    destination?.name ||
    "this destination";


  const confirmed =
    confirm(
      `Delete "${name}"?\n\n` +
      `This will remove the destination/album only. ` +
      `Packages and gallery photos will NOT be deleted, ` +
      `but they will become unassigned.`
    );


  if (!confirmed) {

    return;

  }


  try {

    await api(
      `/admin/destinations/${encodeURIComponent(id)}`,
      {
        method:
          "DELETE"
      }
    );


    await loadDestinations();


    await Promise.all([
      loadPackages(),
      loadGallery()
    ]);


    alert(
      "Destination deleted successfully."
    );


  } catch (error) {

    alert(
      error.message ||
      "Unable to delete destination."
    );

  }

}


/* =====================================================
   PACKAGES
   ===================================================== */

async function loadPackages() {

  try {

    const data =
      await api(
        "/packages"
      );


    state.packages =
      Array.isArray(data)
        ? data
        : (
            data.packages ||
            []
          );


    renderPackages();


  } catch (error) {

    console.error(
      "Packages:",
      error
    );


    const rows =
      $("packageRows");


    if (rows) {

      rows.innerHTML = `
        <tr>
          <td colspan="5">
            Unable to load packages.
          </td>
        </tr>
      `;

    }

  }

}


function renderPackages() {

  const rows =
    $("packageRows");


  if (!rows) return;


  if (!state.packages.length) {

    rows.innerHTML = `
      <tr>
        <td colspan="5">
          No packages found.
        </td>
      </tr>
    `;

    return;

  }


  rows.innerHTML =
    state.packages.map(
      (pkg) => {

        const destinationName =
          getDestinationName(
            pkg.destination_id ||
            pkg.destinationId
          );


        return `

          <tr>

            <td>

              <strong>
                ${cell(
                  pkg.name
                )}
              </strong>

              <br>

              <small>
                Code:
                ${cell(
                  pkg.id
                )}
              </small>

            </td>


            <td>

              ${
                destinationName
                  ? `
                    <span
                      class="package-destination"
                    >
                      ${cell(
                        destinationName
                      )}
                    </span>
                  `
                  : `
                    <small>
                      Unassigned
                    </small>
                  `
              }

            </td>


            <td>
              ${formatPrice(
                pkg.price
              )}
            </td>


            <td>
              ${cell(
                pkg.category
              )}
            </td>


            <td>

              <div
                class="admin-action-row"
              >

                <button
                  type="button"
                  onclick="
                    editPackage(
                      '${encodeURIComponent(
                        pkg.id
                      )}'
                    )
                  "
                >
                  Edit
                </button>


                <button
                  type="button"
                  onclick="
                    deletePackage(
                      '${encodeURIComponent(
                        pkg.id
                      )}'
                    )
                  "
                >
                  Delete
                </button>

              </div>

            </td>

          </tr>

        `;

      }
    ).join("");

}


/* =====================================================
   EDIT PACKAGE
   ===================================================== */

function editPackage(
  encodedId
) {

  const id =
    decodeURIComponent(
      encodedId
    );


  const pkg =
    state.packages.find(
      (item) =>
        String(item.id) ===
        String(id)
    );


  if (!pkg) {

    alert(
      "Package not found."
    );

    return;

  }


  state.editingPackage =
    true;


  if ($("packageId")) {

    $("packageId").value =
      pkg.id || "";

  }


  if ($("packageEditId")) {

    $("packageEditId").value =
      pkg.id || "";

  }


  if ($("packageDestination")) {

    $("packageDestination").value =
      pkg.destination_id ||
      pkg.destinationId ||
      "";

  }


  if ($("packageName")) {

    $("packageName").value =
      pkg.name || "";

  }


  if ($("packageCategory")) {

    $("packageCategory").value =
      pkg.category || "";

  }


  if ($("packagePrice")) {

    $("packagePrice").value =
      pkg.price ?? "";

  }


  if ($("packageOldPrice")) {

    $("packageOldPrice").value =
      pkg.old_price ??
      pkg.oldPrice ??
      "";

  }


  if ($("packageTag")) {

    $("packageTag").value =
      pkg.tag || "";

  }


  if ($("packageImage")) {

    $("packageImage").value =
      pkg.image || "";

  }


  if ($("packageDescription")) {

    $("packageDescription").value =
      pkg.description || "";

  }


  if ($("packagePriceLabel")) {

    $("packagePriceLabel").value =
      pkg.price_label ||
      "From";

  }


  const saveButton =
    $("packageSave");


  if (saveButton) {

    saveButton.textContent =
      "Update Package";

  }


  setMessage(
    "packageMessage",
    "Editing package: " +
      (
        pkg.name ||
        ""
      )
  );


  const section =
    $("package-editing") ||
    $("new-package");


  if (section) {

    section.scrollIntoView({
      behavior:
        "smooth",

      block:
        "start"
    });

  }

}


/* =====================================================
   RESET PACKAGE FORM
   ===================================================== */

function resetPackageForm() {

  state.editingPackage =
    false;


  const form =
    $("packageForm");


  if (form) {

    form.reset();

  }


  if ($("packageId")) {

    $("packageId").value =
      "";

  }


  if ($("packageEditId")) {

    $("packageEditId").value =
      "";

  }


  if ($("packageDestination")) {

    $("packageDestination").value =
      "";

  }


  if ($("packagePriceLabel")) {

    $("packagePriceLabel").value =
      "From";

  }


  const saveButton =
    $("packageSave");


  if (saveButton) {

    saveButton.textContent =
      "Add Package";

  }


  setMessage(
    "packageMessage",
    ""
  );

}


/* =====================================================
   ADD / UPDATE PACKAGE
   ===================================================== */

async function savePackage(
  event
) {

  if (event) {

    event.preventDefault();

  }


  const id =
    $("packageEditId")
      ?.value.trim() ||
    $("packageId")
      ?.value.trim() ||
    "";


  const destinationId =
    $("packageDestination")
      ?.value.trim() ||
    "";


  const name =
    $("packageName")
      ?.value.trim() ||
    "";


  const category =
    $("packageCategory")
      ?.value.trim() ||
    "";


  const price =
    $("packagePrice")
      ?.value.trim() ||
    "";


  const oldPrice =
    $("packageOldPrice")
      ?.value.trim() ||
    "";


  const tag =
    $("packageTag")
      ?.value.trim() ||
    "";


  const image =
    $("packageImage")
      ?.value.trim() ||
    "";


  const description =
    $("packageDescription")
      ?.value.trim() ||
    "";


  const priceLabel =
    $("packagePriceLabel")
      ?.value.trim() ||
    "From";


  if (!destinationId) {

    setMessage(
      "packageMessage",
      "Please select a destination.",
      "error"
    );

    return;

  }


  if (!name) {

    setMessage(
      "packageMessage",
      "Please enter package name.",
      "error"
    );

    return;

  }


  if (!category) {

    setMessage(
      "packageMessage",
      "Please enter package category.",
      "error"
    );

    return;

  }


  if (!price) {

    setMessage(
      "packageMessage",
      "Please enter package price.",
      "error"
    );

    return;

  }


  if (!image) {

    setMessage(
      "packageMessage",
      "Please enter package image.",
      "error"
    );

    return;

  }


  if (!description) {

    setMessage(
      "packageMessage",
      "Please enter package description.",
      "error"
    );

    return;

  }


  const payload = {

    id,

    name,

    category,

    price:
      Number(price),

    oldPrice:
      oldPrice === ""
        ? null
        : Number(oldPrice),

    tag,

    image,

    description,

    priceLabel,

    destinationId

  };


  setMessage(
    "packageMessage",
    state.editingPackage
      ? "Updating package..."
      : "Adding package..."
  );


  try {

    await api(
      "/admin/packages",
      {
        method:
          "POST",

        body:
          JSON.stringify(
            payload
          )
      }
    );


    const wasEditing =
      state.editingPackage;


    resetPackageForm();


    setMessage(
      "packageMessage",
      wasEditing
        ? "Package updated successfully."
        : "Package added successfully.",
      "success"
    );


    await loadPackages();


  } catch (error) {

    setMessage(
      "packageMessage",
      error.message ||
      "Unable to save package.",
      "error"
    );

  }

}


/* =====================================================
   DELETE PACKAGE
   ===================================================== */

async function deletePackage(
  encodedId
) {

  const id =
    decodeURIComponent(
      encodedId
    );


  const pkg =
    state.packages.find(
      (item) =>
        String(item.id) ===
        String(id)
    );


  const name =
    pkg?.name ||
    "this package";


  if (!confirm(
    `Delete "${name}"?`
  )) {

    return;

  }


  try {

    await api(
      `/admin/packages/${encodeURIComponent(id)}`,
      {
        method:
          "DELETE"
      }
    );


    await loadPackages();


    alert(
      "Package deleted successfully."
    );


  } catch (error) {

    alert(
      error.message ||
      "Unable to delete package."
    );

  }

}


/* =====================================================
   GALLERY
   ===================================================== */

async function loadGallery() {

  try {

    const data =
      await api(
        "/gallery"
      );


    state.gallery =
      Array.isArray(data)
        ? data
        : (
            data.gallery ||
            []
          );


    renderGallery();


  } catch (error) {

    console.error(
      "Gallery:",
      error
    );


    const rows =
      $("galleryRows");


    if (rows) {

      rows.innerHTML = `
        <div>
          Unable to load gallery.
        </div>
      `;

    }

  }

}


function renderGallery() {

  const rows =
    $("galleryRows");


  if (!rows) return;


  if (!state.gallery.length) {

    rows.innerHTML = `
      <div class="empty-state">
        No gallery photos yet.
      </div>
    `;

    return;

  }


  rows.innerHTML =
    state.gallery.map(
      (item) => {

        const destinationName =
          getDestinationName(
            item.destination_id ||
            item.destinationId
          );


        return `

          <div
            style="
              display:grid;
              grid-template-columns:
                90px 1fr auto;
              gap:12px;
              align-items:center;
              padding:12px 0;
              border-bottom:
                1px solid #e4ece8;
            "
          >

            <img
              src="${cell(
                item.image
              )}"
              alt="${cell(
                item.caption ||
                "Gallery photo"
              )}"
              style="
                width:90px;
                height:65px;
                object-fit:cover;
                border-radius:8px;
              "
            >


            <div>

              <strong>
                ${cell(
                  item.caption
                )}
              </strong>


              <br>


              ${
                destinationName
                  ? `
                    <span
                      class="gallery-destination"
                    >
                      Album:
                      ${cell(
                        destinationName
                      )}
                    </span>
                  `
                  : `
                    <br>
                    <small>
                      Album:
                      Unassigned
                    </small>
                  `
              }


              <br>


              <small>
                ${formatDateTime(
                  item.created_at
                )}
              </small>

            </div>


            <button
              type="button"
              onclick="
                deleteGallery(
                  '${encodeURIComponent(
                    item.id
                  )}'
                )
              "
            >
              Delete
            </button>

          </div>

        `;

      }
    ).join("");

}


/* =====================================================
   ADD GALLERY PHOTO
   ===================================================== */

async function addGallery(
  event
) {

  if (event) {

    event.preventDefault();

  }


  const destinationId =
    $("galleryDestination")
      ?.value.trim() ||
    "";


  const image =
    $("galleryImage")
      ?.value.trim() ||
    "";


  const caption =
    $("galleryCaption")
      ?.value.trim() ||
    "";


  if (!destinationId) {

    setMessage(
      "galleryMessage",
      "Please select a destination album.",
      "error"
    );

    return;

  }


  if (!image) {

    setMessage(
      "galleryMessage",
      "Please enter an image URL.",
      "error"
    );

    return;

  }


  if (!caption) {

    setMessage(
      "galleryMessage",
      "Please enter a caption.",
      "error"
    );

    return;

  }


  setMessage(
    "galleryMessage",
    "Adding photo..."
  );


  try {

    await api(
      "/admin/gallery",
      {
        method:
          "POST",

        body:
          JSON.stringify({
            image,
            caption,
            destinationId
          })
      }
    );


    const form =
      $("galleryForm");


    if (form) {

      form.reset();

    }


    setMessage(
      "galleryMessage",
      "Photo added successfully.",
      "success"
    );


    await loadGallery();


  } catch (error) {

    setMessage(
      "galleryMessage",
      error.message ||
      "Unable to add photo.",
      "error"
    );

  }

}


/* =====================================================
   DELETE GALLERY PHOTO
   ===================================================== */

async function deleteGallery(
  encodedId
) {

  const id =
    decodeURIComponent(
      encodedId
    );


  if (!confirm(
    "Delete this gallery photo?"
  )) {

    return;

  }


  try {

    await api(
      `/admin/gallery/${encodeURIComponent(id)}`,
      {
        method:
          "DELETE"
      }
    );


    await loadGallery();


    alert(
      "Photo deleted successfully."
    );


  } catch (error) {

    alert(
      error.message ||
      "Unable to delete photo."
    );

  }

}


/* =====================================================
   REFRESH BUTTON
   ===================================================== */

async function refreshData() {

  const button =
    $("refresh");


  if (button) {

    button.disabled =
      true;

    button.textContent =
      "Refreshing...";

  }


  try {

    await loadAll();


  } catch (error) {

    console.error(
      "Refresh:",
      error
    );

  }


  if (button) {

    button.disabled =
      false;

    button.textContent =
      "Refresh Data";

  }

}


/* =====================================================
   FORM EVENTS
   ===================================================== */

function setupEvents() {

  const loginForm =
    $("loginForm");


  if (loginForm) {

    loginForm.addEventListener(
      "submit",
      function(event) {

        event.preventDefault();

        login();

      }
    );

  }


  const logoutButton =
    $("logout");


  if (logoutButton) {

    logoutButton.addEventListener(
      "click",
      logout
    );

  }


  const refreshButton =
    $("refresh");


  if (refreshButton) {

    refreshButton.addEventListener(
      "click",
      refreshData
    );

  }


  const destinationForm =
    $("destinationForm");


  if (destinationForm) {

    destinationForm.addEventListener(
      "submit",
      saveDestination
    );

  }


  const destinationCancel =
    $("destinationCancel");


  if (destinationCancel) {

    destinationCancel.addEventListener(
      "click",
      resetDestinationForm
    );

  }


  const packageForm =
    $("packageForm");


  if (packageForm) {

    packageForm.addEventListener(
      "submit",
      savePackage
    );

  }


  const packageCancel =
    $("packageCancel");


  if (packageCancel) {

    packageCancel.addEventListener(
      "click",
      resetPackageForm
    );

  }


  const galleryForm =
    $("galleryForm");


  if (galleryForm) {

    galleryForm.addEventListener(
      "submit",
      addGallery
    );

  }


  const galleryCancel =
    $("galleryCancel");


  if (galleryCancel) {

    galleryCancel.addEventListener(
      "click",
      function() {

        if (galleryForm) {

          galleryForm.reset();

        }


        setMessage(
          "galleryMessage",
          ""
        );

      }
    );

  }

}


/* =====================================================
   START
   ===================================================== */

/*
 * Security-first startup:
 * Always hide the dashboard first.
 * Then ask the Worker whether a valid
 * admin session exists.
 */

showLogin();

setupEvents();

checkSession();


/* =====================================================
   MAKE FUNCTIONS AVAILABLE TO HTML
   ===================================================== */

window.login =
  login;

window.logout =
  logout;

window.updateBookingStatus =
  updateBookingStatus;

window.markPayment =
  markPayment;

window.openReceipt =
  openReceipt;

window.emailReceipt =
  emailReceipt;

window.openWhatsApp =
  openWhatsApp;

window.editDestination =
  editDestination;

window.deleteDestination =
  deleteDestination;

window.resetDestinationForm =
  resetDestinationForm;

window.editPackage =
  editPackage;

window.deletePackage =
  deletePackage;

window.deleteGallery =
  deleteGallery;

window.resetPackageForm =
  resetPackageForm;

window.refreshData =
  refreshData;
