const encoder = new TextEncoder();

const SESSION_SECONDS = 8 * 60 * 60;

const RECEIPT_SECONDS =
  365 * 24 * 60 * 60;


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

        "cache-control":
          "no-store",

        ...headers
      }
    }
  );

}


// =====================================================
// HTML RESPONSE
// =====================================================

function html(
  body,
  status = 200,
  headers = {}
) {

  return new Response(
    body,
    {
      status,

      headers: {
        "content-type":
          "text/html; charset=utf-8",

        ...headers
      }
    }
  );

}


// =====================================================
// CLEAN
// =====================================================

function clean(
  value,
  max = 500
) {

  if (
    value === null ||
    value === undefined
  ) {

    return "";

  }

  return String(value)
    .trim()
    .slice(0, max);

}


// =====================================================
// RANDOM ID
// =====================================================

function randomId(
  length = 8
) {

  const bytes =
    crypto.getRandomValues(
      new Uint8Array(length)
    );

  return Array.from(bytes)
    .map(
      byte =>
        byte
          .toString(16)
          .padStart(2, "0")
    )
    .join("")
    .slice(0, length);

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
// HMAC
// =====================================================

async function hmac(
  secret,
  value
) {

  const cleanSecret =
    String(
      secret || ""
    ).trim();

  const key =
    await crypto.subtle.importKey(
      "raw",
      encoder.encode(cleanSecret),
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
// SESSION TOKEN
// =====================================================

async function createSession(
  env,
  email
) {

  const timestamp =
    Math.floor(
      Date.now() / 1000
    );

  const normalizedEmail =
    String(
      email || ""
    )
      .trim()
      .toLowerCase();

  const payload =
    `${normalizedEmail}.${timestamp}`;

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
// GET COOKIE
// =====================================================

function getCookie(
  request,
  name
) {

  const cookieHeader =
    request.headers.get(
      "cookie"
    );

  if (!cookieHeader) {
    return "";
  }

  const cookies =
    cookieHeader.split(";");

  for (const cookie of cookies) {

    const index =
      cookie.indexOf("=");

    if (index === -1) {
      continue;
    }

    const key =
      cookie
        .slice(0, index)
        .trim();

    if (key !== name) {
      continue;
    }

    return decodeURIComponent(
      cookie
        .slice(index + 1)
        .trim()
    );

  }

  return "";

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
      parts.length !== 3
    ) {

      return false;

    }

    const email =
      parts[0];

    const timestamp =
      Number(parts[1]);

    const signature =
      parts[2];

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

    // Token cannot be from the future.
    if (
      timestamp > now + 60
    ) {

      return false;

    }

    // Token expired.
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
// VERIFY SESSION
// =====================================================

async function verifySession(
  request,
  env
) {

  try {

    // -------------------------------------------------
    // FIRST: AUTHORIZATION HEADER
    // -------------------------------------------------

    const auth =
      request.headers.get(
        "authorization"
      );

    if (auth) {

      if (
        auth
          .toLowerCase()
          .startsWith("bearer ")
      ) {

        const token =
          auth
            .slice(7)
            .trim();

        if (
          await verifyToken(
            token,
            env
          )
        ) {

          return true;

        }

      }

    }


    // -------------------------------------------------
    // SECOND: COOKIE
    // -------------------------------------------------

    const cookieToken =
      getCookie(
        request,
        "rhs_admin_session"
      );

    if (
      cookieToken
    ) {

      if (
        await verifyToken(
          cookieToken,
          env
        )
      ) {

        return true;

      }

    }


    return false;

  } catch {

    return false;

  }

}


// =====================================================
// SESSION COOKIE
// =====================================================

function sessionCookie(
  token
) {

  return [
    `rhs_admin_session=${encodeURIComponent(token)}`,
    "Path=/",
    `Max-Age=${SESSION_SECONDS}`,
    "HttpOnly",
    "Secure",
    "SameSite=Lax"
  ].join("; ");

}


// =====================================================
// CLEAR SESSION COOKIE
// =====================================================

function clearSessionCookie() {

  return [
    "rhs_admin_session=",
    "Path=/",
    "Max-Age=0",
    "HttpOnly",
    "Secure",
    "SameSite=Lax"
  ].join("; ");

}


// =====================================================
// RECEIPT TOKEN
// =====================================================

async function createReceiptToken(
  env,
  bookingId
) {

  const expires =
    Math.floor(
      Date.now() / 1000
    ) +
    RECEIPT_SECONDS;

  const payload =
    `receipt.${bookingId}.${expires}`;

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
  env,
  token
) {

  try {

    const decoded =
      atob(token);

    const parts =
      decoded.split(".");

    if (
      parts.length !== 4
    ) {

      return null;

    }

    const prefix =
      parts[0];

    const bookingId =
      parts[1];

    const expires =
      Number(parts[2]);

    const signature =
      parts[3];

    if (
      prefix !== "receipt" ||
      !bookingId ||
      !expires ||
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
      `receipt.${bookingId}.${expires}`;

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
// BREVO RECEIPT EMAIL
// =====================================================

async function sendReceiptEmail(
  env,
  booking,
  receiptUrl
) {

  const brevoApiKey =
    String(
      env.BREVO_API_KEY || ""
    ).trim();

  if (!brevoApiKey) {

    throw new Error(
      "BREVO_API_KEY is not configured."
    );

  }

  if (
    /[\r\n]/.test(
      brevoApiKey
    )
  ) {

    throw new Error(
      "BREVO_API_KEY contains an invalid line break. Please recreate the Brevo API key."
    );

  }

  const customerEmail =
    String(
      booking.email || ""
    ).trim();

  if (!customerEmail) {

    throw new Error(
      "Customer email address is missing."
    );

  }

  const customerName =
    clean(
      booking.customer_name,
      120
    );

  const bookingId =
    clean(
      booking.booking_id,
      100
    );

  const packageName =
    clean(
      booking.package_name,
      160
    );

  const travelDate =
    clean(
      booking.travel_date,
      50
    );

  const people =
    Number(
      booking.people
    ) || 1;


  const emailHtml = `

<!doctype html>

<html>

<head>

<meta charset="utf-8">

<meta
name="viewport"
content="width=device-width,initial-scale=1"
>

<title>
RHS TOUR & TRAVELS Receipt
</title>

</head>

<body
style="
margin:0;
padding:0;
background:#f4f7f5;
font-family:Arial,Helvetica,sans-serif;
color:#172b28;
"
>

<div
style="
max-width:650px;
margin:30px auto;
background:#ffffff;
border-radius:18px;
overflow:hidden;
box-shadow:0 10px 35px rgba(0,0,0,.08);
"
>

<div
style="
background:#0b3b35;
padding:30px 25px;
text-align:center;
color:#ffffff;
"
>

<div
style="
font-size:26px;
font-weight:800;
"
>

RHS TOUR & TRAVELS

</div>

<div
style="
margin-top:8px;
font-size:13px;
opacity:.85;
"
>

Bangladesh Travel & Tours

</div>

</div>

<div
style="
padding:30px 25px;
"
>

<h2
style="
margin:0 0 20px;
color:#0b3b35;
"
>

Booking Receipt

</h2>

<p>

Dear
<strong>
${customerName || "Customer"}
</strong>,

</p>

<p>

Thank you for choosing
<strong>RHS TOUR & TRAVELS</strong>.

Your booking has been confirmed.

</p>

<table
width="100%"
cellpadding="10"
style="
border-collapse:collapse;
margin-top:20px;
font-size:14px;
"
>

<tr>

<td
style="
border-bottom:1px solid #eee;
font-weight:bold;
"
>

Booking ID

</td>

<td
style="
border-bottom:1px solid #eee;
text-align:right;
"
>

${bookingId}

</td>

</tr>

<tr>

<td
style="
border-bottom:1px solid #eee;
font-weight:bold;
"
>

Package

</td>

<td
style="
border-bottom:1px solid #eee;
text-align:right;
"
>

${packageName}

</td>

</tr>

<tr>

<td
style="
border-bottom:1px solid #eee;
font-weight:bold;
"
>

Travel Date

</td>

<td
style="
border-bottom:1px solid #eee;
text-align:right;
"
>

${travelDate}

</td>

</tr>

<tr>

<td
style="
border-bottom:1px solid #eee;
font-weight:bold;
"
>

Travellers

</td>

<td
style="
border-bottom:1px solid #eee;
text-align:right;
"
>

${people}

</td>

</tr>

<tr>

<td
style="
font-weight:bold;
"
>

Payment Status

</td>

<td
style="
text-align:right;
font-weight:bold;
color:#087443;
"
>

PAID

</td>

</tr>

</table>

<div
style="
text-align:center;
margin:30px 0;
"
>

<a
href="${receiptUrl}"
style="
display:inline-block;
background:#0b3b35;
color:#ffffff;
text-decoration:none;
padding:14px 24px;
border-radius:10px;
font-weight:bold;
"
>

View Full Receipt

</a>

</div>

<p
style="
font-size:13px;
line-height:1.6;
color:#66736f;
"
>

Please keep this receipt for your records.

If you have any questions,
please contact RHS TOUR & TRAVELS.

</p>

</div>

<div
style="
background:#f7faf8;
padding:20px;
text-align:center;
font-size:12px;
color:#74817d;
"
>

© ${new Date().getFullYear()}
RHS TOUR & TRAVELS

</div>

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
            brevoApiKey,

          "content-type":
            "application/json"

        },

        body:
          JSON.stringify({

            sender: {

              name:
                "RHS TOUR & TRAVELS",

              email:
                "rhsgaming87@gmail.com"

            },

            to: [

              {

                email:
                  customerEmail,

                name:
                  customerName ||
                  "Customer"

              }

            ],

            subject:
              `RHS TOUR & TRAVELS - Booking Receipt ${bookingId}`,

            htmlContent:
              emailHtml

          })

      }
    );


  const responseText =
    await response.text();


  if (!response.ok) {

    throw new Error(
      `Brevo email failed (${response.status}): ${responseText.slice(0, 500)}`
    );

  }

  return true;

}


// =====================================================
// WORKER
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
    // PUBLIC BOOKING
    // =================================================

    if (
      path === "/api/bookings" &&
      method === "POST"
    ) {

      try {

        const body =
          await request.json();

        const packageId =
          clean(
            body.package_id,
            100
          );

        const packageName =
          clean(
            body.package_name,
            160
          );

        const customerName =
          clean(
            body.customer_name,
            120
          );

        const phone =
          clean(
            body.phone,
            40
          );

        const email =
          clean(
            body.email,
            160
          );

        const travelDate =
          clean(
            body.travel_date,
            30
          );

        const people =
          Number(
            body.people
          );

        const message =
          clean(
            body.message,
            1000
          );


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
              error:
                "Please complete all required booking fields."
            },
            400
          );

        }


        const bookingId =
          `RHS-${Date.now()
            .toString(36)
            .toUpperCase()}-${randomId(5).toUpperCase()}`;


        const now =
          new Date()
            .toISOString();


        await env.DB.prepare(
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
            created_at
          )
          VALUES
          (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
          `
        )
        .bind(
          bookingId,
          packageId,
          packageName,
          customerName,
          phone,
          travelDate,
          people,
          email || "",
          message || "",
          "pending",
          now
        )
        .run();


        return json({
          ok: true,
          booking_id:
            bookingId
        });


      } catch (error) {

        console.error(
          "BOOKING ERROR:",
          error
        );

        return json(
          {
            ok: false,
            error:
              error?.message ||
              "Could not create booking."
          },
          500
        );

      }

    }


    // =================================================
    // PUBLIC PACKAGES
    // =================================================

    if (
      path === "/api/packages" &&
      method === "GET"
    ) {

      try {

        const result =
          await env.DB.prepare(
            `
            SELECT
              id,
              name,
              category,
              price,
              old_price,
              tag,
              image,
              description
            FROM packages
            ORDER BY id DESC
            `
          )
          .all();


        return json({
          ok: true,
          packages:
            result.results || []
        });


      } catch (error) {

        console.error(
          "PACKAGES ERROR:",
          error
        );

        return json(
          {
            ok: false,
            error:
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
      path === "/api/gallery" &&
      method === "GET"
    ) {

      try {

        const result =
          await env.DB.prepare(
            `
            SELECT
              id,
              image_url,
              title,
              created_at
            FROM gallery
            ORDER BY id DESC
            `
          )
          .all();


        return json({
          ok: true,
          gallery:
            result.results || []
        });


      } catch (error) {

        console.error(
          "GALLERY ERROR:",
          error
        );

        return json(
          {
            ok: false,
            error:
              "Could not load gallery."
          },
          500
        );

      }

    }


    // =================================================
    // ADMIN LOGIN
    // =================================================

    if (
      path === "/api/admin/login" &&
      method === "POST"
    ) {

      try {

        const body =
          await request.json();


        const email =
          clean(
            body.email,
            160
          );


        const password =
          String(
            body.password || ""
          );


        if (
          !env.ADMIN_EMAIL ||
          !env.ADMIN_PASSWORD ||
          !env.SESSION_SECRET
        ) {

          return json(
            {
              ok: false,
              error:
                "Admin authentication is not configured."
            },
            500
          );

        }


        const configuredEmail =
          String(
            env.ADMIN_EMAIL
          )
            .trim()
            .toLowerCase();


        const validEmail =
          safeEqual(
            email.toLowerCase(),
            configuredEmail
          );


        const configuredPassword =
          String(
            env.ADMIN_PASSWORD
          );


        const validPassword =
          safeEqual(
            password,
            configuredPassword
          );


        if (
          !validEmail ||
          !validPassword
        ) {

          return json(
            {
              ok: false,
              error:
                "Invalid email or password."
            },
            401
          );

        }


        const token =
          await createSession(
            env,
            email
          );


        return json(
          {
            ok: true,
            token
          },
          200,
          {
            "Set-Cookie":
              sessionCookie(token)
          }
        );


      } catch (error) {

        console.error(
          "LOGIN ERROR:",
          error
        );

        return json(
          {
            ok: false,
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
      path === "/api/admin/logout" &&
      method === "POST"
    ) {

      return json(
        {
          ok: true
        },
        200,
        {
          "Set-Cookie":
            clearSessionCookie()
        }
      );

    }


    // =================================================
    // ADMIN AUTH
    // =================================================

    const isAdminRoute =
      path.startsWith(
        "/api/admin/"
      );


    if (isAdminRoute) {

      const authenticated =
        await verifySession(
          request,
          env
        );


      if (!authenticated) {

        return json(
          {
            ok: false,
            error:
              "Unauthorized."
          },
          401,
          {
            "Set-Cookie":
              clearSessionCookie()
          }
        );

      }

    }


    // =================================================
    // ADMIN ME
    // =================================================

    if (
      path === "/api/admin/me" &&
      method === "GET"
    ) {

      return json({
        ok: true,
        authenticated: true
      });

    }


    // =================================================
    // ADMIN BOOKINGS
    // =================================================

    if (
      path === "/api/admin/bookings" &&
      method === "GET"
    ) {

      try {

        const result =
          await env.DB.prepare(
            `
            SELECT
              id,
              booking_id,
              package_id,
              customer_name,
              phone,
              email,
              package_name,
              travel_date,
              people,
              message,
              status,
              payment_method,
              transaction_id,
              payment_status,
              payment_submitted_at,
              created_at
            FROM bookings
            ORDER BY id DESC
            `
          )
          .all();


        return json({
          ok: true,
          bookings:
            result.results || []
        });


      } catch (error) {

        console.error(
          "ADMIN BOOKINGS ERROR:",
          error
        );

        return json(
          {
            ok: false,
            error:
              error?.message ||
              "Could not load bookings."
          },
          500
        );

      }

    }


    // =================================================
    // ADMIN UPDATE BOOKING
    // =================================================

    if (
      path === "/api/admin/bookings" &&
      method === "PATCH"
    ) {

      try {

        const body =
          await request.json();


        const bookingId =
          clean(
            body.booking_id,
            100
          );


        if (!bookingId) {

          return json(
            {
              ok: false,
              error:
                "Booking ID is required."
            },
            400
          );

        }


        const fields = [];

        const values = [];


        if (
          body.status !== undefined
        ) {

          fields.push(
            "status = ?"
          );

          values.push(
            clean(
              body.status,
              50
            )
          );

        }


        if (
          body.payment_status !== undefined
        ) {

          fields.push(
            "payment_status = ?"
          );

          values.push(
            clean(
              body.payment_status,
              50
            )
          );

        }


        if (
          body.payment_method !== undefined
        ) {

          fields.push(
            "payment_method = ?"
          );

          values.push(
            clean(
              body.payment_method,
              80
            )
          );

        }


        if (
          body.transaction_id !== undefined
        ) {

          fields.push(
            "transaction_id = ?"
          );

          values.push(
            clean(
              body.transaction_id,
              160
            )
          );

        }


        if (
          body.payment_submitted_at !== undefined
        ) {

          fields.push(
            "payment_submitted_at = ?"
          );

          values.push(
            clean(
              body.payment_submitted_at,
              60
            )
          );

        }


        if (
          fields.length === 0
        ) {

          return json(
            {
              ok: false,
              error:
                "No fields to update."
            },
            400
          );

        }


        values.push(
          bookingId
        );


        await env.DB.prepare(
          `
          UPDATE bookings
          SET ${fields.join(", ")}
          WHERE booking_id = ?
          `
        )
        .bind(...values)
        .run();


        return json({
          ok: true
        });


      } catch (error) {

        console.error(
          "UPDATE BOOKING ERROR:",
          error
        );

        return json(
          {
            ok: false,
            error:
              error?.message ||
              "Could not update booking."
          },
          500
        );

      }

    }


    // =================================================
    // PAYMENT SUBMISSION
    // =================================================

    if (
      path === "/api/payment/submit" &&
      method === "POST"
    ) {

      try {

        const body =
          await request.json();


        const bookingId =
          clean(
            body.booking_id,
            100
          );


        const paymentMethod =
          clean(
            body.payment_method,
            80
          );


        const transactionId =
          clean(
            body.transaction_id,
            160
          );


        if (
          !bookingId ||
          !paymentMethod ||
          !transactionId
        ) {

          return json(
            {
              ok: false,
              error:
                "Please complete all payment fields."
            },
            400
          );

        }


        const paymentSubmittedAt =
          new Date()
            .toISOString();


        await env.DB.prepare(
          `
          UPDATE bookings
          SET
            payment_method = ?,
            transaction_id = ?,
            payment_status = 'submitted',
            payment_submitted_at = ?
          WHERE booking_id = ?
          `
        )
        .bind(
          paymentMethod,
          transactionId,
          paymentSubmittedAt,
          bookingId
        )
        .run();


        return json({
          ok: true
        });


      } catch (error) {

        console.error(
          "PAYMENT SUBMIT ERROR:",
          error
        );

        return json(
          {
            ok: false,
            error:
              error?.message ||
              "Could not submit payment."
          },
          500
        );

      }

    }


    // =================================================
    // ADMIN RECEIPT
    // =================================================

    if (
      path === "/api/admin/receipt" &&
      method === "GET"
    ) {

      try {

        const bookingId =
          clean(
            url.searchParams.get(
              "booking"
            ),
            100
          );


        if (!bookingId) {

          return json(
            {
              ok: false,
              error:
                "Booking ID is required."
            },
            400
          );

        }


        const booking =
          await env.DB.prepare(
            `
            SELECT
              booking_id,
              customer_name,
              phone,
              email,
              package_name,
              travel_date,
              people,
              status,
              payment_method,
              transaction_id,
              payment_status,
              payment_submitted_at,
              created_at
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
              error:
                "Booking not found."
            },
            404
          );

        }


        if (
          booking.payment_status !==
            "paid" ||
          booking.status !==
            "confirmed"
        ) {

          return json(
            {
              ok: false,
              error:
                "Receipt is available only after payment is marked paid and booking is confirmed."
            },
            400
          );

        }


        const token =
          await createReceiptToken(
            env,
            bookingId
          );


        const receiptUrl =
          `${url.origin}/receipt.html?token=${encodeURIComponent(token)}`;


        return json({
          ok: true,
          receipt_url:
            receiptUrl
        });


      } catch (error) {

        console.error(
          "ADMIN RECEIPT ERROR:",
          error
        );

        return json(
          {
            ok: false,
            error:
              error?.message ||
              "Could not create receipt link."
          },
          500
        );

      }

    }


    // =================================================
    // SEND RECEIPT EMAIL
    // =================================================

    if (
      path === "/api/admin/send-receipt-email" &&
      method === "POST"
    ) {

      try {

        const body =
          await request.json();


        const bookingId =
          clean(
            body.booking_id,
            100
          );


        if (!bookingId) {

          return json(
            {
              ok: false,
              error:
                "Booking ID is required."
            },
            400
          );

        }


        const booking =
          await env.DB.prepare(
            `
            SELECT
              booking_id,
              customer_name,
              phone,
              email,
              package_name,
              travel_date,
              people,
              status,
              payment_method,
              transaction_id,
              payment_status,
              payment_submitted_at,
              created_at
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
              error:
                "Booking not found."
            },
            404
          );

        }


        if (!booking.email) {

          return json(
            {
              ok: false,
              error:
                "Customer email address is missing."
            },
            400
          );

        }


        if (
          booking.payment_status !==
            "paid" ||
          booking.status !==
            "confirmed"
        ) {

          return json(
            {
              ok: false,
              error:
                "Email receipt is available only after payment is marked paid and booking is confirmed."
            },
            400
          );

        }


        const token =
          await createReceiptToken(
            env,
            bookingId
          );


        const receiptUrl =
          `${url.origin}/receipt.html?token=${encodeURIComponent(token)}`;


        await sendReceiptEmail(
          env,
          booking,
          receiptUrl
        );


        return json({
          ok: true,
          message:
            "Receipt email sent successfully."
        });


      } catch (error) {

        console.error(
          "SEND RECEIPT EMAIL ERROR:",
          error
        );

        return json(
          {
            ok: false,
            error:
              error?.message ||
              "Could not send receipt email."
          },
          500
        );

      }

    }


    // =================================================
    // PUBLIC RECEIPT
    // =================================================

    if (
      path === "/api/receipt" &&
      method === "GET"
    ) {

      try {

        const token =
          url.searchParams.get(
            "token"
          );


        if (!token) {

          return json(
            {
              ok: false,
              error:
                "Receipt token is missing."
            },
            400
          );

        }


        const bookingId =
          await verifyReceiptToken(
            env,
            token
          );


        if (!bookingId) {

          return json(
            {
              ok: false,
              error:
                "Invalid or expired receipt link."
            },
            401
          );

        }


        const booking =
          await env.DB.prepare(
            `
            SELECT
              booking_id,
              customer_name,
              phone,
              email,
              package_name,
              travel_date,
              people,
              status,
              payment_method,
              transaction_id,
              payment_status,
              payment_submitted_at,
              created_at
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
              error:
                "Booking not found."
            },
            404
          );

        }


        if (
          booking.payment_status !==
            "paid" ||
          booking.status !==
            "confirmed"
        ) {

          return json(
            {
              ok: false,
              error:
                "Receipt is not available yet."
            },
            403
          );

        }


        return json({
          ok: true,
          booking
        });


      } catch (error) {

        console.error(
          "PUBLIC RECEIPT ERROR:",
          error
        );

        return json(
          {
            ok: false,
            error:
              error?.message ||
              "Could not load receipt."
          },
          500
        );

      }

    }


    // =================================================
    // ADMIN PACKAGE CREATE
    // =================================================

    if (
      path === "/api/admin/packages" &&
      method === "POST"
    ) {

      try {

        const body =
          await request.json();


        const name =
          clean(
            body.name,
            160
          );

        const category =
          clean(
            body.category,
            100
          );

        const price =
          clean(
            body.price,
            80
          );

        const oldPrice =
          clean(
            body.old_price ??
            body.oldPrice,
            80
          );

        const tag =
          clean(
            body.tag,
            80
          );

        const image =
          clean(
            body.image,
            1000
          );

        const description =
          clean(
            body.description ??
            body.desc,
            1000
          );


        if (!name) {

          return json(
            {
              ok: false,
              error:
                "Package name is required."
            },
            400
          );

        }


        await env.DB.prepare(
          `
          INSERT INTO packages
          (
            name,
            category,
            price,
            old_price,
            tag,
            image,
            description
          )
          VALUES
          (?, ?, ?, ?, ?, ?, ?)
          `
        )
        .bind(
          name,
          category,
          price,
          oldPrice,
          tag,
          image,
          description
        )
        .run();


        return json({
          ok: true
        });


      } catch (error) {

        console.error(
          "CREATE PACKAGE ERROR:",
          error
        );

        return json(
          {
            ok: false,
            error:
              error?.message ||
              "Could not create package."
          },
          500
        );

      }

    }


    // =================================================
    // ADMIN PACKAGE DELETE
    // =================================================

    if (
      path === "/api/admin/packages" &&
      method === "DELETE"
    ) {

      try {

        const id =
          Number(
            url.searchParams.get(
              "id"
            )
          );


        if (
          !Number.isFinite(id)
        ) {

          return json(
            {
              ok: false,
              error:
                "Package ID is required."
            },
            400
          );

        }


        await env.DB.prepare(
          `
          DELETE FROM packages
          WHERE id = ?
          `
        )
        .bind(id)
        .run();


        return json({
          ok: true
        });


      } catch (error) {

        console.error(
          "DELETE PACKAGE ERROR:",
          error
        );

        return json(
          {
            ok: false,
            error:
              error?.message ||
              "Could not delete package."
          },
          500
        );

      }

    }


    // =================================================
    // ADMIN GALLERY CREATE
    // =================================================

    if (
      path === "/api/admin/gallery" &&
      method === "POST"
    ) {

      try {

        const body =
          await request.json();


        const imageUrl =
          clean(
            body.image_url ||
            body.image,
            1000
          );


        const title =
          clean(
            body.title,
            200
          );


        if (!imageUrl) {

          return json(
            {
              ok: false,
              error:
                "Image URL is required."
            },
            400
          );

        }


        await env.DB.prepare(
          `
          INSERT INTO gallery
          (
            image_url,
            title,
            created_at
          )
          VALUES
          (?, ?, ?)
          `
        )
        .bind(
          imageUrl,
          title,
          new Date()
            .toISOString()
        )
        .run();


        return json({
          ok: true
        });


      } catch (error) {

        console.error(
          "CREATE GALLERY ERROR:",
          error
        );

        return json(
          {
            ok: false,
            error:
              error?.message ||
              "Could not add gallery image."
          },
          500
        );

      }

    }


    // =================================================
    // ADMIN GALLERY DELETE
    // =================================================

    if (
      path === "/api/admin/gallery" &&
      method === "DELETE"
    ) {

      try {

        const id =
          Number(
            url.searchParams.get(
              "id"
            )
          );


        if (
          !Number.isFinite(id)
        ) {

          return json(
            {
              ok: false,
              error:
                "Gallery ID is required."
            },
            400
          );

        }


        await env.DB.prepare(
          `
          DELETE FROM gallery
          WHERE id = ?
          `
        )
        .bind(id)
        .run();


        return json({
          ok: true
        });


      } catch (error) {

        console.error(
          "DELETE GALLERY ERROR:",
          error
        );

        return json(
          {
            ok: false,
            error:
              error?.message ||
              "Could not delete gallery image."
          },
          500
        );

      }

    }


    // =================================================
    // STATIC WEBSITE
    // =================================================

    if (env.ASSETS) {

      return env.ASSETS.fetch(
        request
      );

    }


    // =================================================
    // NOT FOUND
    // =================================================

    return new Response(
      "Not Found",
      {
        status: 404
      }
    );

  }

};
