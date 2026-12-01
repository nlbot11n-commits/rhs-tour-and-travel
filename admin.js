/* =====================================================
   RHS TOUR AND TRAVELS
   ADMIN.JS
   ===================================================== */

const $ = (id) => document.getElementById(id);

const state = {
  bookings: [],
  packages: [],
  gallery: [],
  destinations: [],
  editingPackage: false,
  editingDestination: false
};


/* =====================================================
   BASIC UI HELPERS
   ===================================================== */

function showLogin() {

  const loginPanel = $("loginPanel");
  const dashboard = $("dashboard");

  if (loginPanel) {
    loginPanel.hidden = false;
  }

  if (dashboard) {
    dashboard.hidden = true;
  }
}


function showDashboard() {

  const loginPanel = $("loginPanel");
  const dashboard = $("dashboard");

  if (loginPanel) {
    loginPanel.hidden = true;
  }

  if (dashboard) {
    dashboard.hidden = false;
  }
}


function setMessage(id, message, type = "") {

  const element = $(id);

  if (!element) {
    return;
  }

  element.textContent = message;

  element.className =
    type
      ? `message ${type}`
      : "message";
}


function escapeHtml(value) {

  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}


function cell(value) {
  return escapeHtml(value ?? "");
}


function capitalize(value) {

  if (!value) {
    return "";
  }

  const text = String(value);

  return (
    text.charAt(0).toUpperCase() +
    text.slice(1)
  );
}


function formatPrice(value) {

  if (
    value === null ||
    value === undefined ||
    value === ""
  ) {
    return "৳0";
  }

  const number = Number(value);

  if (!Number.isFinite(number)) {
    return "৳0";
  }

  return `৳${number.toLocaleString("en-BD")}`;
}


function formatDate(value) {

  if (!value) {
    return "-";
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return cell(value);
  }

  return date.toLocaleDateString("en-BD", {
    year: "numeric",
    month: "short",
    day: "numeric"
  });
}


function formatDateTime(value) {

  if (!value) {
    return "-";
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return cell(value);
  }

  return date.toLocaleString("en-BD", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit"
  });
}


function encodeId(id) {

  return encodeURIComponent(
    String(id ?? "")
  );
}


function decodeId(id) {

  return decodeURIComponent(
    String(id ?? "")
  );
}


/* =====================================================
   API HELPER
   ===================================================== */

async function api(path, options = {}) {

  const config = {
    credentials: "include",
    ...options,
    headers: {
      ...(options.headers || {})
    }
  };

  if (
    config.body &&
    typeof config.body !== "string"
  ) {

    config.headers["Content-Type"] =
      "application/json";

    config.body =
      JSON.stringify(config.body);
  }

  const response =
    await fetch(`/api${path}`, config);

  let data = null;

  try {

    data = await response.json();

  } catch {

    data = null;
  }

  if (!response.ok) {

    const message =
      data?.error ||
      data?.message ||
      `Request failed (${response.status})`;

    throw new Error(message);
  }

  return data;
}


/* =====================================================
   LOGIN
   ===================================================== */

async function login(event) {

  event.preventDefault();

  const form = $("loginForm");

  if (!form) {
    return;
  }

  const emailInput =
    form.querySelector(
      'input[name="email"]'
    );

  const passwordInput =
    form.querySelector(
      'input[name="password"]'
    );

  const email =
    emailInput?.value.trim() || "";

  const password =
    passwordInput?.value || "";

  if (!email || !password) {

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
        method: "POST",
        body: {
          email,
          password
        }
      }
    );

    showDashboard();

    setMessage(
      "loginMessage",
      ""
    );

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
        method: "POST"
      }
    );

  } catch {
    // Session may already be expired.
  }

  showLogin();

  const form =
    $("loginForm");

  if (form) {
    form.reset();
  }

  setMessage(
    "loginMessage",
    "You have been logged out."
  );
}


/* =====================================================
   SESSION CHECK
   ===================================================== */

async function checkSession() {

  try {

    await api("/admin/me");

    showDashboard();

    await loadAll();

  } catch {

    showLogin();
  }
}


/* =====================================================
   LOAD ALL ADMIN DATA
   ===================================================== */

async function loadAll() {

  await Promise.all([
    loadBookings(),
    loadDestinations(),
    loadPackages(),
    loadGallery()
  ]);

  updateBookingStats();
}


/* =====================================================
   BOOKINGS
   ===================================================== */

async function loadBookings() {

  const data =
    await api("/admin/bookings");

  if (Array.isArray(data)) {

    state.bookings = data;

  } else if (
    Array.isArray(data?.bookings)
  ) {

    state.bookings =
      data.bookings;

  } else {

    state.bookings = [];
  }

  renderBookings();

  updateBookingStats();
}


/* =====================================================
   BOOKING FIELD HELPERS
   ===================================================== */

function getBookingId(booking) {

  return (
    booking?.id ??
    booking?.booking_id ??
    booking?.bookingId ??
    ""
  );
}


function getBookingReference(booking) {

  return (
    booking?.reference ??
    booking?.booking_reference ??
    booking?.bookingReference ??
    booking?.ref ??
    booking?.id ??
    booking?.booking_id ??
    "-"
  );
}


function getBookingCustomer(booking) {

  return (
    booking?.customer_name ??
    booking?.customerName ??
    booking?.name ??
    booking?.customer ??
    "-"
  );
}


function getBookingPackage(booking) {

  return (
    booking?.package_name ??
    booking?.packageName ??
    booking?.package ??
    "-"
  );
}


function getBookingTravelDate(booking) {

  return (
    booking?.travel_date ??
    booking?.travelDate ??
    booking?.date ??
    ""
  );
}


function getBookingPeople(booking) {

  return (
    booking?.people ??
    booking?.persons ??
    booking?.number_of_people ??
    booking?.guests ??
    booking?.passengers ??
    0
  );
}


function getBookingPaymentMethod(booking) {

  return (
    booking?.payment_method ??
    booking?.paymentMethod ??
    "-"
  );
}


function getBookingTransactionId(booking) {

  return (
    booking?.transaction_id ??
    booking?.transactionId ??
    booking?.trx_id ??
    booking?.trxId ??
    "-"
  );
}


function getBookingPaymentStatus(booking) {

  return (
    booking?.payment_status ??
    booking?.paymentStatus ??
    "unpaid"
  );
}


function getBookingStatus(booking) {

  return (
    booking?.status ??
    booking?.booking_status ??
    booking?.bookingStatus ??
    "pending"
  );
}


/* =====================================================
   BOOKING AMOUNTS
   ===================================================== */

function getBookingTotal(booking) {

  return (
    booking?.full_amount ??
    booking?.fullAmount ??
    booking?.total_amount ??
    booking?.totalAmount ??
    booking?.package_amount ??
    booking?.packageAmount ??
    booking?.package_price ??
    booking?.packagePrice ??
    booking?.amount ??
    0
  );
}


function getBookingReceived(booking) {

  return (
    booking?.advance_amount ??
    booking?.advanceAmount ??
    booking?.amount_received ??
    booking?.amountReceived ??
    booking?.paid_amount ??
    booking?.paidAmount ??
    booking?.received_amount ??
    booking?.receivedAmount ??
    0
  );
}


function getBookingDue(booking) {

  const explicitDue =
    booking?.due_amount ??
    booking?.dueAmount ??
    booking?.remaining_amount ??
    booking?.remainingAmount;

  if (
    explicitDue !== null &&
    explicitDue !== undefined &&
    explicitDue !== ""
  ) {

    return explicitDue;
  }


  const total =
    Number(
      getBookingTotal(booking)
    );


  const received =
    Number(
      getBookingReceived(booking)
    );


  if (
    Number.isFinite(total) &&
    Number.isFinite(received)
  ) {

    return Math.max(
      0,
      total - received
    );
  }


  return 0;
}


function getBookingPhone(booking) {

  return (
    booking?.phone ??
    booking?.mobile ??
    booking?.customer_phone ??
    booking?.customerPhone ??
    ""
  );
}


/* =====================================================
   RENDER BOOKINGS
   ===================================================== */

function renderBookings() {

  const container =
    $("bookingRows");

  if (!container) {
    return;
  }


  if (!state.bookings.length) {

    container.innerHTML = `
      <tr>
        <td colspan="13">
          No customer enquiries found.
        </td>
      </tr>
    `;

    return;
  }


  container.innerHTML =
    state.bookings.map(
      (booking) => {

        const id =
          getBookingId(booking);

        const encodedId =
          encodeId(id);

        const reference =
          getBookingReference(booking);

        const customer =
          getBookingCustomer(booking);

        const packageName =
          getBookingPackage(booking);

        const travelDate =
          getBookingTravelDate(booking);

        const people =
          getBookingPeople(booking);

        const paymentMethod =
          getBookingPaymentMethod(booking);

        const transactionId =
          getBookingTransactionId(booking);

        const paymentStatus =
          String(
            getBookingPaymentStatus(booking)
          ).toLowerCase();

        const bookingStatus =
          String(
            getBookingStatus(booking)
          ).toLowerCase();

        const total =
          getBookingTotal(booking);

        const received =
          getBookingReceived(booking);

        const due =
          getBookingDue(booking);


        return `
          <tr>

            <!-- REFERENCE -->

            <td>
              <span class="booking-reference">
                ${cell(reference)}
              </span>
            </td>


            <!-- CUSTOMER -->

            <td>
              ${cell(customer)}
            </td>


            <!-- PACKAGE -->

            <td>
              ${cell(packageName)}
            </td>


            <!-- TRAVEL DATE -->

            <td>
              ${
                travelDate
                  ? formatDate(travelDate)
                  : "-"
              }
            </td>


            <!-- PEOPLE -->

            <td>
              ${cell(people)}
            </td>


            <!-- PAYMENT METHOD -->

            <td>
              ${cell(paymentMethod)}
            </td>


            <!-- TRANSACTION ID -->

            <td>
              ${cell(transactionId)}
            </td>


            <!-- TOTAL -->

            <td>
              <span class="booking-amount">
                ${formatPrice(total)}
              </span>
            </td>


            <!-- RECEIVED -->

            <td>
              <span class="booking-amount">
                ${formatPrice(received)}
              </span>
            </td>


            <!-- DUE -->

            <td>
              <span class="booking-due">
                ${formatPrice(due)}
              </span>
            </td>


            <!-- PAYMENT STATUS -->

            <td>

              <select
                class="booking-payment-select"
                onchange="markPayment('${encodedId}', this.value)"
              >

                <option
                  value="unpaid"
                  ${
                    paymentStatus === "unpaid"
                      ? "selected"
                      : ""
                  }
                >
                  Unpaid
                </option>

                <option
                  value="paid"
                  ${
                    paymentStatus === "paid"
                      ? "selected"
                      : ""
                  }
                >
                  Paid
                </option>

              </select>

            </td>


            <!-- BOOKING STATUS -->

            <td>

              <select
                class="booking-status-select"
                onchange="updateBookingStatus('${encodedId}', this.value)"
              >

                <option
                  value="pending"
                  ${
                    bookingStatus === "pending"
                      ? "selected"
                      : ""
                  }
                >
                  Pending
                </option>

                <option
                  value="confirmed"
                  ${
                    bookingStatus === "confirmed"
                      ? "selected"
                      : ""
                  }
                >
                  Confirmed
                </option>

                <option
                  value="cancelled"
                  ${
                    bookingStatus === "cancelled"
                      ? "selected"
                      : ""
                  }
                >
                  Cancelled
                </option>

              </select>

            </td>


            <!-- ACTIONS -->

            <td>

              <div class="booking-actions">

                <button
                  type="button"
                  class="receipt"
                  onclick="viewReceipt('${encodedId}')"
                >
                  Receipt
                </button>


                <button
                  type="button"
                  class="email"
                  onclick="sendReceiptEmail('${encodedId}')"
                >
                  Email
                </button>


                <button
                  type="button"
                  class="whatsapp"
                  onclick="sendWhatsApp('${encodedId}')"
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
   BOOKING STATISTICS
   ===================================================== */

function updateBookingStats() {

  const total =
    state.bookings.length;

  let pending = 0;
  let confirmed = 0;
  let cancelled = 0;


  state.bookings.forEach(
    (booking) => {

      const status =
        String(
          getBookingStatus(booking)
        ).toLowerCase();


      if (status === "pending") {
        pending++;
      }

      if (status === "confirmed") {
        confirmed++;
      }

      if (
        status === "cancelled" ||
        status === "canceled"
      ) {
        cancelled++;
      }

    }
  );


  const totalEl =
    $("total");

  const pendingEl =
    $("pending");

  const confirmedEl =
    $("confirmed");

  const cancelledEl =
    $("cancelled");


  if (totalEl) {
    totalEl.textContent =
      total;
  }

  if (pendingEl) {
    pendingEl.textContent =
      pending;
  }

  if (confirmedEl) {
    confirmedEl.textContent =
      confirmed;
  }

  if (cancelledEl) {
    cancelledEl.textContent =
      cancelled;
  }
}


/* =====================================================
   FIND BOOKING SAFELY
   ===================================================== */

function findBooking(id) {

  const target =
    String(id ?? "");

  return state.bookings.find(
    (booking) => {

      const bookingId =
        getBookingId(booking);

      const reference =
        getBookingReference(booking);

      return (
        String(bookingId) === target ||
        String(reference) === target
      );
    }
  );
}


/* =====================================================
   BOOKING STATUS UPDATE
   ===================================================== */

async function updateBookingStatus(
  encodedId,
  status
) {

  const id =
    decodeId(encodedId);

  if (!id) {

    alert(
      "Booking ID is missing."
    );

    return;
  }


  if (
    !confirm(
      `Change booking status to "${status}"?`
    )
  ) {

    await loadBookings();

    return;
  }


  try {

    await api(
      `/admin/bookings/${encodeURIComponent(id)}`,
      {
        method: "PATCH",
        body: {
          status
        }
      }
    );


    await loadBookings();

    alert(
      "Booking status updated successfully."
    );

  } catch (error) {

    await loadBookings();

    alert(
      error.message ||
      "Failed to update booking status."
    );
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
    decodeId(encodedId);

  if (!id) {

    alert(
      "Booking ID is missing."
    );

    return;
  }


  if (
    !confirm(
      `Set payment status to "${status}"?`
    )
  ) {

    await loadBookings();

    return;
  }


  try {

    await api(
      `/admin/bookings/${encodeURIComponent(id)}/payment`,
      {
        method: "PATCH",
        body: {
          payment_status: status
        }
      }
    );


    await loadBookings();

    alert(
      "Payment status updated successfully."
    );

  } catch (error) {

    await loadBookings();

    alert(
      error.message ||
      "Failed to update payment status."
    );
  }
}


/* =====================================================
   RECEIPT
   ===================================================== */

async function viewReceipt(
  encodedId
) {

  const id =
    decodeId(encodedId);

  if (!id) {

    alert(
      "Booking ID is missing."
    );

    return;
  }


  try {

    const data =
      await api(
        `/admin/bookings/${encodeURIComponent(id)}/receipt`
      );


    if (data?.url) {

      window.open(
        data.url,
        "_blank",
        "noopener,noreferrer"
      );

      return;
    }


    if (data?.receipt_url) {

      window.open(
        data.receipt_url,
        "_blank",
        "noopener,noreferrer"
      );

      return;
    }


    if (data?.token) {

      const url =
        `/receipt.html?token=${encodeURIComponent(
          data.token
        )}`;

      window.open(
        url,
        "_blank",
        "noopener,noreferrer"
      );

      return;
    }


    alert(
      data?.message ||
      "Receipt generated successfully."
    );

  } catch (error) {

    alert(
      error.message ||
      "Unable to generate receipt."
    );
  }
}


/* =====================================================
   EMAIL RECEIPT
   ===================================================== */

async function sendReceiptEmail(
  encodedId
) {

  const id =
    decodeId(encodedId);

  if (!id) {

    alert(
      "Booking ID is missing."
    );

    return;
  }


  if (
    !confirm(
      "Send the receipt to the customer's email?"
    )
  ) {
    return;
  }


  try {

    const data =
      await api(
        `/admin/bookings/${encodeURIComponent(id)}/email-receipt`,
        {
          method: "POST"
        }
      );


    alert(
      data?.message ||
      "Receipt email sent successfully."
    );

  } catch (error) {

    alert(
      error.message ||
      "Failed to send receipt email."
    );
  }
}


/* =====================================================
   WHATSAPP
   ===================================================== */

function sendWhatsApp(
  encodedId
) {

  const id =
    decodeId(encodedId);


  const booking =
    findBooking(id);


  if (!booking) {

    alert(
      "Booking not found in the currently loaded bookings."
    );

    return;
  }


  const phone =
    getBookingPhone(booking);


  if (!phone) {

    alert(
      "Customer phone number was not found."
    );

    return;
  }


  const reference =
    getBookingReference(booking);

  const customer =
    getBookingCustomer(booking);

  const packageName =
    getBookingPackage(booking);

  const travelDate =
    getBookingTravelDate(booking);

  const total =
    getBookingTotal(booking);

  const received =
    getBookingReceived(booking);

  const due =
    getBookingDue(booking);


  const message =
    `Hello ${customer},\n\n` +
    `This is RHS Tour and Travels.\n\n` +
    `Booking Reference: ${reference}\n` +
    `Package: ${packageName}\n` +
    (
      travelDate
        ? `Travel Date: ${formatDate(travelDate)}\n`
        : ""
    ) +
    `Total Amount: ${formatPrice(total)}\n` +
    `Received: ${formatPrice(received)}\n` +
    `Due: ${formatPrice(due)}\n\n` +
    `Thank you for choosing RHS Tour and Travels.`;


  let cleanPhone =
    String(phone)
      .replace(/[^\d]/g, "");


  if (
    cleanPhone.startsWith("01") &&
    cleanPhone.length === 11
  ) {

    cleanPhone =
      "88" + cleanPhone;
  }


  window.open(
    `https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`,
    "_blank",
    "noopener,noreferrer"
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


    if (Array.isArray(data)) {

      state.destinations =
        data;

    } else if (
      Array.isArray(
        data?.destinations
      )
    ) {

      state.destinations =
        data.destinations;

    } else {

      state.destinations =
        [];
    }


    renderDestinations();

    populateDestinationSelectors();

  } catch (error) {

    console.error(
      "Destination loading failed:",
      error
    );

    state.destinations = [];

    renderDestinations();

    populateDestinationSelectors();
  }
}


/* =====================================================
   DESTINATION NAME
   ===================================================== */

function getDestinationName(
  destinationId
) {

  if (
    destinationId === null ||
    destinationId === undefined ||
    destinationId === ""
  ) {

    return "Unassigned";
  }


  const destination =
    state.destinations.find(
      (item) =>
        String(item.id) ===
        String(destinationId)
    );


  return (
    destination?.name ||
    "Unassigned"
  );
}


/* =====================================================
   DESTINATION RENDER
   ===================================================== */

function renderDestinations() {

  const container =
    $("destinationRows");

  if (!container) {
    return;
  }


  if (!state.destinations.length) {

    container.innerHTML = `
      <div class="empty-state">
        No destinations found.
      </div>
    `;

    return;
  }


  container.innerHTML =
    state.destinations.map(
      (destination) => {

        const id =
          destination.id ?? "";

        const name =
          destination.name ?? "";

        const description =
          destination.description ?? "";

        const image =
          destination.image ?? "";

        const active =
          Number(destination.active) === 1 ||
          destination.active === true;


        return `
          <article class="destination-card">

            ${
              image
                ? `
                  <img
                    src="${escapeHtml(image)}"
                    alt="${escapeHtml(name)}"
                    loading="lazy"
                  >
                `
                : `
                  <div
                    style="
                      width:90px;
                      height:65px;
                      border-radius:9px;
                      background:#eef4f1;
                    "
                  ></div>
                `
            }


            <div>

              <h3>
                ${cell(name)}
              </h3>


              <span class="destination-code">
                ${cell(id)}
              </span>


              ${
                description
                  ? `
                    <p>
                      ${cell(description)}
                    </p>
                  `
                  : ""
              }


              <small>
                ${active ? "Active" : "Inactive"}
              </small>

            </div>


            <div class="destination-actions">

              <button
                type="button"
                onclick="editDestination('${encodeId(id)}')"
              >
                Edit
              </button>


              <button
                type="button"
                onclick="deleteDestination('${encodeId(id)}')"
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
   DESTINATION SELECTORS
   ===================================================== */

function populateDestinationSelectors() {

  populatePackageDestinationSelectors();

  populateGalleryDestinationSelectors();
}


/* =====================================================
   PACKAGE DESTINATION SELECTOR
   ===================================================== */

function populatePackageDestinationSelectors() {

  const select =
    $("packageDestination");

  if (!select) {
    return;
  }


  const current =
    select.value || "";


  select.innerHTML = `
    <option value="">
      Select destination
    </option>

    ${
      state.destinations.map(
        (destination) => `
          <option
            value="${escapeHtml(destination.id)}"
          >
            ${escapeHtml(destination.name)}
          </option>
        `
      ).join("")
    }
  `;


  if (
    current &&
    state.destinations.some(
      (destination) =>
        String(destination.id) ===
        String(current)
    )
  ) {

    select.value =
      current;
  }
}


/* =====================================================
   GALLERY DESTINATION SELECTOR
   ===================================================== */

function populateGalleryDestinationSelectors() {

  const select =
    $("galleryDestination");

  if (!select) {
    return;
  }


  const current =
    select.value || "";


  select.innerHTML = `
    <option value="">
      Select destination
    </option>

    ${
      state.destinations.map(
        (destination) => `
          <option
            value="${escapeHtml(destination.id)}"
          >
            ${escapeHtml(destination.name)}
          </option>
        `
      ).join("")
    }
  `;


  if (
    current &&
    state.destinations.some(
      (destination) =>
        String(destination.id) ===
        String(current)
    )
  ) {

    select.value =
      current;
  }
}


/* =====================================================
   DESTINATION FORM RESET
   ===================================================== */

function resetDestinationForm() {

  state.editingDestination =
    false;


  const form =
    $("destinationForm");

  if (form) {
    form.reset();
  }


  const editId =
    $("destinationEditId");

  if (editId) {
    editId.value = "";
  }


  const idInput =
    $("destinationId");

  if (idInput) {
    idInput.disabled = false;
  }


  const save =
    $("destinationSave");

  if (save) {
    save.textContent =
      "Add Destination";
  }


  setMessage(
    "destinationMessage",
    ""
  );
}


/* =====================================================
   EDIT DESTINATION
   ===================================================== */

function editDestination(
  encodedId
) {

  const id =
    decodeId(encodedId);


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


  if ($("destinationEditId")) {

    $("destinationEditId").value =
      destination.id ?? "";
  }


  if ($("destinationId")) {

    $("destinationId").value =
      destination.id ?? "";

    $("destinationId").disabled =
      true;
  }


  if ($("destinationName")) {

    $("destinationName").value =
      destination.name ?? "";
  }


  if ($("destinationImage")) {

    $("destinationImage").value =
      destination.image ?? "";
  }


  if ($("destinationDescription")) {

    $("destinationDescription").value =
      destination.description ?? "";
  }


  if ($("destinationSave")) {

    $("destinationSave").textContent =
      "Update Destination";
  }


  const section =
    $("destination-management");

  if (section) {

    section.scrollIntoView({
      behavior: "smooth",
      block: "start"
    });
  }
}


/* =====================================================
   SAVE DESTINATION
   ===================================================== */

async function saveDestination(
  event
) {

  event.preventDefault();


  const editId =
    $("destinationEditId")
      ?.value
      .trim() || "";


  const destinationId =
    $("destinationId")
      ?.value
      .trim() || "";


  const name =
    $("destinationName")
      ?.value
      .trim() || "";


  const image =
    $("destinationImage")
      ?.value
      .trim() || "";


  const description =
    $("destinationDescription")
      ?.value
      .trim() || "";


  const id =
    editId ||
    destinationId;


  if (!id) {

    setMessage(
      "destinationMessage",
      "Destination ID is required.",
      "error"
    );

    return;
  }


  if (!name) {

    setMessage(
      "destinationMessage",
      "Destination name is required.",
      "error"
    );

    return;
  }


  setMessage(
    "destinationMessage",
    "Saving destination..."
  );


  try {

    await api(
      "/admin/destinations",
      {
        method: "POST",

        body: {
          id,
          name,
          description,
          image,
          active: 1
        }
      }
    );


    resetDestinationForm();


    await loadDestinations();


    setMessage(
      "destinationMessage",
      "Destination saved successfully.",
      "success"
    );

  } catch (error) {

    setMessage(
      "destinationMessage",
      error.message ||
      "Failed to save destination.",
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
    decodeId(encodedId);


  const destination =
    state.destinations.find(
      (item) =>
        String(item.id) ===
        String(id)
    );


  const name =
    destination?.name ||
    id;


  if (
    !confirm(
      `Delete "${name}"?\n\n` +
      `Packages and gallery photos linked to this destination may become unassigned.`
    )
  ) {
    return;
  }


  try {

    await api(
      `/admin/destinations/${encodeURIComponent(id)}`,
      {
        method: "DELETE"
      }
    );


    await loadDestinations();

    await loadPackages();

    await loadGallery();


    alert(
      "Destination deleted successfully."
    );

  } catch (error) {

    alert(
      error.message ||
      "Failed to delete destination."
    );
  }
}


/* =====================================================
   PACKAGES
   ===================================================== */

async function loadPackages() {

  const data =
    await api("/packages");


  if (Array.isArray(data)) {

    state.packages =
      data;

  } else if (
    Array.isArray(data?.packages)
  ) {

    state.packages =
      data.packages;

  } else {

    state.packages =
      [];
  }


  renderPackages();

  populatePackageDestinationSelectors();
}


/* =====================================================
   RENDER PACKAGES
   ===================================================== */

function renderPackages() {

  const container =
    $("packageRows");

  if (!container) {
    return;
  }


  if (!state.packages.length) {

    container.innerHTML = `
      <tr>
        <td colspan="5">
          No packages found.
        </td>
      </tr>
    `;

    return;
  }


  container.innerHTML =
    state.packages.map(
      (pkg) => {

        const id =
          pkg.id ?? "";

        const destinationId =
          pkg.destination_id ??
          pkg.destinationId ??
          "";


        const destinationName =
          getDestinationName(
            destinationId
          );


        return `
          <tr>

            <td>

              <strong>
                ${cell(id)}
              </strong>

              <br>

              ${cell(pkg.name)}

            </td>


            <td>

              <span class="package-destination">
                ${cell(destinationName)}
              </span>

            </td>


            <td>
              ${formatPrice(pkg.price)}
            </td>


            <td>
              ${cell(pkg.category)}
            </td>


            <td>

              <div class="admin-actions">

                <button
                  type="button"
                  onclick="editPackage('${encodeId(id)}')"
                >
                  Edit
                </button>


                <button
                  type="button"
                  onclick="deletePackage('${encodeId(id)}')"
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
    decodeId(encodedId);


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


  if ($("packageEditId")) {

    $("packageEditId").value =
      pkg.id ?? "";
  }


  if ($("packageId")) {

    $("packageId").value =
      pkg.id ?? "";

    $("packageId").disabled =
      true;
  }


  if ($("packageName")) {

    $("packageName").value =
      pkg.name ?? "";
  }


  if ($("packageCategory")) {

    $("packageCategory").value =
      pkg.category ?? "";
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
      pkg.tag ?? "";
  }


  if ($("packagePriceLabel")) {

    $("packagePriceLabel").value =
      pkg.price_label ??
      pkg.priceLabel ??
      "From";
  }


  if ($("packageImage")) {

    $("packageImage").value =
      pkg.image ?? "";
  }


  if ($("packageDescription")) {

    $("packageDescription").value =
      pkg.description ?? "";
  }


  if ($("packageDestination")) {

    $("packageDestination").value =
      pkg.destination_id ??
      pkg.destinationId ??
      "";
  }


  if ($("packageSave")) {

    $("packageSave").textContent =
      "Update Package";
  }


  const section =
    $("package-editing");

  if (section) {

    section.scrollIntoView({
      behavior: "smooth",
      block: "start"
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


  if ($("packageEditId")) {

    $("packageEditId").value =
      "";
  }


  if ($("packageId")) {

    $("packageId").disabled =
      false;
  }


  if ($("packageSave")) {

    $("packageSave").textContent =
      "Add Package";
  }


  if ($("packagePriceLabel")) {

    $("packagePriceLabel").value =
      "From";
  }


  setMessage(
    "packageMessage",
    ""
  );
}


/* =====================================================
   SAVE PACKAGE
   ===================================================== */

async function savePackage(
  event
) {

  event.preventDefault();


  const editId =
    $("packageEditId")
      ?.value
      .trim() || "";


  const packageId =
    $("packageId")
      ?.value
      .trim() || "";


  const id =
    editId ||
    packageId;


  const name =
    $("packageName")
      ?.value
      .trim() || "";


  const category =
    $("packageCategory")
      ?.value
      .trim() || "";


  const priceValue =
    $("packagePrice")
      ?.value || "";


  const oldPriceValue =
    $("packageOldPrice")
      ?.value || "";


  const tag =
    $("packageTag")
      ?.value
      .trim() || "";


  const priceLabel =
    $("packagePriceLabel")
      ?.value
      .trim() ||
    "From";


  const image =
    $("packageImage")
      ?.value
      .trim() || "";


  const description =
    $("packageDescription")
      ?.value
      .trim() || "";


  const destinationId =
    $("packageDestination")
      ?.value || "";


  if (!id) {

    setMessage(
      "packageMessage",
      "Package ID / Code is required.",
      "error"
    );

    return;
  }


  if (!name) {

    setMessage(
      "packageMessage",
      "Package name is required.",
      "error"
    );

    return;
  }


  if (!destinationId) {

    setMessage(
      "packageMessage",
      "Please select a destination.",
      "error"
    );

    return;
  }


  if (!image) {

    setMessage(
      "packageMessage",
      "Package image URL is required.",
      "error"
    );

    return;
  }


  if (!description) {

    setMessage(
      "packageMessage",
      "Package description is required.",
      "error"
    );

    return;
  }


  const price =
    priceValue === ""
      ? null
      : Number(priceValue);


  const oldPrice =
    oldPriceValue === ""
      ? null
      : Number(oldPriceValue);


  if (
    price !== null &&
    !Number.isFinite(price)
  ) {

    setMessage(
      "packageMessage",
      "Please enter a valid price.",
      "error"
    );

    return;
  }


  if (
    oldPrice !== null &&
    !Number.isFinite(oldPrice)
  ) {

    setMessage(
      "packageMessage",
      "Please enter a valid old price.",
      "error"
    );

    return;
  }


  setMessage(
    "packageMessage",
    "Saving package..."
  );


  try {

    await api(
      "/admin/packages",
      {
        method: "POST",

        body: {
          id,
          name,
          category,
          price,
          oldPrice,
          tag,
          image,
          description,
          priceLabel,
          destination_id:
            destinationId
        }
      }
    );


    resetPackageForm();


    await loadPackages();


    setMessage(
      "packageMessage",
      "Package saved successfully.",
      "success"
    );

  } catch (error) {

    setMessage(
      "packageMessage",
      error.message ||
      "Failed to save package.",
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
    decodeId(encodedId);


  const pkg =
    state.packages.find(
      (item) =>
        String(item.id) ===
        String(id)
    );


  const name =
    pkg?.name ||
    id;


  if (
    !confirm(
      `Delete package "${name}"?`
    )
  ) {
    return;
  }


  try {

    await api(
      `/admin/packages/${encodeURIComponent(id)}`,
      {
        method: "DELETE"
      }
    );


    await loadPackages();


    alert(
      "Package deleted successfully."
    );

  } catch (error) {

    alert(
      error.message ||
      "Failed to delete package."
    );
  }
}


/* =====================================================
   GALLERY
   ===================================================== */

async function loadGallery() {

  const data =
    await api("/gallery");


  if (Array.isArray(data)) {

    state.gallery =
      data;

  } else if (
    Array.isArray(data?.gallery)
  ) {

    state.gallery =
      data.gallery;

  } else {

    state.gallery =
      [];
  }


  renderGallery();

  populateGalleryDestinationSelectors();
}


/* =====================================================
   RENDER GALLERY
   ===================================================== */

function renderGallery() {

  const container =
    $("galleryRows");

  if (!container) {
    return;
  }


  if (!state.gallery.length) {

    container.innerHTML = `
      <div class="empty-state">
        No gallery photos found.
      </div>
    `;

    return;
  }


  container.innerHTML =
    state.gallery.map(
      (photo) => {

        const id =
          photo.id ?? "";


        const image =
          photo.image ??
          photo.image_url ??
          "";


        const caption =
          photo.caption ??
          photo.title ??
          "";


        const destinationId =
          photo.destination_id ??
          photo.destinationId ??
          "";


        const destinationName =
          getDestinationName(
            destinationId
          );


        return `
          <div class="gallery-admin-item">

            <img
              src="${escapeHtml(image)}"
              alt="${escapeHtml(caption)}"
              class="admin-gallery-image"
              loading="lazy"
            >


            <div class="gallery-admin-info">

              <strong>
                ${cell(
                  caption ||
                  "Untitled"
                )}
              </strong>


              <span class="gallery-destination">
                ${cell(
                  destinationName
                )}
              </span>

            </div>


            <div class="admin-actions">

              <button
                type="button"
                onclick="deleteGallery('${encodeId(id)}')"
              >
                Delete
              </button>

            </div>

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

  event.preventDefault();


  const destinationId =
    $("galleryDestination")
      ?.value || "";


  const image =
    $("galleryImage")
      ?.value
      .trim() || "";


  const caption =
    $("galleryCaption")
      ?.value
      .trim() || "";


  if (!destinationId) {

    setMessage(
      "galleryMessage",
      "Please select a destination / album.",
      "error"
    );

    return;
  }


  if (!image) {

    setMessage(
      "galleryMessage",
      "Image URL is required.",
      "error"
    );

    return;
  }


  if (!caption) {

    setMessage(
      "galleryMessage",
      "Caption is required.",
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
        method: "POST",

        body: {
          image,
          caption,
          destination_id:
            destinationId
        }
      }
    );


    const form =
      $("galleryForm");

    if (form) {
      form.reset();
    }


    await loadGallery();


    setMessage(
      "galleryMessage",
      "Photo added successfully.",
      "success"
    );

  } catch (error) {

    setMessage(
      "galleryMessage",
      error.message ||
      "Failed to add photo.",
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
    decodeId(encodedId);


  if (
    !confirm(
      "Delete this gallery photo?"
    )
  ) {
    return;
  }


  try {

    await api(
      `/admin/gallery/${encodeURIComponent(id)}`,
      {
        method: "DELETE"
      }
    );


    await loadGallery();


    alert(
      "Photo deleted successfully."
    );

  } catch (error) {

    alert(
      error.message ||
      "Failed to delete gallery photo."
    );
  }
}


/* =====================================================
   REFRESH
   ===================================================== */

async function refreshAll() {

  const button =
    $("refresh");


  if (button) {
    button.disabled = true;
  }


  try {

    await loadAll();

  } catch (error) {

    console.error(
      "Refresh failed:",
      error
    );

  } finally {

    if (button) {
      button.disabled = false;
    }
  }
}


/* =====================================================
   EVENT SETUP
   ===================================================== */

function setupEvents() {

  const loginForm =
    $("loginForm");

  if (loginForm) {

    loginForm.addEventListener(
      "submit",
      login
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
      refreshAll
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
      function(){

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
   GLOBAL FUNCTIONS
   ===================================================== */

window.updateBookingStatus =
  updateBookingStatus;

window.markPayment =
  markPayment;

window.viewReceipt =
  viewReceipt;

window.sendReceiptEmail =
  sendReceiptEmail;

window.sendWhatsApp =
  sendWhatsApp;

window.editDestination =
  editDestination;

window.deleteDestination =
  deleteDestination;

window.editPackage =
  editPackage;

window.deletePackage =
  deletePackage;

window.deleteGallery =
  deleteGallery;


/* =====================================================
   START ADMIN APP
   ===================================================== */

showLogin();

setupEvents();

checkSession();
