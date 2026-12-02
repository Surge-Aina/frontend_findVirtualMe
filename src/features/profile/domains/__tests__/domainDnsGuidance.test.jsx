import React from "react";
import { render, screen } from "@testing-library/react";
import {
  CustomDomainDnsGuidance,
  domainNeedsDnsGuidance,
  hasDnsSetupPanelContent,
  listShowsVercelStaticBlock,
  persistDomainDnsHint,
  readDomainDnsHints,
  clearDomainDnsHints,
  guidanceForDomain,
  VercelDnsConfigurationInstructions,
} from "../domainDnsGuidance";

describe("domainDnsGuidance", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  test("shows instructions.dns when there are no records", () => {
    render(
      <CustomDomainDnsGuidance
        setup={{
          domain: "shop.example.com",
          provider: "vercel",
          records: [],
          instructions: { dns: "Add CNAME record: shop.example.com -> findvirtual.me" },
        }}
      />
    );

    expect(screen.getByText(/Add CNAME record: shop\.example\.com/)).toBeInTheDocument();
    expect(screen.getByTestId("vercel-dns-static")).toBeInTheDocument();
  });

  test("existing pending domain after reload uses static block without hints", () => {
    const domain = { domain: "pending.example.com", status: "pending_verification" };
    expect(domainNeedsDnsGuidance(domain, {})).toBe(true);

    render(<VercelDnsConfigurationInstructions showApexA={false} />);

    expect(screen.getByTestId("vercel-dns-static")).toBeInTheDocument();
    expect(screen.getByText(/cname\.vercel-dns\.com/)).toBeInTheDocument();
  });

  test("apex domain on Vercel shows the A record", () => {
    render(
      <CustomDomainDnsGuidance
        setup={{
          domain: "example.com",
          provider: "vercel",
          records: [{ type: "CNAME", host: "example.com", value: "findvirtual.me" }],
        }}
      />
    );

    expect(screen.getByTestId("vercel-dns-static")).toBeInTheDocument();
    expect(screen.getByText(/Type: A \| Name: @ \| Value: 76\.76\.21\.21/)).toBeInTheDocument();
  });

  test("hides Vercel static block for Cloudflare provider", () => {
    render(
      <CustomDomainDnsGuidance
        setup={{
          domain: "example.com",
          provider: "cloudflare",
          records: [{ type: "CNAME", host: "www.example.com", value: "customers.findvirtual.me" }],
        }}
      />
    );

    expect(screen.queryByTestId("vercel-dns-static")).not.toBeInTheDocument();
    expect(screen.getByText("customers.findvirtual.me")).toBeInTheDocument();
  });

  test("persists provider per domain for reload", () => {
    persistDomainDnsHint("example.com", { provider: "cloudflare", records: [] });
    const hints = readDomainDnsHints();
    expect(hints["example.com"].provider).toBe("cloudflare");
    expect(listShowsVercelStaticBlock([{ domain: "example.com" }], hints)).toBe(false);
  });

  test("prefers server provider and records over localStorage hints", () => {
    persistDomainDnsHint("example.com", {
      provider: "vercel",
      records: [{ type: "CNAME", host: "www.example.com", value: "stale.local" }],
    });
    const hints = readDomainDnsHints();
    const setup = guidanceForDomain(
      {
        domain: "example.com",
        provider: "cloudflare",
        records: [{ type: "CNAME", host: "www.example.com", value: "customers.findvirtual.me" }],
      },
      hints
    );
    expect(setup.provider).toBe("cloudflare");
    expect(setup.records[0].value).toBe("customers.findvirtual.me");
  });

  test("clearDomainDnsHints removes stored setup", () => {
    persistDomainDnsHint("example.com", { provider: "vercel" });
    clearDomainDnsHints();
    expect(readDomainDnsHints()).toEqual({});
  });

  test("hasDnsSetupPanelContent detects records or instructions", () => {
    expect(hasDnsSetupPanelContent({ records: [], instructions: { dns: "x" } })).toBe(true);
    expect(hasDnsSetupPanelContent({ records: [{ type: "TXT" }], instructions: {} })).toBe(true);
    expect(hasDnsSetupPanelContent({ records: [], instructions: {} })).toBe(false);
  });
});