# Agent guidelines: Design System 2 Starter Kit

Local Salesforce UI starter using LWC, Vite, SLDS, Lightning Base Components, synthetic shadow DOM, and client-side routing.

## Code placement and navigation

- Route views: `src/modules/page/<name>/`, tagged `page-*`. Add routes in `src/routes.config.ts`; import and register components in `src/modules/shell/app/app.ts` (`ROUTE_COMPONENTS`). Do not edit `src/router.ts` to add routes. Add new LWC namespace imports to `tsconfig.json`.
- New features and pages become the primary tab and initial landing page without confirmation. Assign a `navPage`, put its id first in every applicable app's `pages` array in `src/apps.config.ts`, and set each app's `defaultPath` to the app-prefixed route. Keep existing pages as secondary tabs unless the user requests otherwise. Apps without primary navigation, such as Builder, are exempt.
- Reusable UI and SLDS blueprints: `src/modules/ui/<name>/`, tagged `ui-*`.
- App shell: `src/modules/shell/<name>/`, tagged `shell-*`, for the root app, layout, theme, and docked panels. Put route views in `page/` and reusable components in `ui/`.
- Do not add components under `src/modules/lightning/` or `src/build/lightning-icon/shims/`, except the checked-in icon overrides.

## UI implementation

For all UI work, read and follow `node_modules/@salesforce/afv-skills/skills/design-systems-slds-apply/SKILL.md` first. Re-read it when iterating on presentation, including markup, CSS, layout, icons, and component selection.

- Use Lightning Base Components whenever available, such as `lightning-card`, `lightning-button`, and `lightning-icon`. Hand-roll a blueprint only when no base component covers the case, and explain when you do.
- Keep LWCs small and focused on one responsibility.
- Do not use `!important` or inline `style` attributes. Use utility classes or component CSS.
- Modals must extend `lightning/modal`. Follow `src/modules/ui/demoModal/` for header, body, and footer slots; open with `MyModal.open({ size, label })`. Do not use raw `slds-modal` markup.
- Use `lightning-input`, `lightning-combobox`, `lightning-radio-group`, `lightning-textarea`, or `lightning-select` for all form inputs. Do not use raw `<input>`, `<select>`, or `<textarea>`. Choose the correct type, such as `type="email"`, and use `read-only` for data display.

Lint every changed HTML or CSS file before completing the task:

```bash
npx @salesforce-ux/slds-linter@latest lint <path-to-changed-file>
```

Fix reported issues where possible and briefly report any remaining issues.

## Other Salesforce skills

Read the relevant `SKILL.md` under `node_modules/@salesforce/afv-skills/skills/`:

- `experience-lwc-generate/` for LWC behavior and template questions.
- `design-systems-slds2-migrate/` for SLDS 1 to 2 migration, linter fixes, and token replacements.
- `design-systems-slds-validate/` for audits and scorecards.

## GitHub Pages

Use internal visibility for new prototype repositories. Publish only through `npm run deploy`. It builds with hash routing and pushes `dist/` to `gh-pages` on `origin`. Local development and standard builds use path routing.

For the first deployment, run the command to create `gh-pages`. Then select **Deploy from a branch**, **gh-pages**, and **/ (root)** in **Settings → Pages**. Get the published URL from that page.

When asked about another push target, mention `gh-pages` options `-o <remote>` and `-r <url>`.
