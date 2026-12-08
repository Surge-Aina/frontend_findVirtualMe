    import React from "react";
    import { render, screen } from "@testing-library/react";
    import { MemoryRouter } from "react-router-dom";
    import Layout from "@/shared/components/Layout";
    import Footer from "@/shared/components/Footer";
    import { AuthContext } from "@/shared/context/AuthContext";

    // ✅ Mock Navbar so Layout tests don't pull in full Navbar logic
    jest.mock("@/shared/components/Navbar", () => () => (
    <div data-testid="navbar">Navbar</div>
    ));

    // ✅ Mock framer-motion so Footer animations don't break tests
    jest.mock("framer-motion", () => {
    const React = require("react");
    return {
        motion: {
        div: ({ children, ...rest }) => <div {...rest}>{children}</div>,
        },
    };
    });

    const renderWithRoute = (initialEntry, state, authValue = { loading: false }) => {
    const entry =
        typeof initialEntry === "string"
        ? { pathname: initialEntry, state }
        : initialEntry;

    return render(
        <AuthContext.Provider value={authValue}>
        <MemoryRouter initialEntries={[entry]}>
        <Layout>
            <div>Child content</div>
        </Layout>
        </MemoryRouter>
        </AuthContext.Provider>
    );
    };

    describe("Layout", () => {
    test("shows Navbar on non-portfolio routes", () => {
        const { container } = renderWithRoute("/dashboard");

        expect(screen.getByTestId("navbar")).toBeInTheDocument();
        expect(screen.getByText("Child content")).toBeInTheDocument();

        const main = container.querySelector("main");
        expect(main.className).toContain("pt-20");
    });

    test("shows Navbar on portfolio routes that are not unified view", () => {
        const { container } = renderWithRoute("/portfolios/handyman");

        expect(screen.getByTestId("navbar")).toBeInTheDocument();

        const main = container.querySelector("main");
        expect(main.className).toContain("pt-20");
    });

    test("hides Navbar on unified portfolio view /portfolios/view/:id", () => {
        const { container } = renderWithRoute("/portfolios/view/507f1f77bcf86cd799439011");

        expect(screen.queryByTestId("navbar")).toBeNull();

        const main = container.querySelector("main");
        expect(main.className).not.toContain("pt-20");
    });

    test("shows Navbar on unified portfolio edit /portfolios/view/:id/edit", () => {
        const { container } = renderWithRoute(
        "/portfolios/view/507f1f77bcf86cd799439011/edit"
        );

        expect(screen.getByTestId("navbar")).toBeInTheDocument();

        const main = container.querySelector("main");
        expect(main.className).toContain("pt-20");
    });

    test("shows loading shell instead of Navbar while auth hydrates", () => {
        renderWithRoute("/dashboard", undefined, { loading: true });

        expect(screen.queryByTestId("navbar")).toBeNull();
        expect(screen.getByText(/loading/i)).toBeInTheDocument();
        expect(screen.queryByText("Child content")).toBeNull();
    });
    });

    describe("Footer", () => {
    test("renders company name and copyright", () => {
        render(
        <MemoryRouter>
            <Footer />
        </MemoryRouter>
        );

        expect(screen.getAllByText("FindVirtual.me")[0]).toBeInTheDocument();
        expect(
        screen.getByText(/All rights reserved\./i)
        ).toBeInTheDocument();
    });

    test("links Privacy and Terms to legal routes", () => {
        render(
        <MemoryRouter>
            <Footer />
        </MemoryRouter>
        );

        expect(screen.getByRole("link", { name: /^Privacy$/i })).toHaveAttribute(
        "href",
        "/privacy"
        );
        expect(screen.getByRole("link", { name: /^Terms$/i })).toHaveAttribute(
        "href",
        "/terms"
        );
    });
    });
