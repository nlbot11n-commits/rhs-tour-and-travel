const encoder = new TextEncoder();

const SESSION_SECONDS = 8 * 60 * 60;


// =========================
// JSON RESPONSE
// =========================

function json(data, status=200, headers={}) {
  return new Response(
    JSON.stringify(data),
    {
      status,
      headers:{
        "content-type":"application/json; charset=utf-8",
        "cache-control":"no-store",
        ...headers
      }
    }
  );
}


// =========================
// READ COOKIE
// =========================

function cookie(request,name) {
  const raw=request.headers.get("Cookie")||"";

  const part=raw
    .split(";")
    .map(x=>x.trim())
    .find(x=>x.startsWith(name+"="));

  return part
    ? decodeURIComponent(part.slice(name.length+1))
    : "";
}


// =========================
// BASE64URL
// =========================

function b64(bytes) {
  let s="";

  for(const b of new Uint8Array(bytes)) {
    s+=String.fromCharCode(b);
  }

  return btoa(s)
    .replace(/=/g,"")
    .replace(/\+/g,"-")
    .replace(/\//g,"_");
}


// =========================
// SIGN SESSION
// =========================

async function sign(value,secret) {

  const key=await crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    {
      name:"HMAC",
      hash:"SHA-256"
    },
    false,
    ["sign"]
  );

  return b64(
    await crypto.subtle.sign(
      "HMAC",
      key,
      encoder.encode(value)
    )
  );
}


// =========================
// CREATE SESSION TOKEN
// =========================

async function makeToken(env) {

  const payload=b64(
    encoder.encode(
      JSON.stringify({
        email:env.ADMIN_EMAIL,
        exp:Math.floor(Date.now()/1000)+SESSION_SECONDS
      })
    )
  );

  return payload+"."+await sign(
    payload,
    env.SESSION_SECRET
  );
}


// =========================
// CHECK ADMIN SESSION
// =========================

async function validSession(request,env) {

  if(!env.SESSION_SECRET) {
    return false;
  }

  const token=cookie(
    request,
    "rhs_admin"
  );

  const [payload,sig,...rest]=token.split(".");

  if(
    !payload||
    !sig||
    rest.length
  ) {
    return false;
  }

  const expected=await sign(
    payload,
    env.SESSION_SECRET
  );

  if(sig.length!==expected.length) {
    return false;
  }

  let diff=0;

  for(
    let i=0;
    i<sig.length;
    i++
  ) {
    diff|=sig.charCodeAt(i)^expected.charCodeAt(i);
  }

  if(diff) {
    return false;
  }

  try {

    const p=JSON.parse(
      atob(
        payload
          .replace(/-/g,"+")
          .replace(/_/g,"/")
      )
    );

    return (
      p.email===env.ADMIN_EMAIL &&
      p.exp>Math.floor(Date.now()/1000)
    );

  } catch {

    return false;

  }
}


// =========================
// SESSION COOKIE
// =========================

function sessionCookie(
  value,
  maxAge=SESSION_SECONDS
) {

  return `rhs_admin=${encodeURIComponent(value)}; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=${maxAge}`;

}


// =========================
// READ JSON BODY
// =========================

async function body(request) {

  try {

    return await request.json();

  } catch {

    return null;

  }

}


// =========================
// CLEAN INPUT
// =========================

function clean(v,max=300) {

  return typeof v==="string"
    ? v.trim().slice(0,max)
    : "";

}


// =====================================================
// API HANDLER
// =====================================================

async function handleApi(request,env) {

  const url=new URL(request.url);

  const path=url.pathname;

  const method=request.method;


  // ===================================================
  // PUBLIC: CREATE BOOKING
  // ===================================================

  if(
    path==="/api/bookings" &&
    method==="POST"
  ) {

    const b=await body(request);

    if(!b) {

      return json({
        error:"Invalid request."
      },400);

    }

    const packageId=clean(
      b.packageId,
      60
    );

    const packageName=clean(
      b.packageName,
      120
    );

    const name=clean(
      b.name,
      120
    );

    const phone=clean(
      b.phone,
      30
    );

    const date=clean(
      b.date,
      10
    );

    const email=clean(
      b.email,
      160
    );

    const message=clean(
      b.message,
      1000
    );

    const people=Number(
      b.people
    );


    if(
      !packageId||
      !packageName||
      !name||
      !phone||
      !/^\d{4}-\d{2}-\d{2}$/.test(date)||
      !Number.isInteger(people)||
      people<1||
      people>50||
      email.length>160
    ) {

      return json({
        error:"Please check the booking details."
      },400);

    }


    const bookingId=
      "RHS-"+
      crypto.randomUUID()
        .slice(0,8)
        .toUpperCase();


    await env.DB.prepare(
      "INSERT INTO bookings (booking_id,package_id,package_name,customer_name,phone,travel_date,people,email,message,status,created_at) VALUES (?,?,?,?,?,?,?,?,?,'pending',?)"
    )
    .bind(
      bookingId,
      packageId,
      packageName,
      name,
      phone,
      date,
      people,
      email||null,
      message||null,
      new Date().toISOString()
    )
    .run();


    return json(
      {
        ok:true,
        bookingId
      },
      201
    );

  }


  // ===================================================
  // ADMIN LOGIN
  // ===================================================

  if(
    path==="/api/admin/login" &&
    method==="POST"
  ) {

    const b=await body(request);


    if(
      !env.ADMIN_EMAIL||
      !env.ADMIN_PASSWORD||
      !env.SESSION_SECRET
    ) {

      return json({
        error:"Admin secrets are not configured yet."
      },503);

    }


    if(
      !b||
      clean(b.email,160).toLowerCase() !==
        env.ADMIN_EMAIL.toLowerCase()||
      typeof b.password!=="string"||
      b.password!==env.ADMIN_PASSWORD
    ) {

      return json({
        error:"Email or password is incorrect."
      },401);

    }


    const token=await makeToken(env);


    return json(
      {ok:true},
      200,
      {
        "set-cookie":
          sessionCookie(token)
      }
    );

  }


  // ===================================================
  // ADMIN SESSION CHECK
  // ===================================================

  if(
    path==="/api/admin/me" &&
    method==="GET"
  ) {

    return await validSession(
      request,
      env
    )
      ? json({ok:true})
      : json({
          error:"Please sign in."
        },401);

  }


  // ===================================================
  // ADMIN LOGOUT
  // ===================================================

  if(
    path==="/api/admin/logout" &&
    method==="POST"
  ) {

    return json(
      {ok:true},
      200,
      {
        "set-cookie":
          sessionCookie("",0)
      }
    );

  }


  // ===================================================
  // PUBLIC: GET ACTIVE PACKAGES
  // ===================================================

  if(
    path==="/api/packages" &&
    method==="GET"
  ) {

    const {results=[]}=await env.DB.prepare(
      "SELECT id,name,category,price,old_price,tag,image,description,price_label FROM packages WHERE active=1 ORDER BY created_at DESC"
    ).all();


    return json({
      packages:results
    });

  }


  // ===================================================
  // PUBLIC: GET GALLERY
  // ===================================================

  if
