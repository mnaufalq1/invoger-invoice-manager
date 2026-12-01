# InvoGer Design System & UI Implementation Rules

**Document:** `design.md`\
**Version:** 1.0\
**Status:** Baseline specification\
**Audience:** Antigravity agents and human developers\
**Project:** InvoGer, an Indonesian SaaS application for invoices and
quotations

------------------------------------------------------------------------

## 1. Purpose

This document defines the visual system, interaction patterns, component
rules, and implementation constraints for InvoGer.

Its purpose is to help agents make deliberate, consistent changes
instead of generating unnecessary abstractions, replacing working code,
or introducing visual and technical inconsistency.

**This document is a design and implementation contract, not permission
to rewrite the application.**

When modifying the project:

1.  Inspect the existing implementation before changing it.
2.  Preserve working behavior and established architecture.
3.  Make the smallest complete change that satisfies the task.
4.  Reuse existing components and patterns where appropriate.
5.  Do not invent requirements, features, data, or design decisions.
6.  Verify the result and report exactly what changed.

------------------------------------------------------------------------

## 2. Product Context

InvoGer is a web application for Indonesian small businesses and
independent professionals to manage:

-   Business profile
-   Customers
-   Invoices
-   Quotations
-   Document totals, discounts, and taxes
-   PDF generation and document sharing
-   Subscription plans and usage limits

The primary product experience should feel trustworthy, clear,
efficient, and approachable. Users should be able to create and manage
business documents without needing to understand accounting software.

### Primary user context

-   Language: Indonesian by default.
-   Currency: Indonesian Rupiah (IDR).
-   Number formatting: Indonesian locale conventions.
-   Date formatting: Indonesian locale conventions unless a task
    explicitly requires otherwise.
-   Desktop-first productivity layout, with responsive support for
    smaller screens.
-   Accessibility and readability take priority over decorative effects.

Do not assume that every user is a company. Support individual
professionals and small businesses.

------------------------------------------------------------------------

## 3. Current Technical Baseline

The project currently uses:

-   Next.js App Router
-   React
-   TypeScript
-   Tailwind CSS
-   Prisma ORM
-   PostgreSQL
-   Better Auth
-   pnpm

Respect the versions and conventions already installed in `package.json`
and the lockfile.

### Technical constraints

-   Use TypeScript. Avoid `any` unless there is a documented,
    unavoidable reason.
-   Use the existing App Router structure.
-   Keep server and client components intentional. Add `"use client"`
    only when client-side interaction or state is required.
-   Follow the existing API and database patterns.
-   Do not introduce another ORM, authentication provider, CSS
    framework, or component framework.
-   Do not change package versions merely to make an implementation
    easier.
-   Do not edit generated Prisma client files.
-   Do not change database schema or migrations as part of a visual-only
    task.
-   Never expose secrets, environment variables, private tokens, or
    credentials.
-   Never ask the user to paste `.env` values into chat.

### Existing project behavior to preserve

Authentication and the dashboard are already working. Business profile
settings are implemented, including:

-   Business name
-   Business email
-   Business phone
-   Business address
-   Tax number / NPWP

Business address and NPWP are optional.

The dashboard uses an API to validate the session and retrieve
account/profile/subscription data. Do not move session validation into
the dashboard layout or add speculative dynamic-rendering configuration.
Preserve the current working authentication flow unless the task
explicitly concerns it and the existing code has been inspected.

------------------------------------------------------------------------

## 4. Visual Direction

### Design identity

**Name:** InvoGer Modern Blue\
**Layout density:** Comfortable\
**Theme:** Light theme as the default

The interface should use a restrained blue palette, generous but
efficient spacing, readable typography, subtle borders, and clear form
states.

Avoid:

-   Excessive gradients
-   Glassmorphism
-   Neon colors
-   Strong drop shadows on every element
-   Decorative animations without a functional purpose
-   Overly rounded controls
-   Dense, cramped forms
-   Low-contrast gray text
-   Random colors that are not part of the design tokens
-   Different visual styles for components that serve the same purpose

### 4.1 Color tokens

The existing `src/app/globals.css` has been updated with the following
baseline tokens. Preserve these values unless a deliberate design-system
revision is requested.

  Token                  Value       Usage
  ---------------------- ----------- ------------------------------------
  `--primary`            `#2563eb`   Main actions, links, active states
  `--primary-hover`      `#1d4ed8`   Hover state for primary actions
  `--primary-light`      `#eff6ff`   Soft blue backgrounds
  `--background`         `#f8fafc`   Application page background
  `--surface`            `#ffffff`   Cards, forms, panels
  `--foreground`         `#172033`   Main text
  `--text-secondary`     `#64748b`   Supporting text
  `--text-label`         `#334155`   Form labels
  `--text-placeholder`   `#94a3b8`   Placeholder text
  `--border`             `#cbd5e1`   Default borders
  `--border-focus`       `#2563eb`   Focused control border
  `--focus-ring`         `#dbeafe`   Focus ring

Use CSS variables or existing Tailwind theme mappings instead of
scattering new hard-coded color values through components.

Semantic status colors may be used when needed:

-   Success: green
-   Warning: amber
-   Error/destructive: red
-   Informational: blue

Status colors must communicate meaning, not decorate the interface.
Ensure text remains readable against its background.

### 4.2 Typography

Use the existing project font configuration. Do not add a new font
dependency without approval.

Recommended hierarchy:

-   Page title: clear and prominent, typically `text-2xl` or `text-3xl`.
-   Section title: typically `text-lg` or `text-xl`.
-   Body text: typically `text-sm` or `text-base`.
-   Form label: typically `text-sm`, medium weight.
-   Helper text: typically `text-xs` or `text-sm`, with sufficient
    contrast.
-   Numeric totals: use tabular numerals where practical.

Do not use tiny text to fit excessive content. Rework the layout
instead.

### 4.3 Spacing and shape

Use a consistent spacing rhythm based on Tailwind spacing utilities.

Guidelines:

-   Form controls: comfortable vertical padding.
-   Related fields: grouped together.
-   Separate sections with consistent vertical spacing.
-   Cards: moderate padding and subtle borders.
-   Inputs and buttons: generally `rounded-lg`.
-   Cards and larger panels: generally `rounded-xl`.
-   Use shadows sparingly. A border is usually sufficient.

Do not create arbitrary one-off spacing values unless the layout
genuinely requires them.

------------------------------------------------------------------------

## 5. Layout Rules

### 5.1 Application shell

The authenticated application should maintain a consistent shell:

-   Navigation/sidebar for primary application sections on desktop.
-   Main content area with a clear page title and page-level actions.
-   Responsive navigation for smaller screens.
-   Consistent background and content width.
-   Avoid duplicating navigation markup across pages if a shared shell
    already exists.

Do not rebuild the application shell as part of a page-level task.

### 5.2 Page structure

A standard management page should generally follow this order:

1.  Page title
2.  Short supporting description, when useful
3.  Primary action
4.  Filters or search, if needed
5.  Main content (table, list, form, or empty state)
6.  Pagination or secondary actions, if applicable

Do not add descriptions that merely repeat the title.

### 5.3 Responsive behavior

The interface must remain usable on mobile and tablet widths.

-   Avoid fixed widths that cause horizontal overflow.
-   Tables may use a deliberate responsive alternative or a contained
    horizontal scroll region.
-   Forms should collapse to a single column on narrow screens.
-   Primary actions must remain reachable.
-   Dialogs and menus must fit within the viewport.
-   Do not hide essential information on mobile merely to simplify
    styling.

------------------------------------------------------------------------

## 6. Form and Input Standards

Forms are a core part of InvoGer. Readability, predictable behavior, and
correct data handling are mandatory.

### 6.1 Standard text input

Use the shared Input component when it exists. If it does not exist,
inspect the project and create a reusable component only when the task
requires it.

Expected behavior:

-   White surface background
-   Dark foreground text
-   Visible border
-   Muted but readable placeholder
-   Blue border and soft blue ring on keyboard or pointer focus
-   Clear disabled state
-   Consistent height, padding, and radius
-   Error state with visible message when validation fails

Do not create slightly different input styles on every page.

### 6.2 Choose the correct input type

  -----------------------------------------------------------------------
  Data                                Recommended control
  ----------------------------------- -----------------------------------
  Name, address, business name        Text

  Email                               Email

  Password                            Password

  Phone number                        Tel

  NPWP or other identifier            Text

  Quantity                            Number, with suitable min/step

  Percentage                          Number, with suitable min/max/step

  Currency / price                    Currency-formatted text input

  Date                                Existing date picker or native date
                                      input, according to project
                                      conventions

  Long notes                          Textarea
  -----------------------------------------------------------------------

Do not use `type="number"` for phone numbers, NPWP, postal codes,
invoice identifiers, or currency display.

### 6.3 Currency input

Preferred library for currency formatting: `react-number-format`, if
installed and compatible with the current project.

Before adding it:

1.  Check `package.json` and the lockfile.
2.  Check whether a currency component already exists.
3.  If absent, add the dependency only when the task requires it.
4.  Use the package API that matches the installed version.
5.  Do not install a second masking/number-formatting library for the
    same purpose.

Expected IDR display:

-   Prefix: `Rp`
-   Thousand separator: `.`
-   Decimal separator: `,`
-   Default precision: 0 decimal places for ordinary IDR prices, unless
    the product requirement says otherwise.
-   Display example: `Rp150.000`

Data handling:

-   Keep the stored and calculated amount numeric, preferably integer
    IDR.
-   Do not store formatted strings such as `"Rp150.000"` as the amount.
-   Parse and validate values at the application boundary.
-   Avoid floating-point arithmetic for money. Use integer minor units
    or integer Rupiah according to the established database model.
-   Do not silently round values without an explicit business rule.
-   Ensure empty input, zero, and invalid input are handled
    deliberately.

The formatting component must not become the source of truth for invoice
calculations. Business logic belongs in validated application logic.

### 6.4 Quantity and percentage

Quantity:

-   Use numeric input.
-   Set a suitable minimum, commonly 1 for invoice line-item quantity,
    unless the business rules allow otherwise.
-   Define step according to whether fractional quantities are
    supported.
-   Never trust client-side constraints alone. Validate on the server.

Percentage:

-   Use numeric input.
-   Define allowed range explicitly, commonly 0 to 100.
-   Define precision explicitly.
-   Validate on the server before calculation.

### 6.5 Labels, help text, and errors

-   Every input must have an associated visible label.
-   Placeholder text is not a replacement for a label.
-   Required fields must be indicated consistently.
-   Optional fields should be identified when that distinction helps the
    user.
-   Error messages should explain how to fix the issue.
-   Do not rely on color alone to communicate errors.
-   Preserve entered values when validation fails where safe and
    appropriate.

------------------------------------------------------------------------

## 7. Buttons and Actions

Use consistent button variants:

-   **Primary:** one main action per visual region, such as Save or
    Create Invoice.
-   **Secondary:** less prominent actions, such as Cancel or Back.
-   **Destructive:** delete or irreversible actions.
-   **Ghost / subtle:** low-emphasis actions, such as secondary table
    actions.

Rules:

-   Button labels should use clear verbs.
-   Show loading state during asynchronous operations.
-   Prevent accidental duplicate submissions.
-   Disable controls only when there is a clear reason.
-   Destructive actions require confirmation when they could cause
    meaningful data loss.
-   Do not use a button for navigation when a link is semantically
    appropriate.
-   Do not make decorative elements look interactive.

Examples of good labels:

-   `Simpan Profil`
-   `Tambah Pelanggan`
-   `Buat Invoice`
-   `Unduh PDF`
-   `Batalkan`

Avoid vague labels such as `OK`, `Submit`, or `Click Here` when a
specific action name is possible.

------------------------------------------------------------------------

## 8. Tables, Lists, and Empty States

### Tables

Use tables for structured business data such as customers, invoices, and
quotations.

-   Keep column labels concise.
-   Align currency values consistently, preferably to the right.
-   Use consistent date and currency formatting.
-   Avoid showing every database field by default.
-   Keep row actions discoverable without overcrowding.
-   Provide a responsive strategy for narrow screens.
-   Use pagination when the dataset requires it.

### Empty states

An empty state should:

1.  Explain what is currently missing.
2.  Briefly explain what the user can do next.
3.  Offer one relevant primary action when appropriate.

Do not fill empty states with fake sample records or invented metrics.

### Loading and error states

Every data-driven screen should handle:

-   Initial loading
-   Empty result
-   Successful result
-   Recoverable error
-   Unauthorized state where relevant

Use the project's established data-fetching and notification patterns.
Do not introduce a new state-management or toast library for a single
screen.

------------------------------------------------------------------------

## 9. Invoice and Quotation UX Rules

These rules apply when invoice and quotation features are implemented.

### Document editor

The editor should make the following information easy to understand:

-   Document number
-   Document date
-   Due date, where applicable
-   Customer
-   Line items
-   Description
-   Quantity
-   Unit price
-   Discount
-   Tax
-   Subtotal
-   Grand total
-   Notes or terms, where supported

### Calculation integrity

-   Use one authoritative calculation implementation shared by invoice
    and quotation flows where appropriate.
-   Do not duplicate subtly different calculation formulas in multiple
    components.
-   Validate all monetary values and percentages.
-   Recalculate totals when relevant inputs change.
-   The server must validate and calculate authoritative persisted
    totals.
-   Never trust a total submitted by the browser.
-   Define the order of discount and tax application explicitly before
    implementing it. Do not guess.
-   Keep display formatting separate from numeric calculations.

### Document status

Use explicit, consistent status labels. Do not invent status
transitions. Follow the database enum and existing business rules.

### PDF

PDF output must prioritize legibility and document accuracy:

-   Clear business identity
-   Customer identity
-   Document metadata
-   Item descriptions
-   Quantities and unit prices
-   Totals and tax/discount breakdown
-   Notes and payment information when supported

Do not add decorative content that makes the document harder to print or
read.

------------------------------------------------------------------------

## 10. Accessibility and Interaction

Accessibility is part of implementation quality, not a later polish
task.

-   All interactive controls must be keyboard accessible.
-   Maintain visible focus indicators.
-   Use semantic HTML elements.
-   Associate labels and inputs correctly.
-   Use buttons for actions and links for navigation.
-   Provide accessible names for icon-only buttons.
-   Do not communicate status by color alone.
-   Maintain sufficient contrast.
-   Respect reduced-motion preferences if animation is introduced.
-   Do not disable browser zoom.

Avoid custom controls when a native HTML control or existing accessible
component meets the requirement.

------------------------------------------------------------------------

## 11. Motion and Feedback

Motion should be subtle and purposeful.

Acceptable examples:

-   Short hover and focus transitions
-   Small loading indicators
-   Dialog entrance/exit transitions
-   Clear success or error feedback

Avoid:

-   Continuous decorative animation
-   Large page transitions
-   Bouncing controls
-   Motion that delays basic interactions
-   Animations that obscure data or reduce readability

Prefer immediate feedback and predictable behavior.

------------------------------------------------------------------------

## 12. Component Architecture

Build reusable components when they solve a repeated problem, not merely
to increase abstraction.

Potential shared components as the product grows:

-   `Input`
-   `CurrencyInput`
-   `NumberInput`
-   `Textarea`
-   `Select`
-   `Button`
-   `FormField`
-   `PageHeader`
-   `ConfirmDialog`
-   `EmptyState`
-   `StatusBadge`
-   `DataTable`

These are candidates, not a requirement to create all of them
immediately.

### Component rules

-   Inspect existing components before creating a new one.
-   Keep components focused and understandable.
-   Avoid giant components that combine data fetching, validation,
    business calculations, and presentation.
-   Avoid creating a generic abstraction for a single trivial use.
-   Keep business logic out of purely presentational components.
-   Prefer explicit prop types.
-   Preserve native HTML behavior where possible.
-   Do not introduce unnecessary context providers or global state.

### Suggested folder convention

Follow the existing folder structure if it differs. Do not reorganize
the project solely to match this example.

``` text
src/
  app/
  components/
    ui/
    layout/
    forms/
  lib/
  generated/
```

Do not move existing files without a concrete reason and a verified
import update plan.

------------------------------------------------------------------------

## 13. Localization and Formatting

Default user-facing language is Indonesian.

Use locale-aware formatting:

-   Currency: IDR, Indonesian grouping convention.
-   Dates: Indonesian-readable format.
-   Number display: Indonesian decimal and grouping separators where
    appropriate.

Use `Intl.NumberFormat` or the project's existing formatting utility for
display-only formatting.

Do not mix formatting and business calculations.

Examples:

-   Display currency: `Rp150.000`
-   Display date: `1 Desember 2026`
-   Display quantity: `1.250` when representing one thousand two hundred
    fifty, according to the applicable locale.

Ensure invoice identifiers and tax identifiers are treated as strings
when leading zeroes or exact formatting matter.

------------------------------------------------------------------------

## 14. Security and Data Integrity

UI validation improves usability but does not replace server validation.

-   Validate all user-controlled data on the server.
-   Enforce ownership checks for customers, invoices, quotations, and
    profile records.
-   Never allow a user to access another user's records by changing an
    ID.
-   Do not expose secrets or internal database details in client code.
-   Do not trust client-submitted totals, plan limits, prices, or
    permissions.
-   Handle missing optional profile fields safely.
-   Do not make optional fields required without an explicit product
    decision.
-   Avoid destructive database operations.
-   Do not change authentication behavior as a side effect of a UI task.

For any task that changes data access or persistence, inspect the API
route, schema, and existing ownership checks before editing.

------------------------------------------------------------------------

## 15. Anti-Slop Rules for Antigravity Agents

These rules are mandatory.

### Before coding

1.  Read this `design.md`.
2.  Inspect the relevant page, component, API route, and types.
3.  Identify existing patterns and dependencies.
4.  State the intended files to change.
5.  Identify risks to existing behavior.
6.  Ask for clarification only when a required product decision is
    genuinely missing. Do not invent the decision.

### While coding

-   Make the smallest coherent change.
-   Do not rewrite unrelated files.
-   Do not replace the whole page when a focused component change is
    sufficient.
-   Do not create duplicate components or utilities.
-   Do not add dependencies without checking whether they are already
    installed and whether the task needs them.
-   Do not add placeholder buttons or fake interactions.
-   Do not add fake metrics, customers, invoices, or subscription data.
-   Do not silently change labels, routes, API contracts, database
    fields, or business rules.
-   Do not suppress TypeScript errors with `any`, broad casts, or
    `@ts-ignore` to make the build pass.
-   Do not remove validation or error handling to simplify the
    implementation.
-   Do not add speculative features.
-   Do not make visual-only tasks change database or authentication
    behavior.
-   Do not modify files outside the agreed scope unless a necessary
    dependency is explained first.

### After coding

Run the checks available in the project, using the scripts actually
present in `package.json`. Typical checks may include:

-   TypeScript check
-   ESLint
-   Build
-   Relevant tests

Do not claim a check passed unless it was actually run and its result
was observed.

Inspect the final diff. Look for:

-   Unrelated formatting churn
-   Duplicate styles
-   Unused imports
-   Dead code
-   Unhandled loading/error states
-   Responsive overflow
-   Accessibility regressions
-   Broken imports
-   Changed business behavior

### Completion report

Every task report must include:

1.  **Files changed**
2.  **What changed**
3.  **What was intentionally not changed**
4.  **Checks actually run and their results**
5.  **Known limitations or risks**
6.  **Manual verification the user should perform**

If a check could not be run, say so. Never fabricate test results.

------------------------------------------------------------------------

## 16. Scope Control and Priority

Do not build the entire product in one task.

Follow the agreed MVP sequence:

1.  Customer CRUD
2.  Invoice management
3.  Quotation management
4.  PDF generation
5.  Basic dashboard statistics
6.  FREE/PREMIUM usage limits and subscription flow
7.  Launch readiness

Do not jump to payment integration, admin tooling, advanced analytics,
or unrelated features unless the user explicitly changes priorities.

For each task, define a narrow acceptance criterion and finish it before
moving to the next feature.

------------------------------------------------------------------------

## 17. Definition of Done

A UI or component task is complete only when:

-   The requested behavior works.
-   The design follows this document.
-   Existing behavior remains intact.
-   Loading, empty, error, and disabled states are handled where
    relevant.
-   The layout is usable at desktop and mobile widths.
-   Inputs are labeled and readable.
-   Keyboard focus is visible.
-   Data formatting is correct for Indonesian users.
-   Server-side validation and ownership checks remain intact where
    relevant.
-   Relevant checks have been run and accurately reported.
-   The final diff contains no unrelated changes.

------------------------------------------------------------------------

## 18. Agent Task Prompt Template

Use this template when assigning a task to an Antigravity agent:

> Read `design.md` before making changes.
>
> Task: \[describe one specific task\]
>
> Acceptance criteria: - \[observable requirement 1\] - \[observable
> requirement 2\] - \[observable requirement 3\]
>
> Constraints: - Inspect the existing implementation first. - Preserve
> working behavior and current architecture. - Follow the design tokens
> and interaction rules in `design.md`. - Make only the smallest
> necessary changes. - Do not invent features, data, or business
> rules. - Do not modify unrelated files. - Do not add dependencies
> unless necessary and explicitly explained. - Run relevant checks and
> report their actual results. - Show the changed files and summarize
> the final diff.
>
> If a required business rule is unclear, stop and ask instead of
> guessing.

------------------------------------------------------------------------

## 19. Change Management

This document is the baseline. If a future product decision changes the
design system:

1.  Explain why the current rule is insufficient.
2.  Identify affected components and pages.
3.  Update the relevant section of this document.
4.  Apply the change consistently.
5.  Avoid mixing a design-system migration with unrelated feature work.

Do not silently override this document with personal design preferences.

------------------------------------------------------------------------

**End of InvoGer Design System v1.0**
