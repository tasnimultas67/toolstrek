"use client";

import React, { useMemo, useState } from "react";
import { Clipboard, Network, Scissors } from "lucide-react";
import { toast } from "sonner";
import ToolPageShell from "../ToolPageShell";

function ToolHeader({ icon: Icon, eyebrow, title, description }) {
  return (
    <header className="tt-studio-hero">
      <div className="tt-studio-mark" aria-hidden="true">
        <Icon size={24} strokeWidth={1.8} />
      </div>
      <div className="tt-studio-copy">
        <p className="tt-eyebrow">{eyebrow}</p>
        <h1>{title}</h1>
        <p>{description}</p>
      </div>
    </header>
  );
}

function ToolCard({ children, className = "", ...props }) {
  return (
    <section className={`tt-card ${className}`} {...props}>
      {children}
    </section>
  );
}

function ToolHeading({ title, description, action }) {
  return (
    <div className="tt-card-heading">
      <div>
        <h2>{title}</h2>
        {description ? <p>{description}</p> : null}
      </div>
      {action}
    </div>
  );
}

function ToolLabel({ children, htmlFor, hint }) {
  return (
    <label className="tt-label" htmlFor={htmlFor}>
      <span>{children}</span>
      {hint ? <small>{hint}</small> : null}
    </label>
  );
}

function ToolButton({
  children,
  variant = "primary",
  className = "",
  ...props
}) {
  return (
    <button
      className={`tt-button tt-button-${variant} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}

function ToolStat({ label, value, detail }) {
  return (
    <div className="tt-stat">
      <span>{label}</span>
      <strong>{value}</strong>
      {detail ? <small>{detail}</small> : null}
    </div>
  );
}

function ToolCallout({ tone = "info", children }) {
  return <div className={`tt-callout tt-callout-${tone}`}>{children}</div>;
}

const IPV4_MAX = (1n << 32n) - 1n;

function parseIPv4(text) {
  const parts = text.split(".");
  if (
    parts.length !== 4 ||
    parts.some((part) => !/^\d{1,3}$/.test(part) || Number(part) > 255)
  )
    throw new Error("Enter four IPv4 octets from 0 to 255.");
  return parts.reduce((total, part) => (total << 8n) + BigInt(part), 0n);
}

function formatIPv4(value) {
  return [24n, 16n, 8n, 0n]
    .map((shift) => Number((value >> shift) & 255n))
    .join(".");
}

function parseIPv6(text) {
  let address = text.toLowerCase().split("%")[0];
  if (!address.includes(":")) throw new Error("Enter a valid IPv6 address.");
  const embedded = address.match(/(?:^|:)(\d{1,3}(?:\.\d{1,3}){3})$/);
  if (embedded) {
    const v4 = parseIPv4(embedded[1]);
    const tail = `${Number((v4 >> 16n) & 65535n).toString(16)}:${Number(v4 & 65535n).toString(16)}`;
    address = address.replace(embedded[1], tail);
  }
  if ((address.match(/::/g) || []).length > 1)
    throw new Error("An IPv6 address may contain :: only once.");
  const compressed = address.includes("::");
  const [leftText, rightText = ""] = address.split("::");
  const left = leftText ? leftText.split(":") : [];
  const right = rightText ? rightText.split(":") : [];
  const groups = compressed
    ? [
        ...left,
        ...Array(Math.max(0, 8 - left.length - right.length)).fill("0"),
        ...right,
      ]
    : address.split(":");
  if (
    groups.length !== 8 ||
    groups.some((group) => !/^[\da-f]{1,4}$/.test(group))
  )
    throw new Error(
      "Enter a valid eight-group IPv6 address (zero compression with :: is supported).",
    );
  return groups.reduce(
    (total, group) => (total << 16n) + BigInt(`0x${group}`),
    0n,
  );
}

function formatIPv6(value) {
  const groups = Array.from({ length: 8 }, (_, index) =>
    Number((value >> BigInt((7 - index) * 16)) & 65535n).toString(16),
  );
  let bestStart = -1;
  let bestLength = 1;
  for (let index = 0; index < 8; ) {
    if (groups[index] !== "0") {
      index += 1;
      continue;
    }
    let end = index;
    while (end < 8 && groups[end] === "0") end += 1;
    if (end - index > bestLength) {
      bestStart = index;
      bestLength = end - index;
    }
    index = end;
  }
  if (bestStart < 0) return groups.join(":");
  const before = groups.slice(0, bestStart).join(":");
  const after = groups.slice(bestStart + bestLength).join(":");
  return `${before}::${after}`;
}

function parseNetwork(text) {
  const trimmed = text.trim();
  if (!trimmed)
    throw new Error("Enter an IP address and optional CIDR prefix.");
  const slash = trimmed.lastIndexOf("/");
  const addressText = slash >= 0 ? trimmed.slice(0, slash) : trimmed;
  const ipVersion = addressText.includes(":") ? 6 : 4;
  const bits = ipVersion === 4 ? 32 : 128;
  const address =
    ipVersion === 4 ? parseIPv4(addressText) : parseIPv6(addressText);
  const prefix = slash >= 0 ? Number(trimmed.slice(slash + 1)) : bits;
  if (!Number.isInteger(prefix) || prefix < 0 || prefix > bits)
    throw new Error(`Prefix must be between 0 and ${bits}.`);
  const hostBits = bits - prefix;
  const size = 1n << BigInt(hostBits);
  const network = (address / size) * size;
  const last = network + size - 1n;
  return {
    ipVersion,
    bits,
    prefix,
    address,
    network,
    last,
    size,
    hostBits,
    format: ipVersion === 4 ? formatIPv4 : formatIPv6,
  };
}

function prefixMask(prefix, bits) {
  return prefix === 0
    ? 0n
    : ((1n << BigInt(prefix)) - 1n) << BigInt(bits - prefix);
}

function displayCount(value) {
  if (value <= BigInt(Number.MAX_SAFE_INTEGER))
    return value.toLocaleString("en-US");
  return value.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}

function bitsView(network) {
  const { ipVersion, address, prefix, bits } = network;
  let raw;
  if (ipVersion === 4)
    raw = [24n, 16n, 8n, 0n]
      .map((shift) =>
        Number((address >> shift) & 255n)
          .toString(2)
          .padStart(8, "0"),
      )
      .join(" ");
  else
    raw = Array.from({ length: 8 }, (_, index) =>
      Number((address >> BigInt((7 - index) * 16)) & 65535n)
        .toString(2)
        .padStart(16, "0"),
    ).join(" ");
  const bitsOnly = raw.replaceAll(" ", "");
  return {
    networkBits: bitsOnly.slice(0, prefix),
    hostBits: bitsOnly.slice(prefix),
    raw,
    octets: ipVersion === 4 ? 8 : 16,
  };
}

function planVlsm(network, hostLines) {
  if (network.ipVersion !== 4)
    return {
      error:
        "VLSM planning is available for IPv4 blocks. IPv6 supports equal-size subdivision above.",
    };
  const requests = hostLines
    .split(/[\n,;]+/)
    .map((value) => value.trim())
    .filter(Boolean)
    .map((value, index) => ({ hosts: Number(value), index }))
    .filter((row) => Number.isSafeInteger(row.hosts) && row.hosts > 0);
  if (!requests.length)
    return {
      error:
        "Add one or more positive host counts, separated by commas or new lines.",
    };
  const sorted = [...requests].sort((a, b) => b.hosts - a.hosts);
  let cursor = network.network;
  const results = [];
  for (const request of sorted) {
    const needed = BigInt(request.hosts + 2);
    let size = 1n;
    while (size < needed) size <<= 1n;
    const prefix = 32 - (size.toString(2).length - 1);
    const aligned = ((cursor + size - 1n) / size) * size;
    const broadcast = aligned + size - 1n;
    if (prefix < network.prefix || broadcast > network.last)
      return {
        error: `The ${network.format(network.network)}/${network.prefix} block does not have enough addresses for all requested hosts.`,
      };
    results.push({
      ...request,
      network: aligned,
      last: broadcast,
      prefix,
      size,
    });
    cursor = broadcast + 1n;
  }
  return { results, unused: network.last - cursor + 1n };
}

async function copySummary(text) {
  try {
    await navigator.clipboard.writeText(text);
    toast.success("Subnet details copied");
  } catch {
    toast.error("Clipboard access is unavailable in this browser.");
  }
}

export default function SubnetCalculator() {
  const [input, setInput] = useState("192.168.1.0/24");
  const [splitPrefix, setSplitPrefix] = useState(26);
  const [splitLimit, setSplitLimit] = useState(32);
  const [hostRequests, setHostRequests] = useState("60, 28, 12, 2");
  const parsedNetwork = useMemo(() => {
    try {
      return { network: parseNetwork(input), error: "" };
    } catch (reason) {
      return { network: null, error: reason.message };
    }
  }, [input]);
  const network = parsedNetwork.network;
  const selectedSplitPrefix = network
    ? Math.max(network.prefix, Math.min(network.bits, splitPrefix))
    : splitPrefix;
  const splitResult = useMemo(() => {
    if (!network) return null;
    const childSize = 1n << BigInt(network.bits - Number(selectedSplitPrefix));
    const total = 1n << BigInt(Number(selectedSplitPrefix) - network.prefix);
    const rows = [];
    const count = Number(
      total > BigInt(splitLimit) ? BigInt(splitLimit) : total,
    );
    for (let index = 0; index < count; index += 1) {
      const start = network.network + BigInt(index) * childSize;
      rows.push({ start, last: start + childSize - 1n });
    }
    return { total, rows, childSize };
  }, [network, selectedSplitPrefix, splitLimit]);
  const vlsm = useMemo(
    () => (network ? planVlsm(network, hostRequests) : null),
    [network, hostRequests],
  );

  let details = null;
  if (network) {
    const {
      ipVersion,
      bits,
      prefix,
      network: base,
      last,
      size,
      format,
    } = network;
    const mask = prefixMask(prefix, bits);
    const isV4 = ipVersion === 4;
    const first = isV4 && prefix < 31 ? base + 1n : base;
    const lastHost = isV4 && prefix < 31 ? last - 1n : last;
    const hosts = isV4 ? (prefix < 31 ? size - 2n : size) : size;
    const binary = bitsView(network);
    details = {
      ipVersion,
      bits,
      prefix,
      format,
      base,
      last,
      size,
      mask,
      broadcast: isV4 ? format(last) : "Not used in IPv6",
      first: format(first),
      lastHost: format(lastHost),
      hosts,
      wildcard: isV4 ? format(IPV4_MAX ^ mask) : "—",
      address: format(network.address),
      binary,
    };
  }

  const fullSummary = details
    ? [
        `${details.ipVersion === 4 ? "IPv4" : "IPv6"} subnet: ${details.address}/${details.prefix}`,
        `Network: ${details.format(details.base)}/${details.prefix}`,
        `Mask: ${details.ipVersion === 4 ? details.format(details.mask) : details.format(details.mask)}`,
        `Broadcast: ${details.broadcast}`,
        `Host range: ${details.first} – ${details.lastHost}`,
        `Usable addresses: ${displayCount(details.hosts)}`,
      ].join("\n")
    : "";
  const splitSummary =
    network && splitResult
      ? splitResult.rows
          .map(
            (row) =>
              `${network.format(row.start)}/${selectedSplitPrefix}  ${network.format(row.start)} – ${network.format(row.last)}`,
          )
          .join("\n")
      : "";
  const vlsmSummary =
    network && vlsm?.results
      ? vlsm.results
          .map(
            (row) =>
              `${row.hosts} hosts  ${formatIPv4(row.network)}/${row.prefix}  ${formatIPv4(row.network + 1n)} – ${formatIPv4(row.last - 1n)}`,
          )
          .join("\n")
      : "";

  return (
    <ToolPageShell widthClassName="max-w-7xl">
      <div className="tt-studio">
        <div className="tt-layout tt-layout-two">
          <ToolCard>
            <ToolHeading
              title="Address and prefix"
              description="Enter a plain IP or a CIDR address such as 10.20.0.0/20 or 2001:db8::/48."
            />
            <div className="tt-field">
              <ToolLabel htmlFor="subnet-address">
                IPv4 or IPv6 address / CIDR
              </ToolLabel>
              <div className="tt-input-action">
                <input
                  id="subnet-address"
                  className="tt-input tt-input-large tt-mono"
                  value={input}
                  onChange={(event) => setInput(event.target.value)}
                />
                <span className="tt-count-pill">
                  {network ? `IPv${network.ipVersion}` : "Auto detect"}
                </span>
              </div>
            </div>
            {!network && (
              <ToolCallout tone="error">{parsedNetwork.error}</ToolCallout>
            )}
            {details && (
              <>
                <div className="tt-stat-grid tt-stat-grid-two">
                  <ToolStat
                    label="Network address"
                    value={`${details.format(details.base)}/${details.prefix}`}
                    detail={`${displayCount(details.size)} total addresses`}
                  />
                  <ToolStat
                    label="Subnet mask"
                    value={
                      details.ipVersion === 4
                        ? details.format(details.mask)
                        : details.format(details.mask)
                    }
                    detail={
                      details.ipVersion === 4
                        ? `Wildcard ${details.wildcard}`
                        : "128-bit network mask"
                    }
                  />
                  <ToolStat
                    label="First address"
                    value={details.first}
                    detail={
                      details.ipVersion === 4 && details.prefix < 31
                        ? "First assignable host"
                        : "First address in block"
                    }
                  />
                  <ToolStat
                    label={
                      details.ipVersion === 4
                        ? "Broadcast address"
                        : "Last address"
                    }
                    value={details.broadcast}
                    detail={
                      details.ipVersion === 4
                        ? `Last host ${details.lastHost}`
                        : "IPv6 does not use broadcast"
                    }
                  />
                </div>
                <div className="tt-result-box tt-result-box-compact">
                  <span>
                    {details.ipVersion === 4
                      ? "Usable IPv4 hosts"
                      : "Addresses in prefix"}
                  </span>
                  <strong>{displayCount(details.hosts)}</strong>
                  <button
                    className="tt-icon-button"
                    aria-label="Copy subnet summary"
                    onClick={() => copySummary(fullSummary)}
                  >
                    <Clipboard size={17} />
                  </button>
                </div>
                <ToolHeading
                  title="Address bits"
                  description={`The first ${details.prefix} bits identify the network; the rest identify host addresses.`}
                />
                <div
                  className="tt-bitline"
                  aria-label={`${details.prefix} network bits followed by ${details.bits - details.prefix} host bits`}
                >
                  <span
                    style={{
                      width: `${(details.prefix / details.bits) * 100}%`,
                    }}
                  />
                  <span
                    style={{
                      width: `${((details.bits - details.prefix) / details.bits) * 100}%`,
                    }}
                  />
                </div>
                <div className="tt-bit-legend">
                  <span>
                    <i className="tt-network-dot" /> Network · {details.prefix}{" "}
                    bits
                  </span>
                  <span>
                    <i className="tt-host-dot" /> Hosts ·{" "}
                    {details.bits - details.prefix} bits
                  </span>
                </div>
                <code className="tt-binary">{details.binary.raw}</code>
              </>
            )}
          </ToolCard>

          <div className="tt-stack">
            <ToolCard>
              <ToolHeading
                title="Split into equal subnets"
                description="Choose a child prefix. The tool calculates the exact number of equal blocks."
                action={
                  splitSummary ? (
                    <ToolButton
                      variant="secondary"
                      onClick={() => copySummary(splitSummary)}
                    >
                      <Clipboard size={15} /> Copy list
                    </ToolButton>
                  ) : (
                    <Scissors size={18} className="tt-muted-icon" />
                  )
                }
              />
              <div className="tt-settings-grid">
                <div className="tt-field">
                  <ToolLabel htmlFor="subnet-child-prefix">
                    New prefix length
                  </ToolLabel>
                  <input
                    id="subnet-child-prefix"
                    className="tt-input"
                    type="number"
                    min={network?.prefix ?? 0}
                    max={network?.bits ?? 128}
                    value={selectedSplitPrefix}
                    onChange={(event) =>
                      setSplitPrefix(Number(event.target.value))
                    }
                  />
                </div>
                <div className="tt-field">
                  <ToolLabel htmlFor="subnet-split-limit">
                    Rows to show <span className="tt-hint">max 128</span>
                  </ToolLabel>
                  <input
                    id="subnet-split-limit"
                    className="tt-input"
                    type="number"
                    min="1"
                    max="128"
                    value={splitLimit}
                    onChange={(event) =>
                      setSplitLimit(
                        Math.min(
                          128,
                          Math.max(1, Number(event.target.value) || 1),
                        ),
                      )
                    }
                  />
                </div>
              </div>
              {!network ? (
                <p className="tt-muted-copy">
                  Enter a valid parent block to split it.
                </p>
              ) : (
                <>
                  <div className="tt-split-summary">
                    {displayCount(splitResult.total)} equal{" "}
                    <strong>/{selectedSplitPrefix}</strong> networks ·{" "}
                    {displayCount(splitResult.childSize)} addresses each
                  </div>
                  <div className="tt-subnet-list">
                    {splitResult.rows.map((row, index) => (
                      <div className="tt-subnet-row" key={row.start.toString()}>
                        <span>{String(index + 1).padStart(2, "0")}</span>
                        <code>
                          {network.format(row.start)}/{selectedSplitPrefix}
                        </code>
                        <small>
                          {network.format(row.start)} –{" "}
                          {network.format(row.last)}
                        </small>
                      </div>
                    ))}
                  </div>
                  {splitResult.total > BigInt(splitResult.rows.length) && (
                    <p className="tt-muted-copy">
                      Showing {splitResult.rows.length} of{" "}
                      {displayCount(splitResult.total)} blocks. Increase the
                      rows-to-show value to reveal more.
                    </p>
                  )}
                </>
              )}
            </ToolCard>
            <ToolCard>
              <ToolHeading
                title="Plan by host count · VLSM"
                description="Enter one host requirement per line or comma separated. The largest networks are allocated first."
                action={
                  vlsmSummary ? (
                    <ToolButton
                      variant="secondary"
                      onClick={() => copySummary(vlsmSummary)}
                    >
                      <Clipboard size={15} /> Copy plan
                    </ToolButton>
                  ) : null
                }
              />
              <div className="tt-field">
                <ToolLabel htmlFor="subnet-host-requests">
                  Required hosts
                </ToolLabel>
                <textarea
                  id="subnet-host-requests"
                  className="tt-input tt-vlsm-input"
                  value={hostRequests}
                  onChange={(event) => setHostRequests(event.target.value)}
                />
              </div>
              {!network ? (
                <ToolCallout tone="info">
                  Enter a valid IPv4 parent block to plan VLSM.
                </ToolCallout>
              ) : vlsm?.error ? (
                <ToolCallout tone={network.ipVersion === 6 ? "info" : "error"}>
                  {vlsm.error}
                </ToolCallout>
              ) : (
                <>
                  <div className="tt-table-wrap">
                    <table className="tt-table tt-vlsm-table">
                      <thead>
                        <tr>
                          <th>Need</th>
                          <th>Subnet</th>
                          <th>Usable range</th>
                          <th>Hosts</th>
                        </tr>
                      </thead>
                      <tbody>
                        {vlsm?.results.map((row) => (
                          <tr key={`${row.index}-${row.network}`}>
                            <th>{row.hosts}</th>
                            <td className="tt-mono">
                              {formatIPv4(row.network)}/{row.prefix}
                            </td>
                            <td className="tt-mono">
                              {formatIPv4(row.network + 1n)} –{" "}
                              {formatIPv4(row.last - 1n)}
                            </td>
                            <td>{displayCount(row.size - 2n)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  {vlsm?.unused > 0n && (
                    <p className="tt-muted-copy">
                      Unallocated address space: {displayCount(vlsm.unused)}{" "}
                      addresses
                    </p>
                  )}
                </>
              )}
            </ToolCard>
          </div>
        </div>
        <ToolCard className="tt-info-card">
          <ToolHeading
            title="Subnetting, made readable"
            description="A CIDR prefix divides address bits into a network portion and a host portion. Every smaller prefix doubles the address space."
          />
          <div className="tt-stat-grid tt-stat-grid-three">
            <ToolStat
              label="IPv4 range"
              value="/0 – /32"
              detail="32-bit addresses"
            />
            <ToolStat
              label="IPv6 range"
              value="/0 – /128"
              detail="128-bit addresses"
            />
            <ToolStat
              label="Special case"
              value="/31 · /32"
              detail="Point-to-point and single-host IPv4 blocks"
            />
          </div>
          <ToolCallout>
            IPv4 /31 blocks provide two point-to-point addresses; /32 represents
            one address. IPv6 has no broadcast address, so the result shows the
            final address in the block instead.
          </ToolCallout>
        </ToolCard>
        <p className="tt-privacy-note">
          <span aria-hidden="true">◆</span> Your settings stay on this device.
          No account or subscription required.
        </p>
      </div>
    </ToolPageShell>
  );
}
