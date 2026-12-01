import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import {
  ApexGuidancePanel,
  DnsRecordsTable,
  DomainVerifyStatus,
  interpretDomainVerifyResult,
} from "../customDomainUi";

describe("customDomainUi", () => {
  test("DnsRecordsTable renders type, name, value with copy", () => {
    render(
      <DnsRecordsTable
        records={[
          { type: "CNAME", host: "www.example.com", value: "customers.findvirtual.me" },
          { type: "TXT", host: "_cf.example.com", value: "token" },
        ]}
      />
    );

    expect(screen.getByText("CNAME")).toBeInTheDocument();
    expect(screen.getByText("www.example.com")).toBeInTheDocument();
    expect(screen.getByText("customers.findvirtual.me")).toBeInTheDocument();
    expect(screen.getAllByRole("button", { name: /Copy value/i }).length).toBeGreaterThan(0);
  });

  test("ApexGuidancePanel renders guidance fields", () => {
    render(
      <ApexGuidancePanel
        apexGuidance={{
          preferred: "Use CNAME flattening where supported.",
          redirectWwwTo: "www.example.com",
        }}
      />
    );
    expect(screen.getByText(/CNAME flattening/)).toBeInTheDocument();
    expect(screen.getByText("www.example.com")).toBeInTheDocument();
  });

  test("DomainVerifyStatus shows status and reason", () => {
    render(<DomainVerifyStatus status="pending" reason="hostname=pending, ssl=pending_validation" />);
    expect(screen.getByTestId("domain-verify-status")).toHaveTextContent("Pending");
    expect(screen.getByText(/hostname=pending/)).toBeInTheDocument();
  });

  test("interpretDomainVerifyResult preserves Vercel failure shape", () => {
    const vercelFail = interpretDomainVerifyResult(400, {
      message: "DNS verification failed",
      details: { type: "TXT", name: "_vercel", value: "x" },
    });
    expect(vercelFail.kind).toBe("vercel");
    expect(vercelFail.toast).toBe("error");
    expect(vercelFail.details).toEqual({ type: "TXT", name: "_vercel", value: "x" });
  });

  test("interpretDomainVerifyResult treats Cloudflare 202 as pending", () => {
    const pending = interpretDomainVerifyResult(202, {
      provider: "cloudflare",
      status: "pending",
      message: "DNS verification pending",
      reason: "awaiting_dns",
    });
    expect(pending.kind).toBe("cloudflare");
    expect(pending.outcome).toBe("pending");
    expect(pending.toast).toBe("info");
  });
});