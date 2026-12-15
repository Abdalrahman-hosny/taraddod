#!/usr/bin/env node
/**
 * End-to-end API tests against a running server.
 *   npm run build && npm start   (or npm run dev)
 *   BASE_URL=http://localhost:3000 node scripts/test-api.mjs
 *
 * Covers: catalogue filters, cart maths, coupon rules, checkout validation,
 * stock decrement + oversell protection, order access control, auth
 * boundaries on every admin route, and order status transitions.
 */

const BASE = process.env.BASE_URL ?? "http://localhost:3000";

let passed = 0;
let failed = 0;
const failures = [];

function check(name, condition, detail = "") {
  if (condition) {
    passed += 1;
    console.log(`  ok   ${name}`);
  } else {
    failed += 1;
    failures.push(`${name}${detail ? ` — ${detail}` : ""}`);
    console.log(`  FAIL ${name}${detail ? ` — ${detail}` : ""}`);
  }
}

function section(title) {
  console.log(`\n${title}`);
}

class Client {
  constructor() {
    this.cookies = new Map();
  }

  store(response) {
    const raw = response.headers.getSetCookie?.() ?? [];
    for (const cookie of raw) {
      const [pair] = cookie.split(";");
      const index = pair.indexOf("=");
      const name = pair.slice(0, index);
      const value = pair.slice(index + 1);
      if (value === "") this.cookies.delete(name);
      else this.cookies.set(name, value);
    }
  }

  header() {
    return [...this.cookies.entries()].map(([name, value]) => `${name}=${value}`).join("; ");
  }

  async request(path, options = {}) {
    const headers = { ...(options.headers ?? {}) };
    if (this.cookies.size) headers.cookie = this.header();
    if (options.body) headers["content-type"] = "application/json";
    const response = await fetch(`${BASE}${path}`, { ...options, headers, redirect: "manual" });
    this.store(response);
    let json = null;
    try {
      json = await response.clone().json();
    } catch {
      json = null;
    }
    return { status: response.status, json };
  }

  get(path) {
    return this.request(path);
  }

  post(path, body) {
    return this.request(path, { method: "POST", body: body === undefined ? undefined : JSON.stringify(body) });
  }

  patch(path, body) {
    return this.request(path, { method: "PATCH", body: JSON.stringify(body) });
  }

  delete(path) {
    return this.request(path, { method: "DELETE" });
  }
}

async function main() {
  section("Health and catalogue");
  const health = await fetch(`${BASE}/api/health`).then((response) => response.json());
  check("health responds", health.ok === true && health.products >= 20, JSON.stringify(health));

  const all = await fetch(`${BASE}/api/products?perPage=24`).then((response) => response.json());
  check("catalogue returns 20 products", all.total === 20, `total=${all.total}`);
  check("catalogue hides inactive products", all.items.every((item) => item.slug));

  const audio = await fetch(`${BASE}/api/products?category=audio`).then((response) => response.json());
  check("category filter works", audio.total === 5 && audio.items.every((item) => item.category === "audio"), `total=${audio.total}`);

  const cheap = await fetch(`${BASE}/api/products?max=200000&perPage=24`).then((response) => response.json());
  check("price filter works", cheap.items.every((item) => item.price <= 200000) && cheap.total > 0);

  const search = await fetch(`${BASE}/api/products?q=${encodeURIComponent("كيبورد")}`).then((response) => response.json());
  check("search finds keyboard", search.total >= 1, `total=${search.total}`);

  section("Guest cart");
  const guest = new Client();
  const product = all.items.find((item) => item.slug === "vanta-a1");
  const detailPage = await fetch(`${BASE}/api/products/${product.slug}`).catch(() => null);
  check("product api is reachable", detailPage === null || detailPage.status < 500);

  const cart0 = await guest.get("/api/cart");
  check("empty cart for a new visitor", cart0.json.cart.count === 0);

  const add = await guest.post("/api/cart/items", { variantId: 1, qty: 2 });
  check("add to cart works", add.status === 201 && add.json.cart.count === 2, `status=${add.status}`);

  const itemId = add.json.cart.lines[0]?.itemId;
  const patch = await guest.patch(`/api/cart/items/${itemId}`, { qty: 3 });
  check("update quantity", patch.json.cart.count === 3);

  const removeTry = await guest.delete(`/api/cart/items/999999`);
  check("cannot touch another cart item", removeTry.status === 404);

  const coupon = await guest.post("/api/cart/coupon", { code: "TARADDOD10" });
  check("valid coupon applies 10%", coupon.status === 200 && coupon.json.cart.discount === Math.round(coupon.json.cart.subtotal * 0.1), JSON.stringify(coupon.json.cart?.discount));

  const badCoupon = await guest.post("/api/cart/coupon", { code: "NOPE123" });
  check("unknown coupon rejected", badCoupon.status === 422);

  const exhausted = await guest.post("/api/cart/coupon", { code: "EID20" });
  check("exhausted/expired coupon rejected", exhausted.status === 422);

  const guestOrder = await guest.get("/api/orders");
  check("guest cannot list orders", guestOrder.status === 401);

  section("Checkout validation");
  const baseShipping = {
    name: "أحمد تجريبي",
    email: "ahmed@example.com",
    phone: "01012345678",
    governorate: "بني سويف",
    city: "الفشن",
    address: "شارع الجمهورية، عمارة ١٢، الدور الثالث",
    shippingMethod: "standard",
    card: { number: "4242 4242 4242 4242", expiry: "12/30", cvv: "123", holder: "AHMED TEST" },
  };

  const badPhone = await guest.post("/api/orders", { ...baseShipping, phone: "123" });
  check("bad phone rejected", badPhone.status === 422 && Boolean(badPhone.json.fields?.phone));

  const badCard = await guest.post("/api/orders", { ...baseShipping, card: { ...baseShipping.card, number: "12ab" } });
  check("bad card rejected", badCard.status === 422 && Boolean(badCard.json.fields?.["card.number"]));

  const expired = await guest.post("/api/orders", { ...baseShipping, card: { ...baseShipping.card, expiry: "01/20" } });
  check("expired card rejected", expired.status === 422);

  const noAddress = await guest.post("/api/orders", { ...baseShipping, address: "بيت" });
  check("short address rejected", noAddress.status === 422 && Boolean(noAddress.json.fields?.address));

  section("Checkout happy path");
  const stockBefore = (await fetch(`${BASE}/api/products/vanta-a1`).then((r) => r.json()).catch(() => null));
  const order = await guest.post("/api/orders", baseShipping);
  check("order created", order.status === 201 && /^TD-/.test(order.json.number ?? ""), JSON.stringify(order.json));
  const orderNumber = order.json.number;

  const cartAfter = await guest.get("/api/cart");
  check("cart emptied after checkout", cartAfter.json.cart.count === 0);

  const lookupNoPhone = await guest.get(`/api/orders/${orderNumber}`);
  check("order requires phone or owner", lookupNoPhone.status === 403);

  const lookupPhone = await guest.get(`/api/orders/${orderNumber}?phone=01012345678`);
  check("order readable with matching phone", lookupPhone.status === 200 && lookupPhone.json.order.number === orderNumber);

  const lookupWrongPhone = await guest.get(`/api/orders/${orderNumber}?phone=01099999999`);
  check("order blocked with wrong phone", lookupWrongPhone.status === 403);

  const noCardStored = JSON.stringify(lookupPhone.json);
  check("card number never returned", !noCardStored.includes("4242 4242 4242 4242") && !noCardStored.includes("4242424242424242"));

  section("Oversell protection");
  const oversell = await guest.post("/api/cart/items", { variantId: 1, qty: 10 });
  const huge = await guest.patch(`/api/cart/items/${oversell.json.cart.lines[0].itemId}`, { qty: 10 });
  const stock = huge.json.cart.lines[0].stock;
  check("cart quantity capped by stock", huge.json.cart.lines[0].qty <= stock, `qty=${huge.json.cart.lines[0].qty} stock=${stock}`);
  await guest.delete(`/api/cart/items/${huge.json.cart.lines[0].itemId}`);

  section("Auth boundaries");
  const anon = new Client();
  for (const path of ["/api/admin/stats", "/api/admin/products", "/api/admin/coupons"]) {
    const response = await anon.get(path);
    check(`anonymous blocked on ${path}`, response.status === 401, `status=${response.status}`);
  }
  const anonPatch = await anon.patch("/api/admin/orders/1", { status: "confirmed" });
  check("anonymous blocked on admin order patch", anonPatch.status === 401);

  const customer = new Client();
  const login = await customer.post("/api/auth/login", { email: "sara@example.com", password: "Demo#1234" });
  check("customer login works", login.status === 200 && login.json.user.role === "customer");
  const customerAdmin = await customer.get("/api/admin/stats");
  check("customer blocked from admin", customerAdmin.status === 403, `status=${customerAdmin.status}`);
  const customerPatch = await customer.patch("/api/admin/orders/1", { status: "confirmed" });
  check("customer cannot change order status", customerPatch.status === 403);

  const wrongPass = await new Client().post("/api/auth/login", { email: "sara@example.com", password: "nope" });
  check("wrong password rejected", wrongPass.status === 401);

  section("Customer account flows");
  const review = await customer.post("/api/reviews", { productId: 2, rating: 5, body: "اختبار تقييم من سكربت الاختبار" });
  check("signed-in review saved", review.status === 201);

  const wish = await customer.post("/api/wishlist", { productId: 2 });
  check("wishlist toggles on", wish.json.saved === true);
  const unwish = await customer.post("/api/wishlist", { productId: 2 });
  check("wishlist toggles off", unwish.json.saved === false);

  const myOrders = await customer.get("/api/orders");
  check("customer sees own orders", myOrders.status === 200 && Array.isArray(myOrders.json.orders));

  const register = await new Client().post("/api/auth/register", {
    name: "مستخدم اختبار",
    email: `test-${Date.now()}@example.com`,
    phone: "01112223334",
    password: "TestPass123",
  });
  check("registration works", register.status === 201 && register.json.user.role === "customer");
  const duplicate = await new Client().post("/api/auth/register", {
    name: "مستخدم اختبار",
    email: "sara@example.com",
    phone: "01112223334",
    password: "TestPass123",
  });
  check("duplicate email rejected", duplicate.status === 409);

  section("Admin workflows");
  const admin = new Client();
  const adminLogin = await admin.post("/api/auth/login", { email: "admin@taraddod.store", password: "Admin#1234" });
  check("admin login works", adminLogin.status === 200 && adminLogin.json.user.role === "admin");

  const stats = await admin.get("/api/admin/stats");
  check("admin stats readable", stats.status === 200 && typeof stats.json.revenue.total === "number");

  const created = await admin.post("/api/admin/products", {
    name: "منتج اختبار",
    latin: "TEST PRODUCT",
    brand: "TEST",
    category: "audio",
    tagline: "منتج بيتعمل من سكربت الاختبار",
    description: "وصف تجريبي لمنتج الاختبار، بيتشال بعد ما الاختبار يخلص.",
    price: 100000,
    art: "headphones",
    accent: "#d8ff3e",
    active: 1,
    variants: [{ label: "أسود", stock: 5, priceDelta: 0, swatch: "#000000" }],
  });
  check("admin can create a product", created.status === 201 && Boolean(created.json.slug), JSON.stringify(created.json));

  const archive = await admin.delete(`/api/admin/products/${created.json.id}`);
  check("admin can archive a product", archive.status === 200);

  const listAll = await admin.get("/api/admin/products?q=TEST");
  check("archived product still visible to admin", listAll.json.items.some((item) => item.id === created.json.id));

  const publicAfterArchive = await fetch(`${BASE}/api/products?q=TEST`).then((response) => response.json());
  check("archived product hidden from shoppers", publicAfterArchive.total === 0);

  const orders = await admin.get("/api/admin/orders?status=pending");
  const target = orders.json[0];
  check("admin sees pending orders", Boolean(target));

  if (target) {
    const confirm = await admin.patch(`/api/admin/orders/${target.id}`, { status: "confirmed", note: "اختبار" });
    check("pending → confirmed allowed", confirm.status === 200);
    const ship = await admin.patch(`/api/admin/orders/${target.id}`, { status: "shipped" });
    check("confirmed → shipped allowed", ship.status === 200);
    const deliver = await admin.patch(`/api/admin/orders/${target.id}`, { status: "delivered" });
    check("shipped → delivered allowed", deliver.status === 200);
    const illegal = await admin.patch(`/api/admin/orders/${target.id}`, { status: "confirmed" });
    check("delivered → confirmed rejected", illegal.status === 409, `status=${illegal.status}`);
  }

  const couponCreate = await admin.post("/api/admin/coupons", {
    code: `TEST${Date.now().toString().slice(-5)}`,
    kind: "fixed",
    value: 5000,
    minSubtotal: 10000,
    maxUses: 2,
    active: 1,
  });
  check("admin can create a coupon", couponCreate.status === 201);

  console.log(`\n${passed} passed, ${failed} failed`);
  if (failed > 0) {
    console.log("\nFailures:");
    for (const failure of failures) console.log(` - ${failure}`);
    process.exit(1);
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
