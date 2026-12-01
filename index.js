const encoder = new TextEncoder();

const SESSION_SECONDS = 8 * 60 * 60;

const RECEIPT_SECONDS =
  365 * 24 * 60 * 60;


// =====================================================
// PAYMENT SETTINGS
// =====================================================

const ADVANCE_PERCENT = 40;

const CASHOUT_FEE_PERCENT = 2;


// =====================================================
// JSON RESPONSE
// =====================================================

function json(
  data,
  status = 200,
  headers = {}
) {

  return new Response(
    JSON.stringify(data),
    {
      status,

      headers: {
        "content-type":
          "application/json; charset=utf-8",

        ...headers
      }
    }
  );

}


// =====================================================
// HMAC
// =====================================================

async function hmac(
  secret,
  value
) {

  const key =
    await crypto.subtle.importKey(
      "raw",
      encoder.encode(secret),
      {
        name: "HMAC",
        hash: "SHA-256"
      },
      false,
      ["sign"]
    );

  const signature =
    await crypto.subtle.sign(
      "HMAC",
      key,
      encoder.encode(value)
    );

  return Array.from(
    new Uint8Array(signature)
  )
    .map(
      byte =>
        byte
          .toString(16)
          .padStart(2, "0")
    )
    .join("");

}


// =====================================================
// SAFE EQUAL
// =====================================================

function safeEqual(
  a,
  b
) {

  if (
    typeof a !== "string" ||
    typeof b !== "string"
  ) {

    return false;

  }

  if (
    a.length !==
    b.length
  ) {

    return false;

  }

  let result = 0;

  for (
    let i = 0;
    i < a.length;
    i++
  ) {

    result |=
      a.charCodeAt(i) ^
      b.charCodeAt(i);

  }

  return result === 0;

}


// =====================================================
// SESSION TOKEN
// =====================================================

async function makeSessionToken(
  email,
  env
) {

  const timestamp =
    Math.floor(
      Date.now() / 1000
    );

  const payload =
    `${email}.${timestamp}`;

  const signature =
    await hmac(
      env.SESSION_SECRET,
      payload
    );

  const token =
    `${payload}.${signature}`;

  return btoa(token);

}


// =====================================================
// VERIFY SESSION TOKEN
// =====================================================

async function verifyToken(
  token,
  env
) {

  try {

    if (!token) {
      return false;
    }

    const decoded =
      atob(token);

    const parts =
      decoded.split(".");

    if (
      parts.length < 3
    ) {

      return false;

    }

    const signature =
      parts[
        parts.length - 1
      ];

    const timestamp =
      Number(
        parts[
          parts.length - 2
        ]
      );

    const email =
      parts
        .slice(
          0,
          parts.length - 2
        )
        .join(".");

    if (
      !email ||
      !Number.isFinite(timestamp) ||
      !signature
    ) {

      return false;

    }

    const now =
      Math.floor(
        Date.now() / 1000
      );

    if (
      timestamp >
      now + 60
    ) {

      return false;

    }

    if (
      now - timestamp >
      SESSION_SECONDS
    ) {

      return false;

    }

    const payload =
      `${email}.${timestamp}`;

    const expected =
      await hmac(
        env.SESSION_SECRET,
        payload
      );

    return safeEqual(
      signature,
      expected
    );

  } catch {

    return false;

  }

}


// =====================================================
// GET ADMIN TOKEN
// =====================================================

function getAdminToken(
  request
) {

  const authorization =
    request.headers.get(
      "Authorization"
    );

  if (
    authorization &&
    authorization.startsWith(
      "Bearer "
    )
  ) {

    return authorization
      .slice(7)
      .trim();

  }

  const cookie =
    request.headers.get(
      "Cookie"
    ) || "";

  const match =
    cookie.match(
      /rhs_admin_session=([^;]+)/
    );

  if (
    match &&
    match[1]
  ) {

    return match[1];

  }

  return "";

}


// =====================================================
// ADMIN AUTH CHECK
// =====================================================

async function isAdmin(
  request,
  env
) {

  const token =
    getAdminToken(
      request
    );

  return verifyToken(
    token,
    env
  );

}


// =====================================================
// RECEIPT TOKEN
// =====================================================

async function makeReceiptToken(
  bookingId,
  env
) {

  const expires =
    Math.floor(
      Date.now() / 1000
    ) + RECEIPT_SECONDS;

  const payload =
    `${bookingId}.${expires}`;

  const signature =
    await hmac(
      env.SESSION_SECRET,
      payload
    );

  return btoa(
    `${payload}.${signature}`
  );

}


// =====================================================
// VERIFY RECEIPT TOKEN
// =====================================================

async function verifyReceiptToken(
  token,
  env
) {

  try {

    if (!token) {
      return null;
    }

    const decoded =
      atob(token);

    const parts =
      decoded.split(".");

    if (
      parts.length < 3
    ) {

      return null;

    }

    const signature =
      parts[
        parts.length - 1
      ];

    const expires =
      Number(
        parts[
          parts.length - 2
        ]
      );

    const bookingId =
      parts
        .slice(
          0,
          parts.length - 2
        )
        .join(".");

    if (
      !bookingId ||
      !Number.isFinite(expires) ||
      !signature
    ) {

      return null;

    }

    const now =
      Math.floor(
        Date.now() / 1000
      );

    if (
      now > expires
    ) {

      return null;

    }

    const payload =
      `${bookingId}.${expires}`;

    const expected =
      await hmac(
        env.SESSION_SECRET,
        payload
      );

    if (
      !safeEqual(
        signature,
        expected
      )
    ) {

      return null;

    }

    return bookingId;

  } catch {

    return null;

  }

}


// =====================================================
// CALCULATE PAYMENT
// =====================================================

function calculatePayment(
  price,
  people,
  paymentMethod = ""
) {

  const numericPrice =
    Number(price);

  const numericPeople =
    Number(people);

  if (
    !Number.isFinite(
      numericPrice
    ) ||
    !Number.isFinite(
      numericPeople
    ) ||
    numericPrice < 0 ||
    numericPeople < 1
  ) {

    return null;

  }

  const fullAmount =
    Math.round(
      numericPrice *
      numericPeople
    );

  const advanceAmount =
    Math.round(
      fullAmount *
      ADVANCE_PERCENT /
      100
    );

  const method =
    String(
      paymentMethod || ""
    )
      .trim()
      .toLowerCase();

  let cashoutFee = 0;

  if (
    method === "bkash" ||
    method === "nagad"
  ) {

    cashoutFee =
      Math.round(
        advanceAmount *
        CASHOUT_FEE_PERCENT /
        100
      );

  }

  const payableAmount =
    advanceAmount +
    cashoutFee;

  const dueAmount =
    fullAmount -
    advanceAmount;

  return {
    full_amount:
      fullAmount,

    advance_amount:
      advanceAmount,

    cashout_fee:
      cashoutFee,

    payable_amount:
      payableAmount,

    due_amount:
      dueAmount
  };

}


// =====================================================
// BREVO RECEIPT EMAIL
// =====================================================

async function sendReceiptEmail(
  env,
  booking,
  receiptUrl
) {

  if (
    !env.BREVO_API_KEY
  ) {

    throw new Error(
      "BREVO_API_KEY is not configured."
    );

  }

  if (
    !booking.email
  ) {

    throw new Error(
      "Customer email is not available."
    );

  }

  const fullAmount =
    Number(
      booking.full_amount || 0
    );

  const advanceAmount =
    Number(
      booking.advance_amount || 0
    );

  const cashoutFee =
    Number(
      booking.cashout_fee || 0
    );

  const payableAmount =
    Number(
      booking.payable_amount || 0
    );

  const dueAmount =
    Math.max(
      0,
      fullAmount -
      advanceAmount
    );


  const html = `
<!doctype html>

<html>

<head>

<meta charset="utf-8">

<title>RHS Tour and Travels</title>

</head>

<body
style="
font-family:Arial,sans-serif;
background:#f5f7fb;
padding:30px;
">

<div
style="
max-width:650px;
margin:auto;
background:#ffffff;
padding:30px;
border-radius:12px;
">

<h2>
RHS TOUR AND TRAVELS
</h2>

<p>
Dear ${booking.customer_name || "Customer"},
</p>

<p>
Your booking has been confirmed and your payment has been received.
</p>

<hr>

<p>
<strong>Booking ID:</strong>
${booking.booking_id}
</p>

<p>
<strong>Name:</strong>
${booking.customer_name || ""}
</p>

<p>
<strong>Number:</strong>
${booking.phone || ""}
</p>

<p>
<strong>Package:</strong>
${booking.package_name || ""}
</p>

<p>
<strong>Travel Date:</strong>
${booking.travel_date || ""}
</p>

<p>
<strong>People:</strong>
${booking.people || ""}
</p>

<hr>

<p>
<strong>Full Amount:</strong>
৳${fullAmount.toLocaleString("en-BD")}
</p>

<p>
<strong>Advance:</strong>
৳${advanceAmount.toLocaleString("en-BD")}
</p>

<p>
<strong>Cash-out Fee:</strong>
৳${cashoutFee.toLocaleString("en-BD")}
</p>

<p>
<strong>Amount Paid:</strong>
৳${payableAmount.toLocaleString("en-BD")}
</p>

<p>
<strong>Due:</strong>
৳${dueAmount.toLocaleString("en-BD")}
</p>

<hr>

<p>
<strong>Payment Method:</strong>
${booking.payment_method || ""}
</p>

<p>
<strong>Transaction ID:</strong>
${booking.transaction_id || ""}
</p>

<br>

<p>
You can view your receipt using the button below:
</p>

<p>

<a
href="${receiptUrl}"
style="
display:inline-block;
padding:12px 20px;
background:#111827;
color:#ffffff;
text-decoration:none;
border-radius:8px;
">

View Receipt

</a>

</p>

<br>

<p>
Thank you for choosing RHS TOUR AND TRAVELS.
</p>

</div>

</body>

</html>
`;


  const response =
    await fetch(
      "https://api.brevo.com/v3/smtp/email",
      {
        method: "POST",

        headers: {
          "accept":
            "application/json",

          "api-key":
            env.BREVO_API_KEY,

          "content-type":
            "application/json"
        },

        body:
          JSON.stringify(
            {
              sender: {
                name:
                  "RHS TOUR AND TRAVELS",

                email:
                  "rhsgaming87@gmail.com"
              },

              to: [
                {
                  email:
                    booking.email,

                  name:
                    booking.customer_name ||
                    "Customer"
                }
              ],

              subject:
                `Booking Receipt - ${booking.booking_id}`,

              htmlContent:
                html
            }
          )
      }
    );


  if (
    !response.ok
  ) {

    const text =
      await response.text();

    throw new Error(
      `Brevo email failed: ${text}`
    );

  }

  return true;

}


// =====================================================
// MAIN WORKER
// =====================================================

export default {

  async fetch(
    request,
    env
  ) {

    const url =
      new URL(request.url);

    const path =
      url.pathname;

    const method =
      request.method.toUpperCase();


    // =================================================
    // CORS / OPTIONS
    // =================================================

    if (
      method === "OPTIONS"
    ) {

      return new Response(
        null,
        {
          status: 204,

          headers: {
            "Access-Control-Allow-Origin":
              "*",

            "Access-Control-Allow-Methods":
              "GET,POST,PATCH,DELETE,OPTIONS",

            "Access-Control-Allow-Headers":
              "Content-Type, Authorization",

            "Access-Control-Max-Age":
              "86400"
          }
        }
      );

    }


    // =================================================
    // ADMIN LOGIN
    // =================================================

    if (
      path ===
        "/api/admin/login" &&
      method === "POST"
    ) {

      try {

        const body =
          await request.json();

        const email =
          String(
            body.email || ""
          ).trim();

        const password =
          String(
            body.password || ""
          );


        if (
          !email ||
          !password
        ) {

          return json(
            {
              ok: false,
              success: false,
              error:
                "Email and password are required."
            },
            400
          );

        }


        if (
          email !==
            String(
              env.ADMIN_EMAIL || ""
            ).trim() ||
          password !==
            String(
              env.ADMIN_PASSWORD || ""
            )
        ) {

          return json(
            {
              ok: false,
              success: false,
              error:
                "Invalid admin credentials."
            },
            401
          );

        }


        const token =
          await makeSessionToken(
            email,
            env
          );


        return json(
          {
            ok: true,
            success: true,
            token
          },
          200,
          {
            "Set-Cookie":
              `rhs_admin_session=${token}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${SESSION_SECONDS}`
          }
        );

      } catch (
        error
      ) {

        return json(
          {
            ok: false,
            success: false,
            error:
              error?.message ||
              "Login failed."
          },
          500
        );

      }

    }


    // =================================================
    // ADMIN LOGOUT
    // =================================================

    if (
      path ===
        "/api/admin/logout" &&
      method === "POST"
    ) {

      return json(
        {
          ok: true,
          success: true
        },
        200,
        {
          "Set-Cookie":
            "rhs_admin_session=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0"
        }
      );

    }


    // =================================================
    // ADMIN ME
    // =================================================

    if (
      path ===
        "/api/admin/me" &&
      method === "GET"
    ) {

      const valid =
        await isAdmin(
          request,
          env
        );


      if (!valid) {

        return json(
          {
            ok: false,
            success: false,
            error:
              "Unauthorized."
          },
          401
        );

      }


      return json(
        {
          ok: true,
          success: true
        }
      );

    }


    // =================================================
    // CREATE BOOKING
    // =================================================

    if (
      path ===
        "/api/bookings" &&
      method === "POST"
    ) {

      try {

        const body =
          await request.json();


        const packageId =
          String(
            body.package_id ||
            body.packageId ||
            ""
          ).trim();


        const packageName =
          String(
            body.package_name ||
            body.packageName ||
            ""
          ).trim();


        const customerName =
          String(
            body.customer_name ||
            body.customerName ||
            body.name ||
            ""
          ).trim();


        const phone =
          String(
            body.phone ||
            ""
          ).trim();


        const email =
          String(
            body.email ||
            ""
          ).trim();


        const travelDate =
          String(
            body.travel_date ||
            body.travelDate ||
            body.date ||
            ""
          ).trim();


        const people =
          Number(
            body.people
          );


        const message =
          String(
            body.message ||
            ""
          ).trim();


        if (
          !packageId ||
          !packageName ||
          !customerName ||
          !phone ||
          !travelDate ||
          !Number.isFinite(
            people
          ) ||
          people < 1
        ) {

          return json(
            {
              ok: false,
              success: false,
              error:
                "Please complete all required booking fields."
            },
            400
          );

        }


        const packageRow =
          await env.DB
            .prepare(
              `
              SELECT
                id,
                name,
                price,
                active
              FROM packages
              WHERE id = ?
              LIMIT 1
              `
            )
            .bind(
              packageId
            )
            .first();


        if (!packageRow) {

          return json(
            {
              ok: false,
              success: false,
              error:
                "Selected package was not found."
            },
            404
          );

        }


        if (
          Number(
            packageRow.active
          ) !== 1
        ) {

          return json(
            {
              ok: false,
              success: false,
              error:
                "Selected package is not available."
            },
            400
          );

        }


        const price =
          Number(
            packageRow.price
          );


        if (
          !Number.isFinite(price) ||
          price <= 0
        ) {

          return json(
            {
              ok: false,
              success: false,
              error:
                "This package does not have a valid price."
            },
            400
          );

        }


        const payment =
          calculatePayment(
            price,
            people,
            ""
          );


        if (!payment) {

          return json(
            {
              ok: false,
              success: false,
              error:
                "Could not calculate booking amount."
            },
            400
          );

        }


        const bookingId =
          `RHS-${Date.now()}-${Math.random()
            .toString(36)
            .slice(2, 8)
            .toUpperCase()}`;


        const createdAt =
          new Date()
            .toISOString();


        await env.DB
          .prepare(
            `
            INSERT INTO bookings
            (
              booking_id,
              package_id,
              package_name,
              customer_name,
              phone,
              travel_date,
              people,
              email,
              message,
              status,
              created_at,
              payment_method,
              transaction_id,
              payment_status,
              payment_submitted_at,
              full_amount,
              advance_amount,
              cashout_fee,
              payable_amount
            )
            VALUES
            (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            `
          )
          .bind(
            bookingId,
            packageId,
            packageRow.name ||
              packageName,
            customerName,
            phone,
            travelDate,
            people,
            email,
            message,
            "pending",
            createdAt,
            "",
            "",
            "unpaid",
            "",
            payment.full_amount,
            payment.advance_amount,
            0,
            payment.advance_amount
          )
          .run();


        return json(
          {
            ok: true,
            success: true,

            booking_id:
              bookingId,

            package_name:
              packageRow.name ||
              packageName,

            full_amount:
              payment.full_amount,

            advance_amount:
              payment.advance_amount,

            cashout_fee:
              0,

            payable_amount:
              payment.advance_amount,

            due_amount:
              payment.due_amount,

            advance_percent:
              ADVANCE_PERCENT,

            cashout_fee_percent:
              CASHOUT_FEE_PERCENT
          },
          201
        );

      } catch (
        error
      ) {

        return json(
          {
            ok: false,
            success: false,
            error:
              error?.message ||
              "Could not create booking."
          },
          500
        );

      }

    }


    // =================================================
    // PUBLIC BOOKING ENQUIRY
    // =================================================

    const publicBookingMatch =
      path.match(
        /^\/api\/bookings\/([^/]+)$/
      );


    if (
      publicBookingMatch &&
      method === "GET"
    ) {

      try {

        const bookingId =
          decodeURIComponent(
            publicBookingMatch[1]
          ).trim();


        if (!bookingId) {

          return json(
            {
              ok: false,
              success: false,
              error:
                "Booking ID is required."
            },
            400
          );

        }


        const booking =
          await env.DB
            .prepare(
              `
              SELECT
                booking_id,
                package_id,
                package_name,
                customer_name,
                phone,
                travel_date,
                people,
                status,
                payment_method,
                payment_status,
                full_amount,
                advance_amount,
                cashout_fee,
                payable_amount
              FROM bookings
              WHERE booking_id = ?
              LIMIT 1
              `
            )
            .bind(
              bookingId
            )
            .first();


        if (!booking) {

          return json(
            {
              ok: false,
              success: false,
              error:
                "Booking not found."
            },
            404
          );

        }


        const fullAmount =
          Number(
            booking.full_amount || 0
          );

        const advanceAmount =
          Number(
            booking.advance_amount || 0
          );

        const dueAmount =
          Math.max(
            0,
            fullAmount -
            advanceAmount
          );


        return json(
          {
            ok: true,
            success: true,

            booking: {
              ...booking,

              due_amount:
                dueAmount
            }
          }
        );

      } catch (
        error
      ) {

        return json(
          {
            ok: false,
            success: false,
            error:
              error?.message ||
              "Could not load booking information."
          },
          500
        );

      }

    }


    // =================================================
    // PUBLIC DESTINATIONS
    // =================================================

    if (
      path ===
        "/api/destinations" &&
      method === "GET"
    ) {

      try {

        const result =
          await env.DB
            .prepare(
              `
              SELECT
                id,
                name,
                description,
                image,
                active,
                created_at
              FROM destinations
              WHERE active = 1
              ORDER BY created_at ASC
              `
            )
            .all();


        return json(
          {
            ok: true,
            success: true,
            destinations:
              result.results || []
          }
        );

      } catch (
        error
      ) {

        return json(
          {
            ok: false,
            success: false,
            error:
              error?.message ||
              "Could not load destinations."
          },
          500
        );

      }

    }


    // =================================================
    // PUBLIC PACKAGES
    // =================================================

    if (
      path ===
        "/api/packages" &&
      method === "GET"
    ) {

      try {

        const result =
          await env.DB
            .prepare(
              `
              SELECT
                id,
                name,
                category,
                price,
                old_price,
                tag,
                image,
                description,
                price_label,
                active,
                destination_id,
                created_at
              FROM packages
              WHERE active = 1
              ORDER BY created_at DESC
              `
            )
            .all();


        return json(
          {
            ok: true,
            success: true,
            packages:
              result.results || []
          }
        );

      } catch (
        error
      ) {

        return json(
          {
            ok: false,
            success: false,
            error:
              error?.message ||
              "Could not load packages."
          },
          500
        );

      }

    }


    // =================================================
    // PUBLIC GALLERY
    // =================================================

    if (
      path ===
        "/api/gallery" &&
      method === "GET"
    ) {

      try {

        const result =
          await env.DB
            .prepare(
              `
              SELECT
                id,
                image,
                image AS image_url,
                caption,
                caption AS title,
                destination_id
              FROM gallery
              ORDER BY id DESC
              `
            )
            .all();


        return json(
          {
            ok: true,
            success: true,
            gallery:
              result.results || []
          }
        );

      } catch (
        error
      ) {

        return json(
          {
            ok: false,
            success: false,
            error:
              error?.message ||
              "Could not load gallery."
          },
          500
        );

      }

    }


    // =================================================
    // PUBLIC PAYMENT INFORMATION
    // =================================================

    if (
      path ===
        "/api/payment/info" &&
      method === "GET"
    ) {

      try {

        const bookingId =
          String(
            url.searchParams.get(
              "booking_id"
            ) || ""
          ).trim();


        if (!bookingId) {

          return json(
            {
              ok: false,
              success: false,
              error:
                "Booking ID is required."
            },
            400
          );

        }


        const booking =
          await env.DB
            .prepare(
              `
              SELECT
                booking_id,
                package_id,
                package_name,
                customer_name,
                phone,
                travel_date,
                people,
                email,
                status,
                payment_method,
                payment_status,
                full_amount,
                advance_amount,
                cashout_fee,
                payable_amount
              FROM bookings
              WHERE booking_id = ?
              LIMIT 1
              `
            )
            .bind(
              bookingId
            )
            .first();


        if (!booking) {

          return json(
            {
              ok: false,
              success: false,
              error:
                "Booking not found."
            },
            404
          );

        }


        return json(
          {
            ok: true,
            success: true,

            booking: {
              ...booking,

              due_amount:
                Number(
                  booking.full_amount || 0
                ) -
                Number(
                  booking.advance_amount || 0
                )
            },

            settings: {
              advance_percent:
                ADVANCE_PERCENT,

              cashout_fee_percent:
                CASHOUT_FEE_PERCENT
            }
          }
        );

      } catch (
        error
      ) {

        return json(
          {
            ok: false,
            success: false,
            error:
              error?.message ||
              "Could not load payment information."
          },
          500
        );

      }

    }


    // =================================================
    // PUBLIC RECEIPT
    // =================================================

    if (
      path ===
        "/api/receipt" &&
      method === "GET"
    ) {

      try {

        const receiptToken =
          url.searchParams.get(
            "token"
          );


        const bookingId =
          await verifyReceiptToken(
            receiptToken,
            env
          );


        if (!bookingId) {

          return json(
            {
              ok: false,
              success: false,
              error:
                "Invalid or expired receipt link."
            },
            401
          );

        }


        const result =
          await env.DB
            .prepare(
              `
              SELECT
                id,
                booking_id,
                package_id,
                package_name,
                customer_name,
                phone,
                travel_date,
                people,
                email,
                message,
                status,
                created_at,
                payment_method,
                transaction_id,
                payment_status,
                payment_submitted_at,
                full_amount,
                advance_amount,
                cashout_fee,
                payable_amount
              FROM bookings
              WHERE booking_id = ?
              LIMIT 1
              `
            )
            .bind(
              bookingId
            )
            .first();


        if (!result) {

          return json(
            {
              ok: false,
              success: false,
              error:
                "Booking not found."
            },
            404
          );

        }


        if (
          result.status !==
            "confirmed" ||
          result.payment_status !==
            "paid"
        ) {

          return json(
            {
              ok: false,
              success: false,
              error:
                "Receipt is not available yet."
            },
            403
          );

        }


        const fullAmount =
          Number(
            result.full_amount || 0
          );

        const advanceAmount =
          Number(
            result.advance_amount || 0
          );

        const dueAmount =
          Math.max(
            0,
            fullAmount -
            advanceAmount
          );


        return json(
          {
            ok: true,
            success: true,

            booking: {
              ...result,

              due_amount:
                dueAmount
            },

            receipt: {
              ...result,

              due_amount:
                dueAmount
            }
          }
        );

      } catch (
        error
      ) {

        return json(
          {
            ok: false,
            success: false,
            error:
              error?.message ||
              "Could not load receipt."
          },
          500
        );

      }

    }


    // =================================================
    // PAYMENT SUBMISSION
    // =================================================

    if (
      path ===
        "/api/payment/submit" &&
      method === "POST"
    ) {

      try {

        const body =
          await request.json();


        const bookingId =
          String(
            body.booking_id ||
            body.bookingId ||
            ""
          ).trim();


        const paymentMethod =
          String(
            body.payment_method ||
            body.paymentMethod ||
            ""
          )
            .trim()
            .toLowerCase();


        const transactionId =
          String(
            body.transaction_id ||
            body.transactionId ||
            ""
          ).trim();


        if (
          !bookingId ||
          !paymentMethod ||
          !transactionId
        ) {

          return json(
            {
              ok: false,
              success: false,
              error:
                "Please complete all payment fields."
            },
            400
          );

        }


        const allowedMethods = [
          "bkash",
          "nagad",
          "qr"
        ];


        if (
          !allowedMethods.includes(
            paymentMethod
          )
        ) {

          return json(
            {
              ok: false,
              success: false,
              error:
                "Invalid payment method."
            },
            400
          );

        }


        const booking =
          await env.DB
            .prepare(
              `
              SELECT
                booking_id,
                package_id,
                package_name,
                people,
                payment_status,
                full_amount,
                advance_amount
              FROM bookings
              WHERE booking_id = ?
              LIMIT 1
              `
            )
            .bind(
              bookingId
            )
            .first();


        if (!booking) {

          return json(
            {
              ok: false,
              success: false,
              error:
                "Booking not found."
            },
            404
          );

        }


        const advanceAmount =
          Number(
            booking.advance_amount || 0
          );


        let cashoutFee = 0;


        if (
          paymentMethod === "bkash" ||
          paymentMethod === "nagad"
        ) {

          cashoutFee =
            Math.round(
              advanceAmount *
              CASHOUT_FEE_PERCENT /
              100
            );

        }


        const payableAmount =
          advanceAmount +
          cashoutFee;


        const dueAmount =
          Number(
            booking.full_amount || 0
          ) -
          advanceAmount;


        const submittedAt =
          new Date()
            .toISOString();


        await env.DB
          .prepare(
            `
            UPDATE bookings
            SET
              payment_method = ?,
              transaction_id = ?,
              payment_status = ?,
              payment_submitted_at = ?,
              cashout_fee = ?,
              payable_amount = ?
            WHERE booking_id = ?
            `
          )
          .bind(
            paymentMethod,
            transactionId,
            "pending",
            submittedAt,
            cashoutFee,
            payableAmount,
            bookingId
          )
          .run();


        return json(
          {
            ok: true,
            success: true,

            message:
              "Payment confirmation submitted successfully.",

            payment: {
              full_amount:
                Number(
                  booking.full_amount || 0
                ),

              advance_amount:
                advanceAmount,

              cashout_fee:
                cashoutFee,

              payable_amount:
                payableAmount,

              due_amount:
                dueAmount
            }
          }
        );

      } catch (
        error
      ) {

        return json(
          {
            ok: false,
            success: false,
            error:
              error?.message ||
              "Could not submit payment confirmation."
          },
          500
        );

      }

    }


    // =================================================
    // ALL ADMIN ROUTES REQUIRE LOGIN
    // =================================================

    if (
      path.startsWith(
        "/api/admin/"
      )
    ) {

      const valid =
        await isAdmin(
          request,
          env
        );


      if (!valid) {

        return json(
          {
            ok: false,
            success: false,
            error:
              "Unauthorized."
          },
          401
        );

      }


      // ===============================================
      // ADMIN DESTINATIONS
      // ===============================================

      if (
        path ===
          "/api/admin/destinations" &&
        method === "GET"
      ) {

        try {

          const result =
            await env.DB
              .prepare(
                `
                SELECT
                  id,
                  name,
                  description,
                  image,
                  active,
                  created_at
                FROM destinations
                ORDER BY created_at ASC
                `
              )
              .all();


          return json(
            {
              ok: true,
              success: true,
              destinations:
                result.results || []
            }
          );

        } catch (
          error
        ) {

          return json(
            {
              ok: false,
              success: false,
              error:
                error?.message ||
                "Could not load destinations."
            },
            500
          );

        }

      }


      // ===============================================
      // ADMIN DESTINATION CREATE / UPDATE
      // ===============================================

      if (
        path ===
          "/api/admin/destinations" &&
        method === "POST"
      ) {

        try {

          const body =
            await request.json();


          const id =
            String(
              body.id || ""
            ).trim();


          const name =
            String(
              body.name || ""
            ).trim();


          const description =
            String(
              body.description || ""
            ).trim();


          const image =
            String(
              body.image || ""
            ).trim();


          const active =
            body.active === false ||
            body.active === 0 ||
            body.active === "0"
              ? 0
              : 1;


          if (
            !id ||
            !name
          ) {

            return json(
              {
                ok: false,
                success: false,
                error:
                  "Destination ID and name are required."
              },
              400
            );

          }


          const createdAt =
            new Date()
              .toISOString();


          await env.DB
            .prepare(
              `
              INSERT INTO destinations
              (
                id,
                name,
                description,
                image,
                active,
                created_at
              )
              VALUES
              (?, ?, ?, ?, ?, ?)

              ON CONFLICT(id)
              DO UPDATE SET
                name = excluded.name,
                description = excluded.description,
                image = excluded.image,
                active = excluded.active
              `
            )
            .bind(
              id,
              name,
              description,
              image,
              active,
              createdAt
            )
            .run();


          return json(
            {
              ok: true,
              success: true,
              destination: {
                id,
                name,
                description,
                image,
                active
              }
            }
          );

        } catch (
          error
        ) {

          return json(
            {
              ok: false,
              success: false,
              error:
                error?.message ||
                "Could not save destination."
            },
            500
          );

        }

      }


      // ===============================================
      // ADMIN DELETE DESTINATION
      // ===============================================

      const destinationDeleteMatch =
        path.match(
          /^\/api\/admin\/destinations\/([^/]+)$/
        );


      if (
        destinationDeleteMatch &&
        method === "DELETE"
      ) {

        try {

          const destinationId =
            decodeURIComponent(
              destinationDeleteMatch[1]
            );


          await env.DB
            .prepare(
              `
              UPDATE packages
              SET destination_id = NULL
              WHERE destination_id = ?
              `
            )
            .bind(
              destinationId
            )
            .run();


          await env.DB
            .prepare(
              `
              UPDATE gallery
              SET destination_id = NULL
              WHERE destination_id = ?
              `
            )
            .bind(
              destinationId
            )
            .run();


          await env.DB
            .prepare(
              `
              DELETE FROM destinations
              WHERE id = ?
              `
            )
            .bind(
              destinationId
            )
            .run();


          return json(
            {
              ok: true,
              success: true
            }
          );

        } catch (
          error
        ) {

          return json(
            {
              ok: false,
              success: false,
              error:
                error?.message ||
                "Could not delete destination."
            },
            500
          );

        }

      }


      // ===============================================
      // ADMIN BOOKING UPDATE
      // ===============================================

      if (
        path ===
          "/api/admin/bookings" &&
        method === "PATCH"
      ) {

        try {

          const body =
            await request.json();


          const bookingId =
            String(
              body.booking_id ||
              body.bookingId ||
              ""
            ).trim();


          if (!bookingId) {

            return json(
              {
                ok: false,
                success: false,
                error:
                  "Booking ID is required."
              },
              400
            );

          }


          if (
            typeof body.status !==
              "undefined"
          ) {

            const status =
              String(
                body.status || ""
              ).trim();


            const allowedStatuses = [
              "pending",
              "confirmed",
              "cancelled",
              "completed"
            ];


            if (
              !allowedStatuses.includes(
                status
              )
            ) {

              return json(
                {
                  ok: false,
                  success: false,
                  error:
                    "Invalid booking status."
                },
                400
              );

            }


            await env.DB
              .prepare(
                `
                UPDATE bookings
                SET status = ?
                WHERE booking_id = ?
                `
              )
              .bind(
                status,
                bookingId
              )
              .run();

          }


          if (
            typeof body.payment_status !==
              "undefined" ||
            typeof body.paymentStatus !==
              "undefined"
          ) {

            const paymentStatus =
              String(
                body.payment_status ||
                body.paymentStatus ||
                ""
              )
                .trim()
                .toLowerCase();


            const allowedPaymentStatuses = [
              "unpaid",
              "pending",
              "paid",
              "rejected"
            ];


            if (
              !allowedPaymentStatuses.includes(
                paymentStatus
              )
            ) {

              return json(
                {
                  ok: false,
                  success: false,
                  error:
                    "Invalid payment status."
                },
                400
              );

            }


            await env.DB
              .prepare(
                `
                UPDATE bookings
                SET payment_status = ?
                WHERE booking_id = ?
                `
              )
              .bind(
                paymentStatus,
                bookingId
              )
              .run();

          }


          const booking =
            await env.DB
              .prepare(
                `
                SELECT
                  booking_id,
                  status,
                  payment_status
                FROM bookings
                WHERE booking_id = ?
                LIMIT 1
                `
              )
              .bind(
                bookingId
              )
              .first();


          if (!booking) {

            return json(
              {
                ok: false,
                success: false,
                error:
                  "Booking not found."
              },
              404
            );

          }


          return json(
            {
              ok: true,
              success: true,
              booking
            }
          );

        } catch (
          error
        ) {

          return json(
            {
              ok: false,
              success: false,
              error:
                error?.message ||
                "Could not update booking."
            },
            500
          );

        }

      }


      // ===============================================
      // ADMIN BOOKINGS
      // ===============================================

      if (
        path ===
          "/api/admin/bookings" &&
        method === "GET"
      ) {

        try {

          const result =
            await env.DB
              .prepare(
                `
                SELECT
                  id,
                  booking_id,
                  package_id,
                  package_name,
                  customer_name,
                  phone,
                  travel_date,
                  people,
                  email,
                  message,
                  status,
                  created_at,
                  payment_method,
                  transaction_id,
                  payment_status,
                  payment_submitted_at,
                  full_amount,
                  advance_amount,
                  cashout_fee,
                  payable_amount
                FROM bookings
                ORDER BY id DESC
                `
              )
              .all();


          const bookings =
            (
              result.results || []
            )
              .map(
                booking => ({

                  ...booking,

                  due_amount:
                    Number(
                      booking.full_amount || 0
                    ) -
                    Number(
                      booking.advance_amount || 0
                    )

                })
              );


          return json(
            {
              ok: true,
              success: true,
              bookings
            }
          );

        } catch (
          error
        ) {

          return json(
            {
              ok: false,
              success: false,
              error:
                error?.message ||
                "Could not load bookings."
            },
            500
          );

        }

      }


      // ===============================================
      // ADMIN BOOKING STATUS
      // ===============================================

      const bookingMatch =
        path.match(
          /^\/api\/admin\/bookings\/([^/]+)$/
        );


      if (
        bookingMatch &&
        method === "PATCH"
      ) {

        try {

          const bookingId =
            decodeURIComponent(
              bookingMatch[1]
            );


          const body =
            await request.json();


          const status =
            String(
              body.status || ""
            ).trim();


          const allowedStatuses = [
            "pending",
            "confirmed",
            "cancelled",
            "completed"
          ];


          if (
            !allowedStatuses.includes(
              status
            )
          ) {

            return json(
              {
                ok: false,
                success: false,
                error:
                  "Invalid booking status."
              },
              400
            );

          }


          const result =
            await env.DB
              .prepare(
                `
                UPDATE bookings
                SET status = ?
                WHERE booking_id = ?
                `
              )
              .bind(
                status,
                bookingId
              )
              .run();


          if (
            !result.success
          ) {

            return json(
              {
                ok: false,
                success: false,
                error:
                  "Could not update booking."
              },
              500
            );

          }


          return json(
            {
              ok: true,
              success: true
            }
          );

        } catch (
          error
        ) {

          return json(
            {
              ok: false,
              success: false,
              error:
                error?.message ||
                "Could not update booking."
            },
            500
          );

        }

      }


      // ===============================================
      // ADMIN PAYMENT STATUS
      // ===============================================

      const paymentMatch =
        path.match(
          /^\/api\/admin\/bookings\/([^/]+)\/payment$/
        );


      if (
        paymentMatch &&
        method === "PATCH"
      ) {

        try {

          const bookingId =
            decodeURIComponent(
              paymentMatch[1]
            );


          const body =
            await request.json();


          const paymentStatus =
            String(
              body.paymentStatus ||
              body.payment_status ||
              ""
            )
              .trim()
              .toLowerCase();


          const allowedPaymentStatuses = [
            "unpaid",
            "pending",
            "paid",
            "rejected"
          ];


          if (
            !allowedPaymentStatuses.includes(
              paymentStatus
            )
          ) {

            return json(
              {
                ok: false,
                success: false,
                error:
                  "Invalid payment status."
              },
              400
            );

          }


          const booking =
            await env.DB
              .prepare(
                `
                SELECT
                  booking_id
                FROM bookings
                WHERE booking_id = ?
                LIMIT 1
                `
              )
              .bind(
                bookingId
              )
              .first();


          if (!booking) {

            return json(
              {
                ok: false,
                success: false,
                error:
                  "Booking not found."
              },
              404
            );

          }


          await env.DB
            .prepare(
              `
              UPDATE bookings
              SET payment_status = ?
              WHERE booking_id = ?
              `
            )
            .bind(
              paymentStatus,
              bookingId
            )
            .run();


          return json(
            {
              ok: true,
              success: true,
              payment_status:
                paymentStatus
            }
          );

        } catch (
          error
        ) {

          return json(
            {
              ok: false,
              success: false,
              error:
                error?.message ||
                "Could not update payment status."
            },
            500
          );

        }

      }


      // ===============================================
      // ADMIN RECEIPT
      // ===============================================

      const receiptMatch =
        path.match(
          /^\/api\/admin\/bookings\/([^/]+)\/receipt$/
        );


      if (
        receiptMatch &&
        method === "GET"
      ) {

        try {

          const bookingId =
            decodeURIComponent(
              receiptMatch[1]
            );


          const booking =
            await env.DB
              .prepare(
                `
                SELECT
                  *
                FROM bookings
                WHERE booking_id = ?
                LIMIT 1
                `
              )
              .bind(
                bookingId
              )
              .first();


          if (!booking) {

            return json(
              {
                ok: false,
                success: false,
                error:
                  "Booking not found."
              },
              404
            );

          }


          if (
            booking.status !==
              "confirmed" ||
            booking.payment_status !==
              "paid"
          ) {

            return json(
              {
                ok: false,
                success: false,
                error:
                  "Receipt is available only after booking confirmation and payment approval."
              },
              403
            );

          }


          const token =
            await makeReceiptToken(
              bookingId,
              env
            );


          const receiptUrl =
            `${url.origin}/receipt.html?token=${encodeURIComponent(token)}`;


          return json(
            {
              ok: true,
              success: true,
              receiptUrl,
              token
            }
          );

        } catch (
          error
        ) {

          return json(
            {
              ok: false,
              success: false,
              error:
                error?.message ||
                "Could not create receipt."
            },
            500
          );

        }

      }


      // ===============================================
      // EMAIL RECEIPT
      // ===============================================

      const emailReceiptMatch =
        path.match(
          /^\/api\/admin\/bookings\/([^/]+)\/email-receipt$/
        );


      if (
        emailReceiptMatch &&
        method === "POST"
      ) {

        try {

          const bookingId =
            decodeURIComponent(
              emailReceiptMatch[1]
            );


          const booking =
            await env.DB
              .prepare(
                `
                SELECT
                  *
                FROM bookings
                WHERE booking_id = ?
                LIMIT 1
                `
              )
              .bind(
                bookingId
              )
              .first();


          if (!booking) {

            return json(
              {
                ok: false,
                success: false,
                error:
                  "Booking not found."
              },
              404
            );

          }


          if (
            booking.status !==
              "confirmed" ||
            booking.payment_status !==
              "paid"
          ) {

            return json(
              {
                ok: false,
                success: false,
                error:
                  "Receipt email can be sent only after booking confirmation and payment approval."
              },
              403
            );

          }


          if (!booking.email) {

            return json(
              {
                ok: false,
                success: false,
                error:
                  "Customer email is not available."
              },
              400
            );

          }


          const token =
            await makeReceiptToken(
              bookingId,
              env
            );


          const receiptUrl =
            `${url.origin}/receipt.html?token=${encodeURIComponent(token)}`;


          await sendReceiptEmail(
            env,
            booking,
            receiptUrl
          );


          return json(
            {
              ok: true,
              success: true,
              message:
                "Receipt email sent successfully."
            }
          );

        } catch (
          error
        ) {

          return json(
            {
              ok: false,
              success: false,
              error:
                error?.message ||
                "Could not send receipt email."
            },
            500
          );

        }

      }


      // ===============================================
      // ADMIN PACKAGE CREATE / UPDATE
      // ===============================================

      if (
        path ===
          "/api/admin/packages" &&
        method === "POST"
      ) {

        try {

          const body =
            await request.json();


          const id =
            String(
              body.id || ""
            ).trim();


          const name =
            String(
              body.name || ""
            ).trim();


          const category =
            String(
              body.category || ""
            ).trim();


          const image =
            String(
              body.image || ""
            ).trim();


          const description =
            String(
              body.description || ""
            ).trim();


          const tag =
            String(
              body.tag || ""
            ).trim();


          const priceLabel =
            String(
              body.priceLabel ||
              body.price_label ||
              "From"
            ).trim();


          const priceRaw =
            body.price;


          const oldPriceRaw =
            body.oldPrice ??
            body.old_price;


          const destinationId =
            String(
              body.destination_id ||
              body.destinationId ||
              ""
            ).trim() ||
            null;


          const price =
            priceRaw === "" ||
            priceRaw === null ||
            typeof priceRaw ===
              "undefined"
              ? null
              : Number(
                  priceRaw
                );


          const oldPrice =
            oldPriceRaw === "" ||
            oldPriceRaw === null ||
            typeof oldPriceRaw ===
              "undefined"
              ? null
              : Number(
                  oldPriceRaw
                );


          const active =
            body.active === false ||
            body.active === 0 ||
            body.active === "0"
              ? 0
              : 1;


          if (
            !id ||
            !name ||
            !category ||
            !image ||
            !description
          ) {

            return json(
              {
                ok: false,
                success: false,
                error:
                  "Please complete all required package fields."
              },
              400
            );

          }


          if (
            destinationId
          ) {

            const destination =
              await env.DB
                .prepare(
                  `
                  SELECT
                    id
                  FROM destinations
                  WHERE id = ?
                  LIMIT 1
                  `
                )
                .bind(
                  destinationId
                )
                .first();


            if (!destination) {

              return json(
                {
                  ok: false,
                  success: false,
                  error:
                    "Selected destination was not found."
                },
                404
              );

            }

          }


          if (
            price !== null &&
            !Number.isFinite(price)
          ) {

            return json(
              {
                ok: false,
                success: false,
                error:
                  "Invalid package price."
              },
              400
            );

          }


          if (
            oldPrice !== null &&
            !Number.isFinite(
              oldPrice
            )
          ) {

            return json(
              {
                ok: false,
                success: false,
                error:
                  "Invalid old price."
              },
              400
            );

          }


          const createdAt =
            new Date()
              .toISOString();


          await env.DB
            .prepare(
              `
              INSERT INTO packages
              (
                id,
                name,
                category,
                price,
                old_price,
                tag,
                image,
                description,
                price_label,
                active,
                destination_id,
                created_at
              )
              VALUES
              (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)

              ON CONFLICT(id)
              DO UPDATE SET
                name = excluded.name,
                category = excluded.category,
                price = excluded.price,
                old_price = excluded.old_price,
                tag = excluded.tag,
                image = excluded.image,
                description = excluded.description,
                price_label = excluded.price_label,
                active = excluded.active,
                destination_id = excluded.destination_id
              `
            )
            .bind(
              id,
              name,
              category,
              price,
              oldPrice,
              tag,
              image,
              description,
              priceLabel,
              active,
              destinationId,
              createdAt
            )
            .run();


          return json(
            {
              ok: true,
              success: true
            }
          );

        } catch (
          error
        ) {

          return json(
            {
              ok: false,
              success: false,
              error:
                error?.message ||
                "Could not save package."
            },
            500
          );

        }

      }


      // ===============================================
      // ADMIN DELETE PACKAGE
      // ===============================================

      const packageDeleteMatch =
        path.match(
          /^\/api\/admin\/packages\/([^/]+)$/
        );


      if (
        packageDeleteMatch &&
        method === "DELETE"
      ) {

        try {

          const packageId =
            decodeURIComponent(
              packageDeleteMatch[1]
            );


          await env.DB
            .prepare(
              `
              DELETE FROM packages
              WHERE id = ?
              `
            )
            .bind(
              packageId
            )
            .run();


          return json(
            {
              ok: true,
              success: true
            }
          );

        } catch (
          error
        ) {

          return json(
            {
              ok: false,
              success: false,
              error:
                error?.message ||
                "Could not delete package."
            },
            500
          );

        }

      }


      // ===============================================
      // ADMIN GALLERY ADD
      // ===============================================

      if (
        path ===
          "/api/admin/gallery" &&
        method === "POST"
      ) {

        try {

          const body =
            await request.json();


          const image =
            String(
              body.image_url ||
              body.image ||
              ""
            ).trim();


          const caption =
            String(
              body.title ||
              body.caption ||
              ""
            ).trim();


          const destinationId =
            String(
              body.destination_id ||
              body.destinationId ||
              ""
            ).trim() ||
            null;


          if (!image) {

            return json(
              {
                ok: false,
                success: false,
                error:
                  "Image URL is required."
              },
              400
            );

          }


          if (
            destinationId
          ) {

            const destination =
              await env.DB
                .prepare(
                  `
                  SELECT
                    id
                  FROM destinations
                  WHERE id = ?
                  LIMIT 1
                  `
                )
                .bind(
                  destinationId
                )
                .first();


            if (!destination) {

              return json(
                {
                  ok: false,
                  success: false,
                  error:
                    "Selected destination was not found."
                },
                404
              );

            }

          }


          const createdAt =
            new Date()
              .toISOString();


          await env.DB
            .prepare(
              `
              INSERT INTO gallery
              (
                image,
                caption,
                created_at,
                destination_id
              )
              VALUES
              (?, ?, ?, ?)
              `
            )
            .bind(
              image,
              caption,
              createdAt,
              destinationId
            )
            .run();


          return json(
            {
              ok: true,
              success: true
            }
          );

        } catch (
          error
        ) {

          return json(
            {
              ok: false,
              success: false,
              error:
                error?.message ||
                "Could not save gallery item."
            },
            500
          );

        }

      }


      // ===============================================
      // ADMIN DELETE GALLERY
      // ===============================================

      const galleryDeleteMatch =
        path.match(
          /^\/api\/admin\/gallery\/([^/]+)$/
        );


      if (
        galleryDeleteMatch &&
        method === "DELETE"
      ) {

        try {

          const galleryId =
            decodeURIComponent(
              galleryDeleteMatch[1]
            );


          await env.DB
            .prepare(
              `
              DELETE FROM gallery
              WHERE id = ?
              `
            )
            .bind(
              galleryId
            )
            .run();


          return json(
            {
              ok: true,
              success: true
            }
          );

        } catch (
          error
        ) {

          return json(
            {
              ok: false,
              success: false,
              error:
                error?.message ||
                "Could not delete gallery item."
            },
            500
          );

        }

      }


      // ===============================================
      // UNKNOWN ADMIN API
      // ===============================================

      return json(
        {
          ok: false,
          success: false,
          error:
            "Admin API endpoint not found."
        },
        404
      );

    }


    // =================================================
    // UNKNOWN API
    // =================================================

    if (
      path.startsWith("/api/")
    ) {

      return json(
        {
          ok: false,
          success: false,
          error:
            "API endpoint not found."
        },
        404
      );

    }


    // =================================================
    // STATIC WEBSITE
    // =================================================

    try {

      return await env.ASSETS.fetch(
        request
      );

    } catch {

      return new Response(
        "Not found",
        {
          status: 404
        }
      );

    }

  }

};
