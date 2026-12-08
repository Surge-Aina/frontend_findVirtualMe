describe("Project Manager Login Modal - True UI Flow", () => {
  const TEST_EMAIL = "pm@example.invalid";
  const TEST_PASSWORD = "Test@123";

  beforeEach(() => {
    cy.clearCookies();
    cy.clearLocalStorage();
    cy.visit("/");

    // Ensure navbar rendered
    cy.openNavbarAuthModal();
    cy.get('[data-testid="backdrop"]').should("exist");
  });

  it("renders login modal correctly", () => {
    cy.get("#email").should("be.visible");
    cy.get("#password").should("be.visible");
    cy.contains("Sign In").should("be.visible");
    cy.contains("button", /^Sign up$/i).should("be.visible");
  });

  it("shows error on invalid credentials", () => {
    cy.intercept("POST", "**/api/auth/login", {
      statusCode: 401,
      body: { message: "Invalid credentials" },
    }).as("invalidLoginRequest");

    cy.get("#email").type("wrong@example.com");
    cy.get("#password").type("wrongpass");

    cy.contains("Sign In").click();
    cy.wait("@invalidLoginRequest");

    cy.contains("Invalid Credentials").should("be.visible");
  });

  it("logs in successfully and redirects to profile", () => {
    cy.intercept("GET", "**/api/users/me", {
      statusCode: 200,
      body: {
        user: {
          _id: "pm-user-1",
          email: TEST_EMAIL,
          name: "PM User",
          portfolios: [],
        },
        portfolioIds: [],
      },
    }).as("getMeRequest");

    cy.intercept("POST", "**/api/auth/login", {
      statusCode: 200,
      body: {
        token: "fake-pm-token",
        user: {
          _id: "pm-user-1",
          email: TEST_EMAIL,
          name: "PM User",
          portfolios: [],
        },
        portfolioIds: [],
      },
    }).as("loginRequest");

    cy.get("#email").type(TEST_EMAIL);
    cy.get("#password").type(TEST_PASSWORD);

    cy.contains("Sign In").click();

    cy.wait("@loginRequest");
    cy.wait("@getMeRequest");

    cy.url().should("include", "/profile");
  });

  it("sign up link routes to onboarding wizard", () => {
    cy.contains("button", /^Sign up$/i).click();
    cy.url().should("include", "/onboarding");
    cy.get("[data-cy=step-account]").should("exist");
  });
});
