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
          "application/json;charset=UTF-8",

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

  const cleanSecret =
    String(secret || "").trim();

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

  return Array
    .from(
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
    a.length !== b.length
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
// CREATE ADMIN SESSION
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
    String(email || "")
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
// VERIFY ADMIN TOKEN
// =====================================================
//
// IMPORTANT:
// Email addresses can contain dots.
//
// LAST part       = signature
// SECOND LAST     = timestamp
// EVERYTHING else = email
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
// GET BEARER TOKEN
// =====================================================

function getBearerToken(
  request
) {

  const authorization =
    request.headers.get(
      "Authorization"
    );

  if (
    !authorization
  ) {

    return null;

  }

  if (
    !authorization.startsWith(
      "Bearer "
    )
  ) {

    return null;

  }

  return authorization
    .slice(7)
    .trim();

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
      "Cookie"
    );

  if (
    !cookieHeader
  ) {

    return null;

  }

  const cookies =
    cookieHeader
      .split(";")
      .map(
        item => item.trim()
      );

  for (
    const cookie of cookies
  ) {

    const index =
      cookie.indexOf("=");

    if (
      index === -1
    ) {

      continue;

    }

    const key =
      cookie
        .slice(0, index)
        .trim();

    const value =
      cookie
        .slice(index + 1)
        .trim();

    if (
      key === name
    ) {

      return decodeURIComponent(
        value
      );

    }

  }

  return null;

}


// =====================================================
// VERIFY ADMIN SESSION
// =====================================================

async function verifySession(
  request,
  env
) {

  const bearerToken =
    getBearerToken(
      request
    );

  if (
    bearerToken
  ) {

    if (
      await verifyToken(
        bearerToken,
        env
      )
    ) {

      return true;

    }

  }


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

}


// =====================================================
// UNAUTHORIZED
// =====================================================

function unauthorized() {

  return json(
    {
      ok: false,
      success: false,
      error: "Unauthorized"
    },
    401
  );

}


// =====================================================
// RECEIPT TOKEN
// =====================================================

async function createReceiptToken(
  env,
  bookingId
) {

  const timestamp =
    Math.floor(
      Date.now() / 1000
    );

  const payload =
    `${bookingId}.${timestamp}`;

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

    const timestamp =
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
      !Number.isFinite(timestamp) ||
      !signature
    ) {

      return null;

    }

    const now =
      Math.floor(
        Date.now() / 1000
      );

    if (
      timestamp >
      now + 60
    ) {

      return null;

    }

    if (
      now - timestamp >
      RECEIPT_SECONDS
    ) {

      return null;

    }

    const payload =
      `${bookingId}.${timestamp}`;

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
// HTML ESCAPE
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
      request.method;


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
          )
            .trim()
            .toLowerCase();

        const password =
          String(
            body.password || ""
          );

        const adminEmail =
          String(
            env.ADMIN_EMAIL || ""
          )
            .trim()
            .toLowerCase();

        const adminPassword =
          String(
            env.ADMIN_PASSWORD || ""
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
          email !== adminEmail ||
          password !== adminPassword
        ) {

          return json(
            {
              ok: false,
              success: false,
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
            success: true,
            token
          },
          200,
          {
            "Set-Cookie":
              [
                "rhs_admin_session=" +
                  encodeURIComponent(
                    token
                  ),

                "Path=/",

                `Max-Age=${SESSION_SECONDS}`,

                "HttpOnly",

                "Secure",

                "SameSite=Lax"
              ].join("; ")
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
            "rhs_admin_session=; Path=/; Max-Age=0; HttpOnly; Secure; SameSite=Lax"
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

      const authenticated =
        await verifySession(
          request,
          env
        );

      if (
        !authenticated
      ) {

        return unauthorized();

      }

      return json(
        {
          ok: true,
          success: true,
          authenticated: true
        }
      );

    }


    // =================================================
    // PROTECT ADMIN ROUTES
    // =================================================

    if (
      path.startsWith(
        "/api/admin/"
      )
    ) {

      const authenticated =
        await verifySession(
          request,
          env
        );

      if (
        !authenticated
      ) {

        return unauthorized();

      }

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
            body.package_id || ""
          ).trim();

        const packageName =
          String(
            body.package_name || ""
          ).trim();

        const customerName =
          String(
            body.customer_name || ""
          ).trim();

        const phone =
          String(
            body.phone || ""
          ).trim();

        const travelDate =
          String(
            body.travel_date || ""
          ).trim();

        const people =
          Number(
            body.people || 0
          );

        const email =
          String(
            body.email || ""
          ).trim();

        const message =
          String(
            body.message || ""
          ).trim();


        if (
          !packageId ||
          !packageName ||
          !customerName ||
          !phone ||
          !travelDate ||
          !people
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


        const bookingId =
          "RHS-" +
          Date.now() +
          "-" +
          Math.random()
            .toString(36)
            .slice(2, 7)
            .toUpperCase();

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
              payment_submitted_at
            )
            VALUES
            (?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending', ?, '', '', 'unpaid', '')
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
            email,
            message,
            createdAt
          )
          .run();


        return json(
          {
            ok: true,
            success: true,
            booking_id:
              bookingId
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
              "Booking failed."
          },
          500
        );

      }

    }


    // =================================================
    // GET PACKAGES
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
    // GET GALLERY
    // =================================================
    //
    // IMPORTANT:
    // Return BOTH old database field names
    // and the frontend-friendly names.
    //
    // Database:
    // image / caption
    //
    // Frontend:
    // image_url / title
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
                caption AS title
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
    // ADMIN BOOKINGS
    // =================================================

    if (
      path ===
        "/api/admin/bookings"
    ) {

      if (
        method === "GET"
      ) {

        try {

          const result =
            await env.DB
              .prepare(
                `
                SELECT *
                FROM bookings
                ORDER BY id DESC
                `
              )
              .all();

          return json(
            {
              ok: true,
              success: true,
              bookings:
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
                "Could not load bookings."
            },
            500
          );

        }

      }


      if (
        method === "PATCH"
      ) {

        try {

          const body =
            await request.json();

          const bookingId =
            String(
              body.booking_id || ""
            ).trim();

          if (
            !bookingId
          ) {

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


          const updates = [];
          const values = [];


          if (
            body.status !== undefined
          ) {

            updates.push(
              "status = ?"
            );

            values.push(
              String(
                body.status
              ).trim()
            );

          }


          if (
            body.payment_method !== undefined
          ) {

            updates.push(
              "payment_method = ?"
            );

            values.push(
              String(
                body.payment_method
              ).trim()
            );

          }


          if (
            body.transaction_id !== undefined
          ) {

            updates.push(
              "transaction_id = ?"
            );

            values.push(
              String(
                body.transaction_id
              ).trim()
            );

          }


          if (
            body.payment_status !== undefined
          ) {

            updates.push(
              "payment_status = ?"
            );

            values.push(
              String(
                body.payment_status
              ).trim()
            );

          }


          if (
            body.payment_submitted_at !== undefined
          ) {

            updates.push(
              "payment_submitted_at = ?"
            );

            values.push(
              String(
                body.payment_submitted_at
              ).trim()
            );

          }


          if (
            updates.length === 0
          ) {

            return json(
              {
                ok: false,
                success: false,
                error:
                  "Nothing to update."
              },
              400
            );

          }


          values.push(
            bookingId
          );


          await env.DB
            .prepare(
              `
              UPDATE bookings
              SET ${updates.join(", ")}
              WHERE booking_id = ?
              `
            )
            .bind(
              ...values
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
                "Could not update booking."
            },
            500
          );

        }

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
            body.booking_id || ""
          ).trim();

        const paymentMethod =
          String(
            body.payment_method || ""
          ).trim();

        const transactionId =
          String(
            body.transaction_id || ""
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


        const submittedAt =
          new Date()
            .toISOString();


        const result =
          await env.DB
            .prepare(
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
              submittedAt,
              bookingId
            )
            .run();


        if (
          !result.meta ||
          result.meta.changes === 0
        ) {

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
              "Payment submission failed."
          },
          500
        );

      }

    }


    // =================================================
    // ADMIN RECEIPT
    // =================================================

    if (
      path ===
        "/api/admin/receipt" &&
      method === "GET"
    ) {

      try {

        const bookingId =
          url.searchParams.get(
            "booking_id"
          );


        if (
          !bookingId
        ) {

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
              SELECT *
              FROM bookings
              WHERE booking_id = ?
              LIMIT 1
              `
            )
            .bind(
              bookingId
            )
            .first();


        if (
          !booking
        ) {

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
                "Receipt is only available after confirmation and payment."
            },
            403
          );

        }


        const receiptToken =
          await createReceiptToken(
            env,
            booking.booking_id
          );


        const receiptUrl =
          `${url.origin}/receipt.html?token=${encodeURIComponent(receiptToken)}`;


        return json(
          {
            ok: true,
            success: true,
            booking,
            receipt_url:
              receiptUrl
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


    // =================================================
    // SEND RECEIPT EMAIL
    // =================================================

    if (
      path ===
        "/api/admin/send-receipt-email" &&
      method === "POST"
    ) {

      try {

        const body =
          await request.json();

        const bookingId =
          String(
            body.booking_id || ""
          ).trim();


        if (
          !bookingId
        ) {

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
              SELECT *
              FROM bookings
              WHERE booking_id = ?
              LIMIT 1
              `
            )
            .bind(
              bookingId
            )
            .first();


        if (
          !booking
        ) {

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
          !booking.email
        ) {

          return json(
            {
              ok: false,
              success: false,
              error:
                "Customer email is missing."
            },
            400
          );

        }


        if (
          booking.status !==
            "confirmed"
        ) {

          return json(
            {
              ok: false,
              success: false,
              error:
                "Booking must be confirmed first."
            },
            400
          );

        }


        if (
          booking.payment_status !==
            "paid"
        ) {

          return json(
            {
              ok: false,
              success: false,
              error:
                "Payment must be marked paid first."
            },
            400
          );

        }


        const receiptToken =
          await createReceiptToken(
            env,
            booking.booking_id
          );


        const receiptUrl =
          `${url.origin}/receipt.html?token=${encodeURIComponent(receiptToken)}`;


        const apiKey =
          String(
            env.BREVO_API_KEY || ""
          ).trim();


        if (
          !apiKey
        ) {

          return json(
            {
              ok: false,
              success: false,
              error:
                "BREVO_API_KEY is not configured."
            },
            500
          );

        }


        if (
          apiKey.includes("\n") ||
          apiKey.includes("\r")
        ) {

          return json(
            {
              ok: false,
              success: false,
              error:
                "BREVO_API_KEY contains an invalid line break. Please recreate the Brevo API key."
            },
            500
          );

        }


        const emailPayload = {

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
                booking.customer_name
            }
          ],

          subject:
            `RHS TOUR AND TRAVELS - Payment Receipt ${booking.booking_id}`,

          htmlContent:
            `
            <div style="
              font-family:Arial,sans-serif;
              max-width:650px;
              margin:auto;
              padding:25px;
              background:#f7f7f7;
            ">

              <div style="
                background:#0f766e;
                color:white;
                padding:25px;
                border-radius:12px 12px 0 0;
                text-align:center;
              ">

                <h1 style="
                  margin:0;
                  font-size:28px;
                ">
                  RHS TOUR AND TRAVELS
                </h1>

                <p>
                  Official Payment Receipt
                </p>

              </div>


              <div style="
                background:white;
                padding:25px;
                border-radius:0 0 12px 12px;
              ">

                <h2>
                  Payment Confirmed
                </h2>

                <p>
                  Dear
                  <strong>
                    ${escapeHtml(
                      booking.customer_name
                    )}
                  </strong>,
                </p>

                <p>
                  Your booking payment has been
                  confirmed successfully.
                </p>


                <table style="
                  width:100%;
                  border-collapse:collapse;
                ">

                  <tr>
                    <td style="
                      padding:10px;
                      border-bottom:1px solid #ddd;
                    ">
                      Booking ID
                    </td>

                    <td style="
                      padding:10px;
                      border-bottom:1px solid #ddd;
                      font-weight:bold;
                    ">
                      ${escapeHtml(
                        booking.booking_id
                      )}
                    </td>
                  </tr>


                  <tr>
                    <td style="
                      padding:10px;
                      border-bottom:1px solid #ddd;
                    ">
                      Package
                    </td>

                    <td style="
                      padding:10px;
                      border-bottom:1px solid #ddd;
                    ">
                      ${escapeHtml(
                        booking.package_name
                      )}
                    </td>
                  </tr>


                  <tr>
                    <td style="
                      padding:10px;
                      border-bottom:1px solid #ddd;
                    ">
                      Customer
                    </td>

                    <td style="
                      padding:10px;
                      border-bottom:1px solid #ddd;
                    ">
                      ${escapeHtml(
                        booking.customer_name
                      )}
                    </td>
                  </tr>


                  <tr>
                    <td style="
                      padding:10px;
                      border-bottom:1px solid #ddd;
                    ">
                      Payment Method
                    </td>

                    <td style="
                      padding:10px;
                      border-bottom:1px solid #ddd;
                    ">
                      ${escapeHtml(
                        booking.payment_method
                      )}
                    </td>
                  </tr>


                  <tr>
                    <td style="
                      padding:10px;
                      border-bottom:1px solid #ddd;
                    ">
                      Transaction ID
                    </td>

                    <td style="
                      padding:10px;
                      border-bottom:1px solid #ddd;
                    ">
                      ${escapeHtml(
                        booking.transaction_id
                      )}
                    </td>
                  </tr>

                </table>


                <div style="
                  text-align:center;
                  margin:30px 0;
                ">

                  <a
                    href="${receiptUrl}"
                    style="
                      display:inline-block;
                      background:#0f766e;
                      color:white;
                      padding:14px 24px;
                      border-radius:8px;
                      text-decoration:none;
                      font-weight:bold;
                    "
                  >
                    View Your Receipt
                  </a>

                </div>


                <p style="
                  color:#666;
                  font-size:13px;
                ">
                  This receipt link is valid for one year.
                </p>


                <p>
                  Thank you for choosing
                  <strong>
                    RHS TOUR AND TRAVELS
                  </strong>.
                </p>

              </div>

            </div>
            `
        };


        const response =
          await fetch(
            "https://api.brevo.com/v3/smtp/email",
            {
              method: "POST",

              headers: {
                "accept":
                  "application/json",

                "api-key":
                  apiKey,

                "content-type":
                  "application/json"
              },

              body:
                JSON.stringify(
                  emailPayload
                )
            }
          );


        const result =
          await response
            .json()
            .catch(
              () => ({})
            );


        if (
          !response.ok
        ) {

          return json(
            {
              ok: false,
              success: false,
              error:
                result?.message ||
                "Brevo email sending failed."
            },
            500
          );

        }


        return json(
          {
            ok: true,
            success: true,
            messageId:
              result?.messageId ||
              null,
            receipt_url:
              receiptUrl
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
              "Email sending failed."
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

        const token =
          url.searchParams.get(
            "token"
          );


        const bookingId =
          await verifyReceiptToken(
            env,
            token
          );


        if (
          !bookingId
        ) {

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


        const booking =
          await env.DB
            .prepare(
              `
              SELECT *
              FROM bookings
              WHERE booking_id = ?
              LIMIT 1
              `
            )
            .bind(
              bookingId
            )
            .first();


        if (
          !booking
        ) {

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
                "Receipt is not available."
            },
            403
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
              "Could not load receipt."
          },
          500
        );

      }

    }


    // =================================================
    // ADMIN CREATE / UPDATE PACKAGE
    // =================================================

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

        const price =
          body.price === "" ||
          body.price === null ||
          body.price === undefined
            ? null
            : Number(
                body.price
              );

        const oldPrice =
          body.old_price === "" ||
          body.old_price === null ||
          body.old_price === undefined
            ? null
            : Number(
                body.old_price
              );

        const tag =
          String(
            body.tag || ""
          ).trim();

        const priceLabel =
          String(
            body.price_label ||
            "From"
          ).trim();

        const image =
          String(
            body.image || ""
          ).trim();

        const description =
          String(
            body.description || ""
          ).trim();

        const active =
          body.active === undefined
            ? 1
            : Number(
                body.active
              );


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
              created_at
            )
            VALUES
            (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)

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
              active = excluded.active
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


    // =================================================
    // DELETE PACKAGE
    // =================================================

    if (
      path ===
        "/api/admin/packages" &&
      method === "DELETE"
    ) {

      try {

        const body =
          await request.json();

        const id =
          String(
            body.id || ""
          ).trim();


        if (
          !id
        ) {

          return json(
            {
              ok: false,
              success: false,
              error:
                "Package ID is required."
            },
            400
          );

        }


        await env.DB
          .prepare(
            `
            DELETE FROM packages
            WHERE id = ?
            `
          )
          .bind(
            id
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


    // =================================================
    // ADMIN GALLERY
    // =================================================

    if (
      path ===
        "/api/admin/gallery" &&
      method === "POST"
    ) {

      try {

        const body =
          await request.json();

        // =================================================
        // GALLERY COMPATIBILITY FIX
        // =================================================
        // Admin frontend may send:
        // image_url / title
        //
        // Older code may send:
        // image / caption
        //
        // Support BOTH so nothing else breaks.
        // =================================================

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


        if (
          !image
        ) {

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


        await env.DB
          .prepare(
            `
            INSERT INTO gallery
            (
              image,
              caption
            )
            VALUES
            (?, ?)
            `
          )
          .bind(
            image,
            caption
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


    // =================================================
    // DELETE GALLERY
    // =================================================

    if (
      path ===
        "/api/admin/gallery" &&
      method === "DELETE"
    ) {

      try {

        const body =
          await request.json();

        const id =
          Number(
            body.id
          );


        if (
          !Number.isFinite(id)
        ) {

          return json(
            {
              ok: false,
              success: false,
              error:
                "Gallery ID is required."
            },
            400
          );

        }


        await env.DB
          .prepare(
            `
            DELETE FROM gallery
            WHERE id = ?
            `
          )
          .bind(
            id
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


    // =================================================
    // STATIC ASSETS
    // =================================================

    if (
      env.ASSETS
    ) {

      return env.ASSETS.fetch(
        request
      );

    }


    return new Response(
      "Not Found",
      {
        status: 404
      }
    );

  }

};
