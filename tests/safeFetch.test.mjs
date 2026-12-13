import test from "node:test";
import assert from "node:assert/strict";
import { createSafeFetch, isPublicAddress } from "../lib/safeFetch.js";

test("blocks private, loopback, link-local, shared, multicast and reserved IPv4 ranges", () => {
  for (const address of [
    "0.1.2.3",
    "10.0.0.1",
    "100.64.0.1",
    "127.0.0.1",
    "169.254.169.254",
    "172.16.0.1",
    "192.0.0.8",
    "192.0.2.1",
    "192.88.99.1",
    "192.168.1.1",
    "198.18.0.1",
    "198.51.100.1",
    "203.0.113.1",
    "224.0.0.1",
    "240.0.0.1",
  ]) {
    assert.equal(isPublicAddress(address), false, `${address} must be blocked`);
  }
});

test("blocks non-global IPv6 and IPv4-mapped IPv6 addresses", () => {
  for (const address of [
    "::",
    "::1",
    "fc00::1",
    "fe80::1",
    "ff02::1",
    "2001:db8::1",
    "2001:2::1",
    "2002:c000:0201::1",
    "::ffff:127.0.0.1",
    "::ffff:7f00:1",
  ]) {
    assert.equal(isPublicAddress(address), false, `${address} must be blocked`);
  }
  assert.equal(isPublicAddress("2606:4700:4700::1111"), true);
});

test("blocks a redirect whose destination resolves to loopback", async () => {
  const safeFetch = createSafeFetch({
    resolveAddress: async (hostname) => ({
      address: hostname === "redirect.test" ? "93.184.216.34" : "127.0.0.1",
      family: 4,
    }),
    request: async () => new Response(null, { status: 302, headers: { location: "http://localhost/admin" } }),
  });

  await assert.rejects(safeFetch("http://redirect.test"), { code: "REDIRECT_BLOCKED" });
});

test("fetches a public URL through the validated, pinned address", async () => {
  let requestedAddress;
  const safeFetch = createSafeFetch({
    resolveAddress: async () => ({ address: "93.184.216.34", family: 4 }),
    request: async (url, address) => {
      requestedAddress = address;
      return new Response("public response", { status: 200 });
    },
  });

  const response = await safeFetch("https://public.test/page");
  assert.equal(await response.text(), "public response");
  assert.deepEqual(requestedAddress, { address: "93.184.216.34", family: 4 });
  assert.equal(response.url, "https://public.test/page");
});
