// cypress/support/commands.js

const getBackendUrl = () => Cypress.env("backendUrl");

/**
 * Clears app auth/session state in a safe way
 */
Cypress.Commands.add("resetAppState", () => {
  cy.window({ log: false }).then((win) => {
    win.localStorage.removeItem("token");
    win.localStorage.removeItem("email");
    win.localStorage.removeItem("userId");
    win.localStorage.removeItem("portfolioId");
    win.localStorage.removeItem("onboardingSessionId");
  });
});

/**
 * API login helper (real backend).
 * - Does NOT auto-visit /dashboard (dashboard currently causes 404 Axios errors in your env).
 * - Stores token/email/userId in localStorage in the same browser context as the test.
 */
Cypress.Commands.add("apiLogin", (email, password = "Cypress-Only-1!") => {
  const backendUrl = getBackendUrl();

  return cy
    .request({
      method: "POST",
      url: `${backendUrl}/api/auth/login`,
      body: { email, password },
      failOnStatusCode: false,
    })
    .then((res) => {
      // Make failures obvious + readable
      expect(
        [200, 201],
        `Login should succeed (POST ${backendUrl}/api/auth/login). Got status=${res.status}`,
      ).to.include(res.status);

      const token = res.body?.token;
      const user = res.body?.user;

      expect(token, "token from login").to.be.a("string").and.not.be.empty;

      return cy.window().then((win) => {
        win.localStorage.setItem("token", token);
        win.localStorage.setItem("email", user?.email || email);
        if (user?._id || user?.id) {
          win.localStorage.setItem("userId", user._id || user.id);
        }
        return res.body;
      });
    });
});

/**
 * API signup helper (optional; not used by this sprint test because UI signup happens inside onboarding flow)
 */
Cypress.Commands.add("apiSignup", (overrides = {}) => {
  const backendUrl = getBackendUrl();
  const unique = Date.now();

  const payload = {
    name: overrides.name || `E2E User ${unique}`,
    username: overrides.username || `e2e_${unique}`,
    email: overrides.email || `e2e_${unique}@example.invalid`,
    password: overrides.password || "Cypress-Only-1!",
  };

  return cy
    .request({
      method: "POST",
      url: `${backendUrl}/api/auth/signup`,
      body: payload,
      failOnStatusCode: false,
    })
    .then((res) => {
      expect(
        [200, 201],
        `Signup should succeed (POST ${backendUrl}/api/auth/signup). Got status=${res.status}`,
      ).to.include(res.status);

      const token = res.body?.token;
      const email = res.body?.email || payload.email;

      expect(token, "token from signup").to.be.a("string").and.not.be.empty;

      return cy.window().then((win) => {
        win.localStorage.setItem("token", token);
        win.localStorage.setItem("email", email);
        return { payload, token };
      });
    });
});

Cypress.Commands.add("ensurePMUserExists", () => {
  const backendUrl = getBackendUrl();

  const user = {
    name: "Cypress PM",
    email: "cypress-pm@example.invalid",
    password: "Cypress-Only-1!",
    username: "cypress_pm",
  };

  cy.request({
    method: "POST",
    url: `${backendUrl}/api/auth/signup`,
    body: user,
    failOnStatusCode: false,
  });
});

Cypress.Commands.add("loginPMUser", () => {
  const backendUrl = getBackendUrl();

  cy.request("POST", `${backendUrl}/api/auth/login`, {
    email: "cypress-pm@example.invalid",
    password: "Cypress-Only-1!",
  })
    .then((res) => {
      const token = res.body.token;
      Cypress.env("pmToken", token);

      return cy.request({
        method: "GET",
        url: `${backendUrl}/api/users/me`,
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
    })
    .then((userRes) => {
      Cypress.env("pmUser", userRes.body);
    });
});

Cypress.Commands.add("ensurePMPortfolio", () => {
  const backendUrl = getBackendUrl();

  const token = Cypress.env("pmToken");
  const user = Cypress.env("pmUser").user;

  return cy
    .request({
      method: "POST",
      url: `${backendUrl}/portfolio/add`,
      headers: {
        Authorization: `Bearer ${token}`,
      },
      body: {
        portfolio: user,
      },
    })
    .then((res) => {
      Cypress.env("pmPortfolioId", res.body._id);
    });
});

/** Open navbar login modal (single shell). */
Cypress.Commands.add("openNavbarAuthModal", () => {
  cy.get('[data-testid="open-auth-modal"]', { timeout: 20000 })
    .should("be.visible")
    .click({ force: true });
  cy.get('[data-testid="navbar-auth-modal"]', { timeout: 20000 }).should("exist");
});

/** Switch navbar auth modal from login to embedded sign-up form. */
Cypress.Commands.add("navbarSwitchToSignUp", () => {
  cy.contains("button", /don't have an account\? sign up/i).click();
  cy.contains("h2", "Sign Up").should("be.visible");
});

/** Sticky cookie FAB overlaps onboarding footer actions in preview e2e. */
Cypress.Commands.add("hideCookieSettingsFab", () => {
  cy.document().then((doc) => {
    const el = doc.querySelector('[aria-label="Cookie Settings"]');
    if (el) el.style.display = "none";
  });
});

Cypress.Commands.add("clickCompleteOnboardingSetup", () => {
  cy.hideCookieSettingsFab();
  cy.contains("button", /complete setup/i).click({ force: true });
});

Cypress.Commands.add("clickOnboardingSkillsContinue", () => {
  cy.hideCookieSettingsFab();
  cy.get('[data-cy="skills-continue"]', { timeout: 20000 })
    .should("be.visible")
    .click({ force: true });
  cy.get("[data-cy=step-userInfo]", { timeout: 20000 }).should("exist");
});

Cypress.Commands.add("completeOnboardingAccountStep", (user = {}) => {
  const firstName = user.firstName || "Cypress";
  const lastName = user.lastName || "User";
  const email = user.email || `cypress_${Date.now()}@example.invalid`;
  const password = user.password || "Cypress-Only-1!";

  cy.get("[data-cy=step-account]", { timeout: 20000 }).should("exist");
  cy.get("#account-firstName").clear().type(firstName);
  cy.get("#account-lastName").clear().type(lastName);
  cy.get("#account-email").clear().type(email);
  cy.get("#account-password").clear().type(password, { log: false });
  cy.get('[data-testid="onboarding-sticky-actions"]').contains("button", /continue/i).click();
  cy.get("[data-cy=step-goal]").should("exist");
});

Cypress.Commands.add("clearAllProjects", () => {
  cy.get("body").then(($body) => {
    if ($body.find('[data-testid="edit-project-btn"]').length > 0) {
      cy.get('[data-testid="edit-project-btn"]').each(() => {
        cy.get('[data-testid="edit-project-btn"]').first().click();
        cy.get('[data-testid="delete-project-btn"]').click();
      });
    }
  });
});
