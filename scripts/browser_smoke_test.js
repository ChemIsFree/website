#!/usr/bin/env node
"use strict";

// Chromium test for the streamlined workflow. ChEMBL responses are mocked to
// test species/type/count ordering and CSV export without depending on API uptime.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const http = require("node:http");
const path = require("node:path");
const { chromium } = require("playwright");

const root = process.cwd();
const pageErrors = [];
const apiRequests = [];
const countByTarget = {
    CHEMBL123: 10,
    CHEMBL124: 450,
    CHEMBL125: 10000,
    CHEMBL126: 900
};
const activities = [
    {
        activity_id: 101, target_chembl_id: "CHEMBL124", target_organism: "Homo sapiens",
        molecule_chembl_id: "CHEMBL0001", standard_type: "IC50", standard_relation: "=",
        standard_value: "35", standard_units: "nM", pchembl_value: "7.46",
        assay_chembl_id: "CHEMBLASSAY1", assay_type: "B", assay_description: "Biochemical inhibition",
        data_validity_comment: null, potential_duplicate: false, document_chembl_id: "CHEMBL112233"
    },
    {
        activity_id: 102, target_chembl_id: "CHEMBL124", target_organism: "Homo sapiens",
        molecule_chembl_id: "CHEMBL0002", standard_type: "Ki", standard_relation: "=",
        standard_value: "80", standard_units: "nM", pchembl_value: "7.10",
        assay_chembl_id: "CHEMBLASSAY2", assay_type: "B", assay_description: "Binding inhibition",
        data_validity_comment: null, potential_duplicate: false, document_chembl_id: "CHEMBL112234"
    },
    {
        activity_id: 103, target_chembl_id: "CHEMBL124", target_organism: "Homo sapiens",
        molecule_chembl_id: "CHEMBL0003", standard_type: "EC50", standard_relation: "<",
        standard_value: "100", standard_units: "nM", pchembl_value: "7.00",
        assay_chembl_id: "CHEMBLASSAY3", assay_type: "F", assay_description: "Cellular response",
        data_validity_comment: "Potential transcription error", potential_duplicate: false,
        document_chembl_id: "CHEMBL112235"
    }
];

const contentTypes = {
    ".css": "text/css; charset=utf-8",
    ".html": "text/html; charset=utf-8",
    ".js": "text/javascript; charset=utf-8",
    ".json": "application/json; charset=utf-8",
    ".svg": "image/svg+xml",
    ".png": "image/png",
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".webp": "image/webp",
    ".woff": "font/woff",
    ".woff2": "font/woff2"
};

function startStaticServer() {
    const server = http.createServer((request, response) => {
        let pathname;
        try {
            pathname = decodeURIComponent(new URL(request.url, "http://127.0.0.1").pathname);
        } catch {
            response.writeHead(400).end("Bad URL");
            return;
        }
        if (pathname === "/") pathname = "/planner.html";
        const filePath = path.resolve(root, "." + pathname);
        if (filePath !== root && !filePath.startsWith(root + path.sep)) {
            response.writeHead(403).end("Forbidden");
            return;
        }
        fs.readFile(filePath, (error, contents) => {
            if (error) {
                response.writeHead(404).end("Not found");
                return;
            }
            response.writeHead(200, {
                "Content-Type": contentTypes[path.extname(filePath).toLowerCase()] || "application/octet-stream",
                "Cache-Control": "no-store"
            });
            response.end(contents);
        });
    });
    return new Promise((resolve, reject) => {
        server.once("error", reject);
        server.listen(0, "127.0.0.1", () => {
            resolve({ server, url: "http://127.0.0.1:" + server.address().port + "/planner.html" });
        });
    });
}

async function installMockRoutes(page) {
    // The local browser smoke test does not need Google Fonts. Fulfil the external
    // CSS import immediately so the site's local stylesheet is applied before
    // visual assertions run.
    await page.route(/^https:\/\/fonts\.googleapis\.com\//, async route => {
        await route.fulfill({ status: 200, contentType: "text/css", body: "" });
    });
    await page.route(/https:\/\/www\.ebi\.ac\.uk\/chembl\/api\/data\/target\/search\.json/, async (route) => {
        apiRequests.push(route.request().url());
        await route.fulfill({
            status: 200,
            contentType: "application/json",
            body: JSON.stringify({
                targets: [
                    { target_chembl_id: "CHEMBL123", pref_name: "GSK3 beta (human candidate A)", organism: "Homo sapiens", target_type: "SINGLE PROTEIN" },
                    { target_chembl_id: "CHEMBL124", pref_name: "GSK3 beta (human candidate B)", organism: "Homo sapiens", target_type: "SINGLE PROTEIN" },
                    { target_chembl_id: "CHEMBL125", pref_name: "GSK3 beta (mouse)", organism: "Mus musculus", target_type: "SINGLE PROTEIN" },
                    { target_chembl_id: "CHEMBL126", pref_name: "GSK3 beta-containing complex", organism: "Homo sapiens", target_type: "PROTEIN COMPLEX" }
                ]
            })
        });
    });

    await page.route(/https:\/\/www\.ebi\.ac\.uk\/chembl\/api\/data\/activity\.json/, async (route) => {
        apiRequests.push(route.request().url());
        const url = new URL(route.request().url());
        const targetId = url.searchParams.get("target_chembl_id");
        const limit = url.searchParams.get("limit");
        if (limit === "1") {
            const count = countByTarget[targetId] || 0;
            await route.fulfill({
                status: 200,
                contentType: "application/json",
                body: JSON.stringify({
                    page_meta: { limit: 1, offset: 0, total_count: count },
                    activities: count ? [{ activity_id: 1 }] : []
                })
            });
            return;
        }
        await route.fulfill({
            status: 200,
            contentType: "application/json",
            body: JSON.stringify({
                page_meta: { limit: 1000, offset: 0, total_count: activities.length },
                activities
            })
        });
    });
}

(async () => {
    const { server, url } = await startStaticServer();
    let browser;
    try {
        browser = await chromium.launch({ headless: true });
        const context = await browser.newContext({ acceptDownloads: true });
        const page = await context.newPage();
        await page.setViewportSize({ width: 1440, height: 1000 });
        page.setDefaultTimeout(15000);
        page.on("pageerror", (error) => pageErrors.push(error.message));
        await installMockRoutes(page);

        const response = await page.goto(url, { waitUntil: "domcontentloaded" });
        assert.ok(response && response.ok(), "The planner page should load.");

        const expectedNav = [
            ["tools.html", "Explore"],
            ["planner.html", "Workflow Builder"],
            ["tutorials.html", "Tutorials"],
            ["careers.html", "Careers"],
            ["news.html", "News"],
            ["compare.html", "Compare"],
            ["index.html#categories", "Categories"],
            ["about.html", "About"],
            ["contribute.html", "Contribute"],
            ["donate.html", "Donate"]
        ];
        for (const routeName of [
            "index.html", "tools.html", "tool.html", "planner.html", "tutorials.html",
            "tutorial.html", "careers.html", "news.html", "compare.html",
            "about.html", "contribute.html", "donate.html"
        ]) {
            const navResponse = await page.goto(new URL("/" + routeName, url).toString(), { waitUntil: "domcontentloaded" });
            assert.ok(navResponse && navResponse.ok(), routeName + " should load.");
            const navItems = await page.locator(".main-nav a").evaluateAll(anchors =>
                anchors.map(anchor => [anchor.getAttribute("href"), anchor.textContent.trim()])
            );
            assert.deepEqual(navItems, expectedNav, routeName + " should expose the same navigation links in the same order.");
            assert.ok(await page.locator(".main-nav a.nav-donate").isVisible(),
                routeName + " should show the Donate button.");
        }

        await page.goto(new URL("/news.html", url).toString(), { waitUntil: "domcontentloaded" });
        assert.ok(await page.locator(".news-masthead h1").isVisible(), "The Chemistry News masthead should render.");
        assert.equal(await page.locator("#news-category-filters button").count(), 7, "Chemistry News should expose all editorial category filters.");

        await page.goto(new URL("/index.html", url).toString(), { waitUntil: "domcontentloaded" });
        const suggestButton = page.locator(".hero-actions .button-secondary");
        const suggestStyle = await suggestButton.evaluate(element => {
            const style = getComputedStyle(element);
            return { color: style.color, borderColor: style.borderColor };
        });
        assert.equal(suggestStyle.color, "rgb(199, 243, 107)",
            "The homepage Suggest button should be yellow before hover.");
        assert.equal(suggestStyle.borderColor, "rgb(199, 243, 107)",
            "The homepage Suggest button border should use the Donate accent.");
        await suggestButton.hover();
        const suggestHover = await suggestButton.evaluate(element => {
            const style = getComputedStyle(element);
            return { color: style.color, background: style.backgroundColor };
        });
        assert.equal(suggestHover.background, "rgb(199, 243, 107)");
        assert.equal(suggestHover.color, "rgb(16, 17, 22)",
            "The homepage Suggest button should invert to the dark text colour on yellow hover.");

        await page.locator(".nav-donate").click();
        await page.waitForURL(/donate\.html$/);
        const donateHeading = await page.locator(".platform-editorial-grid h2").innerText();
        const kofiLink = page.locator('a[href="https://ko-fi.com/chemisfree"]');
        if (await kofiLink.count()) {
            assert.ok(await kofiLink.isVisible(), "The enabled Donate page should expose the official Ko-fi support link.");
        } else {
            assert.ok(donateHeading.includes("Donations are") && donateHeading.includes("not enabled yet"),
                "Before financial support is enabled, Donate should show its explicit status rather than a dead hash link.");
        }

        await page.goto(url, { waitUntil: "domcontentloaded" });
        assert.equal(await page.locator('input[name="objective"]').count(), 19,
            "The workflow builder should expose all 19 selectable objectives.");
        assert.equal(await page.locator('input[name="asset"]').count(), 8,
            "The workflow builder should expose all 8 existing-input choices.");
        assert.equal(await page.locator("#workflow-results").isVisible(), false,
            "Generated results should remain hidden until objectives are submitted.");
        assert.equal(await page.locator("script[src*='workflow-recipes.js'],script[src*='protocols.js']").count(), 0,
            "The legacy recipe/protocol engines should not load.");

        const artifactDirectory = path.join(root, "artifacts");
        await fs.promises.mkdir(artifactDirectory, { recursive: true });
        await page.screenshot({
            path: path.join(artifactDirectory, "planner-preview-intake.png"),
            fullPage: true,
            animations: "disabled"
        });

        await page.locator("#planner-target").fill("GSK3B");
        await page.locator("#planner-species").fill("Homo sapiens");
        await page.locator('input[name="asset"][value="target"]').check();
        await page.locator('input[name="asset"][value="compounds"]').check();
        await page.locator('input[name="preference"][value="gui-first"]').check();
        await page.locator('input[name="approach"][value="structure-based"]').check();
        for (const objective of ["docking", "interaction-analysis", "admet", "reagent-management"]) {
            await page.locator('input[name="objective"][value="' + objective + '"]').check();
        }
        assert.equal(apiRequests.length, 0,
            "Typing a target and selecting objectives must not trigger external searches automatically.");
        await page.locator("#workflow-form button[type='submit']").click();
        await page.locator("#workflow-results").waitFor({ state: "visible" });

        const taskIds = await page.locator(".workflow-step-card").evaluateAll(nodes =>
            nodes.map(node => node.getAttribute("data-task-id")));
        assert.deepEqual(taskIds, [
            "protein-structure", "pocket-analysis", "docking",
            "interaction-analysis", "admet", "reagent-management"
        ], "The planner should add missing docking prerequisites, order tasks and combine all selected objectives.");
        assert.match(await page.locator(".workflow-summary").innerText(), /GSK3B/);
        assert.match(await page.locator(".workflow-plan-note").innerText(), /automatically added prerequisite/);
        assert.match(await page.locator('[data-task-id="protein-structure"]').innerText(), /Added prerequisite/);
        assert.match(await page.locator('[data-task-id="pocket-analysis"]').innerText(), /Docking requires/);
        assert.match(await page.locator('[data-task-id="docking"]').innerText(), /CB-Dock3/);
        assert.match(await page.locator('[data-task-id="docking"] .workflow-tool-card').first().innerText(), /CB-Dock3/,
            "GUI-first must rank the featured web docking tool before CLI alternatives.");
        assert.match(await page.locator('[data-task-id="protein-structure"] .workflow-tool-card').first().innerText(), /RCSB Protein Data Bank/);
        assert.match(await page.locator('[data-task-id="reagent-management"] .workflow-tool-card').first().innerText(), /CataList/,
            "CataList must be the primary reagent-management recommendation.");
        assert.match(await page.locator('[data-task-id="reagent-management"]').innerText(), /CataList\.exe/);
        assert.match(await page.locator('[data-task-id="reagent-management"] a[href*="CataList.exe"]').getAttribute("href"),
            /releases\/download\/v1\.0\.0\/CataList\.exe/);
        assert.equal(await page.locator(".workflow-step-card").count(), 6,
            "Automatically inserted dependencies must be deduplicated.");
        for (const control of ["workflow-download-markdown", "workflow-download-json", "workflow-save-device", "workflow-load-device", "workflow-copy-share"]) {
            assert.ok(await page.locator("#" + control).isVisible(), "Missing workflow action: " + control);
        }
        const jsonDownloadPromise = page.waitForEvent("download");
        await page.locator("#workflow-download-json").click();
        const jsonDownload = await jsonDownloadPromise;
        assert.equal(jsonDownload.suggestedFilename(), "chemisfree-workflow.json");
        const markdownDownloadPromise = page.waitForEvent("download");
        await page.locator("#workflow-download-markdown").click();
        const markdownDownload = await markdownDownloadPromise;
        assert.equal(markdownDownload.suggestedFilename(), "chemisfree-workflow.md");
        await page.locator("#workflow-save-device").click();
        assert.equal(await page.locator("#workflow-save-device").innerText(), "Saved");
        assert.ok(await page.evaluate(() => Boolean(localStorage.getItem("chemisfree.savedWorkflow.v1"))),
            "Saving a workflow should persist a local snapshot in the browser.");
        await page.locator("#workflow-results").scrollIntoViewIfNeeded();
        await page.screenshot({
            path: path.join(artifactDirectory, "planner-preview-generated-workflow.png"),
            fullPage: false,
            animations: "disabled"
        });

        // An existing complex should skip docking; measured bioactivity should skip acquisition.
        await page.locator("#reset-workflow").click();
        await page.locator("#planner-target").fill("GSK3B");
        await page.locator('input[name="asset"][value="complex"]').check();
        await page.locator('input[name="asset"][value="activity"]').check();
        await page.locator('input[name="objective"][value="interaction-analysis"]').check();
        await page.locator('input[name="objective"][value="qsar"]').check();
        await page.locator("#workflow-form button[type='submit']").click();
        const shortcutIds = await page.locator(".workflow-step-card").evaluateAll(nodes =>
            nodes.map(node => node.getAttribute("data-task-id")));
        assert.deepEqual(shortcutIds, ["interaction-analysis", "qsar"],
            "Existing complex and activity data should remove unnecessary docking and data-acquisition stages.");

        // Test the optional ChEMBL target finder and provenance-preserving CSV export.
        await page.locator("#reset-workflow").click();
        await page.locator("#planner-target").fill("GSK3B");
        await page.locator('input[name="objective"][value="bioactivity-data"]').check();
        await page.locator("#workflow-form button[type='submit']").click();
        assert.equal(await page.locator("#chembl-target-search").count(), 1);
        await page.locator("#chembl-target-search").click();
        await page.waitForFunction(() => {
            const status = document.querySelector("#chembl-finder-status");
            return status && status.textContent.startsWith("Showing ");
        });
        assert.equal(await page.locator(".workflow-chembl-target").count(), 4,
            "The ChEMBL selector should display candidate target records.");
        const firstCandidate = await page.locator(".workflow-chembl-target").first().innerText();
        assert.match(firstCandidate, /CHEMBL124/);
        assert.match(firstCandidate, /450 IC₅₀\/Kᵢ\/EC₅₀ records/);
        assert.ok(firstCandidate.includes("Homo sapiens"),
            "The preferred human single-protein record should rank first.");
        assert.ok(apiRequests.some((item) => item.includes("target/search.json")),
            "The explicit search button should retrieve target candidates.");

        await page.locator(".workflow-chembl-target").first().locator("button").click();
        assert.match(await page.locator("#chembl-selected-target").innerText(), /CHEMBL124/);
        assert.equal(await page.locator('input[name="chembl-endpoint"]:checked').count(), 3,
            "IC50, Ki and EC50 should all be selectable by default.");

        const downloadPromise = page.waitForEvent("download");
        await page.locator("#download-chembl-activities").click();
        const download = await downloadPromise;
        const csvPath = path.join(artifactDirectory, "test-activity-export.csv");
        await download.saveAs(csvPath);
        const csv = await fs.promises.readFile(csvPath, "utf8");
        assert.match(csv, /"standard_type"/);
        assert.match(csv, /"IC50"/);
        assert.match(csv, /"Ki"/);
        assert.match(csv, /"EC50"/);
        assert.match(csv, /"CHEMBLASSAY1"/);
        assert.match(csv, /"CHEMBL112235"/);
        assert.match(await page.locator("#chembl-download-status").innerText(), /Downloaded 3 activity observations/);
        assert.deepEqual(pageErrors, [], "No JavaScript errors should occur while using the planner.");

        // Dedicated tutorial library: core toolbox, category index and practical detail pages.
        const tutorialPage = await context.newPage();
        tutorialPage.on("pageerror", (error) => pageErrors.push(error.message));
        const tutorialResponse = await tutorialPage.goto(new URL("/tutorials.html", url).toString(), { waitUntil: "domcontentloaded" });
        assert.ok(tutorialResponse && tutorialResponse.ok(), "The Tutorials page should load as a standalone page.");
        assert.match(tutorialPage.url(), /\/tutorials\.html$/);
        await tutorialPage.locator(".tutorial-core-card").first().waitFor({ state: "visible" });
        assert.equal(await tutorialPage.locator(".tutorial-core-card").count(), 6,
            "The top everyday-tool shelf should show six cross-cutting tools.");
        assert.equal(await tutorialPage.locator(".tutorial-core-card h3").filter({ hasText: "PyMOL" }).count(), 1);
        assert.equal(await tutorialPage.locator(".tutorial-core-card h3").filter({ hasText: "DataWarrior" }).count(), 1);
        assert.equal(await tutorialPage.locator(".tutorial-core-card h3").filter({ hasText: "CataList" }).count(), 1);
        assert.equal(await tutorialPage.locator("[data-tutorial-tab]").count(), 2,
            "The Tutorials page should expose Tool tutorials and Research playbooks segments.");
        await tutorialPage.locator("#tutorial-tab-playbooks").click();
        assert.equal(await tutorialPage.locator("#tutorial-tab-playbooks").getAttribute("aria-selected"), "true");
        assert.equal(await tutorialPage.locator("#tutorial-playbooks-panel .playbook-card").count(), 6,
            "All six research playbooks should be available within the Tutorials page.");
        assert.equal(await tutorialPage.locator('#tutorial-playbooks-panel .playbook-card a[href*="objectives="]').count(), 6);
        await tutorialPage.locator("#tutorial-tab-guides").click();
        assert.equal(await tutorialPage.locator("#tutorial-tab-guides").getAttribute("aria-selected"), "true");
        assert.ok(await tutorialPage.locator(".tutorial-index-card").count() >= 71,
            "The tutorial library should contain all curated subcategory pathways.");
        assert.equal(await tutorialPage.locator("#tutorial-filters button").count(), 16,
            "The tutorial library should provide All, 14 categories and Additional guides.");
        assert.ok(await tutorialPage.locator('.tutorial-core-card a[href="tutorial.html?id=pymol"]').count() === 1,
            "The PyMOL general-use card should open its dedicated guide.");

        await tutorialPage.locator("#tutorial-search").fill("AiZynthFinder");
        assert.equal(await tutorialPage.locator(".tutorial-index-card:visible").count(), 1,
            "Tutorial search should filter the guide entries by tool name.");
        assert.ok(await tutorialPage.locator('.tutorial-index-card:visible a[href="tutorial.html?id=aizynthfinder"]').count() === 1);
        await tutorialPage.locator("#tutorial-search").fill("");
        await tutorialPage.locator('#tutorial-filters button[data-area="Retrosynthesis"]').click();
        assert.equal(await tutorialPage.locator(".tutorial-index-card:visible").count(), 2,
            "Retrosynthesis filter should show AiZynthFinder and RetroBioCat guides.");
        assert.deepEqual(pageErrors, [], "No JavaScript errors should occur on the Tutorials index.");

        const pymolResponse = await tutorialPage.goto(new URL("/tutorial.html?id=pymol", url).toString(), { waitUntil: "domcontentloaded" });
        assert.ok(pymolResponse && pymolResponse.ok(), "The dedicated PyMOL guide should load.");
        await tutorialPage.locator("#guide-steps .guide-step").first().waitFor();
        assert.match(await tutorialPage.locator("#guide-title").innerText(), /PyMOL/);
        assert.equal(await tutorialPage.locator("#guide-steps .guide-step").count(), 7,
            "The PyMOL page should show the complete step-by-step workflow.");
        assert.ok(await tutorialPage.locator(".guide-code-block").count() >= 5,
            "The beginner PyMOL guide should include multiple copyable code examples.");
        const pymolCode = await tutorialPage.locator(".guide-code-block code").allInnerTexts();
        assert.ok(pymolCode.some(code => code.includes("fetch 4hhb")));
        assert.ok(pymolCode.some(code => code.includes("cealign")));
        assert.ok(pymolCode.some(code => code.includes("distance polar_contacts")));
        assert.ok(pymolCode.some(code => code.includes("save binding_site_session.pse")));
        assert.ok(await tutorialPage.locator("[data-copy-code]").count() >= 5,
            "Each PyMOL code panel should expose a copy action.");

        const rcsbResponse = await tutorialPage.goto(new URL("/tutorial.html?id=rcsb-pdb", url).toString(), { waitUntil: "domcontentloaded" });
        assert.ok(rcsbResponse && rcsbResponse.ok(), "The dedicated RCSB PDB guide should load.");
        assert.match(await tutorialPage.locator("#guide-title").innerText(), /RCSB PDB/);
        assert.deepEqual(pageErrors, [], "No JavaScript errors should occur on dedicated tutorial pages.");

        await tutorialPage.goto(new URL("/tutorials.html#research-playbooks", url).toString(), { waitUntil: "domcontentloaded" });
        assert.equal(await tutorialPage.locator("#tutorial-tab-playbooks").getAttribute("aria-selected"), "true",
            "The Research Playbooks segment should open directly from its shared URL.");
        await tutorialPage.locator("#tutorial-playbooks-panel .playbook-card").first().waitFor();
        await tutorialPage.goto(new URL("/tutorials.html", url).toString(), { waitUntil: "domcontentloaded" });
        await tutorialPage.locator(".tutorial-index-card").first().waitFor();
        await tutorialPage.screenshot({
            path: path.join(artifactDirectory, "planner-preview-tutorials.png"),
            fullPage: true,
            animations: "disabled"
        });
        await tutorialPage.close();

        // Catalogue smoke test: categories, all entries, and separate resource sections.

        const catalogueResponse = await page.goto(new URL("/tools.html", url).toString(), { waitUntil: "domcontentloaded" });
        assert.ok(catalogueResponse && catalogueResponse.ok(), "The catalogue page should load.");
        await page.locator(".catalogue-tool-card").first().waitFor();
        const directBadge = page.locator(".catalogue-card-status-link").first();
        assert.ok(await directBadge.count() > 0, "At least one access badge should link directly to a provider.");
        const directBadgeUrl = await directBadge.getAttribute("href");
        assert.match(directBadgeUrl || "", /^https?:\/\//i, "An access badge should open a provider URL.");
        assert.equal(await directBadge.getAttribute("target"), "_blank");
        assert.ok(!String(directBadgeUrl).includes("tool.html?id="),
            "Access badges should open the provider, not the internal detail page.");
        const allListed = Number((await page.locator("#all-count").innerText()).replace(/,/g, ""));
        assert.ok(allListed > 0, "The full catalogue count should be available.");
        assert.equal(await page.locator('[data-view="featured"], [data-view="all"]').count(), 2,
            "The catalogue should offer Featured selection and All listed tools.");
        assert.equal(await page.locator('[data-view="featured"]').getAttribute("aria-pressed"), "true",
            "Featured selection should be the default view.");
        const featuredCount = Number((await page.locator("#featured-count").innerText()).replace(/,/g, ""));
        assert.ok(featuredCount > 0, "The curated featured count should be available.");
        assert.equal(await page.locator("#category-filters [data-domain]").count(), 15,
            "The category row should expose All categories and exactly 14 functional categories.");
        const expectedCategories = [
            "Target Identification", "Protein Structures", "Visualization", "Binding Pockets",
            "Structure-Based", "Molecular Dynamics", "Cheminformatics", "De Novo Design",
            "Ligand-Based and QSAR", "ADMET Prediction", "Retrosynthesis",
            "Nomenclature and Format Conversion", "Libraries and Datasets", "Organization"
        ];
        const visibleCategories = await page.locator("#category-filters [data-domain]:not([data-domain=''])").allInnerTexts();
        expectedCategories.forEach(label => {
            assert.ok(visibleCategories.some(item => item.startsWith(label)),
                "Missing functional category: " + label);
        });
        assert.ok(await page.locator("#access-filters [data-access='open-source']").isVisible());
        assert.ok(await page.locator("#access-filters [data-access='free']").isVisible());

        const expectedFeaturedCards = await page.evaluate(async () => {
            const [toolsResponse, featuredResponse] = await Promise.all([
                fetch("data/tools.json"),
                fetch("data/featured_tools.json")
            ]);
            const tools = await toolsResponse.json();
            const featured = await featuredResponse.json();
            const featuredIds = new Set(Object.values(featured.domains || {})
                .flatMap(entry => Array.isArray(entry.tools) ? entry.tools : []));
            // Featured view contains shortlisted applications plus every resource.
            return tools.filter(tool => tool.catalogue === "resource" || featuredIds.has(String(tool.id || ""))).length;
        });
        const totalCards = await page.locator(".catalogue-tool-card").count();
        assert.equal(totalCards, expectedFeaturedCards,
            "The default view should show featured applications plus all supporting resources.");
        await page.locator('[data-view="all"]').click();
        assert.equal(await page.locator(".catalogue-tool-card").count(), allListed,
            "The All listed tools view should expose the full registry.");
        await page.locator('[data-view="featured"]').click();
        assert.equal(await page.locator(".catalogue-tool-card").count(), expectedFeaturedCards,
            "Switching back should restore featured applications plus all supporting resources.");
        const cardLinks = await page.locator(".catalogue-tool-card h3 a").evaluateAll(nodes => nodes.map(node => node.getAttribute("href")));
        assert.equal(new Set(cardLinks).size, cardLinks.length, "Each entry should appear only once in the All categories view.");

        const sectionTitles = await page.locator("#catalogue-grid .catalogue-card-section-heading h3").allInnerTexts();
        assert.ok(sectionTitles.length >= 2, "The catalogue should have separate tool and resource sections.");
        assert.equal(sectionTitles[0], "Tools", "Applications must be shown first.");
        assert.equal(sectionTitles[sectionTitles.length - 1], "Libraries & datasets",
            "Libraries, databases, and datasets must be shown after tools.");

        await page.evaluate(() => window.scrollTo(0, 700));
        await page.screenshot({
            path: path.join(artifactDirectory, "planner-preview-catalogue.png"),
            fullPage: false,
            animations: "disabled"
        });

        await page.locator('#category-filters [data-domain="structure-based"]').click();
        assert.ok(await page.locator(".catalogue-tool-card").count() > 0,
            "Choosing a new functional category should filter the cards.");
        const getVisibleResourceIds = () => page.evaluate(() => {
            const section = Array.from(document.querySelectorAll(".catalogue-card-section"))
                .find(item => item.querySelector(".catalogue-card-section-heading h3")?.textContent.trim() === "Libraries & datasets");
            return section ? Array.from(section.querySelectorAll(".catalogue-tool-card h3 a"))
                .map(link => new URL(link.href).searchParams.get("id")).filter(Boolean).sort() : [];
        });
        const featuredResources = await getVisibleResourceIds();
        await page.locator('[data-view="all"]').click();
        const allListedResources = await getVisibleResourceIds();
        assert.deepEqual(allListedResources, featuredResources,
            "The Libraries & datasets section must be identical in Featured and All listed views for a category.");
        await page.locator('[data-view="featured"]').click();
        assert.match(await page.locator("#active-filter-summary").innerText(), /STRUCTURE-BASED/);
        const selectedTitles = await page.locator("#catalogue-grid .catalogue-card-section-heading h3").allInnerTexts();
        assert.equal(selectedTitles[0], "Tools", "Filtered tools should stay in the upper section.");
        await page.locator('#category-filters [data-domain="cheminformatics"]').click();
        assert.ok(await page.locator("#cheminformatics-subcategory-section").isVisible(),
            "Cheminformatics should display its workflow subcategory chips.");
        assert.equal(await page.locator("#cheminformatics-subcategory-filters [data-subcategory]").count(), 4,
            "Cheminformatics should show All subcategories plus three workflow filters.");
        const getVisibleCheminformaticsAppIds = () => page.evaluate(() => {
            const section = Array.from(document.querySelectorAll(".catalogue-card-section"))
                .find(item => item.querySelector(".catalogue-card-section-heading h3")?.textContent.trim() === "Tools");
            return section ? Array.from(section.querySelectorAll(".catalogue-tool-card h3 a"))
                .map(link => new URL(link.href).searchParams.get("id")).filter(Boolean).sort() : [];
        });
        assert.deepEqual(await getVisibleCheminformaticsAppIds(), [
            "assayer-opsin", "catalist", "chembl-beaker", "datawarrior",
            "dimorphite-dl", "ketcher", "knime", "open-babel"
        ], "Cheminformatics should show only the eight curated applications.");
        await page.locator('#cheminformatics-subcategory-filters [data-subcategory="structure-drawing-conversion-name-resolution"]').click();
        assert.deepEqual(await getVisibleCheminformaticsAppIds(),
            ["assayer-opsin", "ketcher", "open-babel"],
            "The structure editing/conversion filter should return exactly its three tools.");
        assert.equal(new URL(page.url()).searchParams.get("subcategory"),
            "structure-drawing-conversion-name-resolution",
            "The Cheminformatics subcategory should be shareable through the URL.");
        await page.locator('#cheminformatics-subcategory-filters [data-subcategory=""]').click();


        await page.locator('#category-filters [data-domain="de-novo-design"]').click();
        assert.ok(await page.locator("#de-novo-design-subcategory-section").isVisible(),
            "De Novo Design should display its workflow subcategory chips.");
        assert.equal(await page.locator("#de-novo-design-subcategory-filters [data-subcategory]").count(), 4,
            "De Novo Design should show All subcategories plus three workflow filters.");
        const getVisibleDeNovoAppIds = () => page.evaluate(() => {
            const section = Array.from(document.querySelectorAll(".catalogue-card-section"))
                .find(item => item.querySelector(".catalogue-card-section-heading h3")?.textContent.trim() === "Tools");
            return section ? Array.from(section.querySelectorAll(".catalogue-tool-card h3 a"))
                .map(link => new URL(link.href).searchParams.get("id")).filter(Boolean).sort() : [];
        });
        assert.deepEqual(await getVisibleDeNovoAppIds(), [
            "crem-pharm", "drugex", "fragmenstein", "reinvent4", "rxnflow", "synthemol"
        ], "De Novo Design should show only the six curated applications.");
        await page.locator('#de-novo-design-subcategory-filters [data-subcategory="goal-directed-multiobjective-generation"]').click();
        assert.deepEqual(await getVisibleDeNovoAppIds(),
            ["drugex", "reinvent4"],
            "The goal-directed generation filter should return exactly its two tools.");
        assert.equal(new URL(page.url()).searchParams.get("subcategory"),
            "goal-directed-multiobjective-generation",
            "The De Novo Design subcategory should be shareable through the URL.");
        await page.locator('#de-novo-design-subcategory-filters [data-subcategory=""]').click();

        await page.locator('#category-filters [data-domain="ligand-based-qsar"]').click();
        assert.ok(await page.locator("#ligand-based-qsar-subcategory-section").isVisible(),
            "Ligand-Based and QSAR should display its workflow subcategory chips.");
        assert.equal(await page.locator("#ligand-based-qsar-subcategory-filters [data-subcategory]").count(), 4,
            "Ligand-Based and QSAR should show All subcategories plus three workflow filters.");
        const getVisibleLigandBasedQsarAppIds = () => page.evaluate(() => {
            const section = Array.from(document.querySelectorAll(".catalogue-card-section"))
                .find(item => item.querySelector(".catalogue-card-section-heading h3")?.textContent.trim() === "Tools");
            return section ? Array.from(section.querySelectorAll(".catalogue-tool-card h3 a"))
                .map(link => new URL(link.href).searchParams.get("id")).filter(Boolean).sort() : [];
        });
        assert.deepEqual(await getVisibleLigandBasedQsarAppIds(), [
            "assayer-qsprpred", "chemprop", "datawarrior", "ochem",
            "pharmit", "psearch", "qsartuna", "ranqsar", "swisssimilarity", "vega"
        ], "Ligand-Based and QSAR should show only the ten curated applications.");
        await page.locator('#ligand-based-qsar-subcategory-filters [data-subcategory="qsar-model-development-prediction"]').click();
        assert.deepEqual(await getVisibleLigandBasedQsarAppIds(),
            ["assayer-qsprpred", "chemprop", "ochem", "qsartuna", "ranqsar", "vega"],
            "The QSAR model-development filter should return exactly its five applications.");
        assert.equal(new URL(page.url()).searchParams.get("subcategory"),
            "qsar-model-development-prediction",
            "The Ligand-Based and QSAR subcategory should be shareable through the URL.");
        await page.locator('#ligand-based-qsar-subcategory-filters [data-subcategory=""]').click();
        const ligandBasedResourceIds = await getVisibleResourceIds();
        assert.ok(ligandBasedResourceIds.includes("datasail") && ligandBasedResourceIds.includes("qsardb"),
            "DataSAIL and QsarDB should remain visible as supporting resources.");

        await page.locator('#category-filters [data-domain="admet-prediction"]').click();
        assert.ok(await page.locator("#admet-prediction-subcategory-section").isVisible(),
            "ADMET Prediction should display its workflow subcategory chips.");
        assert.equal(await page.locator("#admet-prediction-subcategory-filters [data-subcategory]").count(), 5,
            "ADMET should show All subcategories plus four workflow filters.");
        const getVisibleAdmetAppIds = () => page.evaluate(() => {
            const section = Array.from(document.querySelectorAll(".catalogue-card-section"))
                .find(item => item.querySelector(".catalogue-card-section-heading h3")?.textContent.trim() === "Tools");
            return section ? Array.from(section.querySelectorAll(".catalogue-tool-card h3 a"))
                .map(link => new URL(link.href).searchParams.get("id")).filter(Boolean).sort() : [];
        });
        assert.deepEqual(await getVisibleAdmetAppIds(), [
            "admet-ai", "admetica", "admetlab-3-0", "admetsar3", "admetshiny",
            "assayer-open-systems-pharmacology-pk-sim-mobi", "assayer-opera", "biotransformer", "deep-pk",
            "pkcsm", "protox-3-0", "swissadme"
        ], "ADMET Prediction should show only the twelve curated applications.");
        await page.locator('#admet-prediction-subcategory-filters [data-subcategory="multi-endpoint-adme-profiling"]').click();
        assert.deepEqual(await getVisibleAdmetAppIds(), [
            "admet-ai", "admetica", "admetlab-3-0", "admetsar3", "admetshiny", "deep-pk", "pkcsm", "swissadme"
        ], "The multi-endpoint ADME filter should return exactly its eight applications.");
        assert.equal(new URL(page.url()).searchParams.get("subcategory"),
            "multi-endpoint-adme-profiling",
            "The ADMET subcategory should be shareable through the URL.");
        await page.locator('#admet-prediction-subcategory-filters [data-subcategory=""]').click();
        const admetResourceIds = await getVisibleResourceIds();
        for (const id of ["b3db", "dilirank", "herg-central", "openadmet-models", "tox21", "vnn-admet"]) {
            assert.ok(admetResourceIds.includes(id),
                "ADMET supporting resource should remain visible: " + id);
        }

        await page.locator('#category-filters [data-domain="retrosynthesis"]').click();
        assert.ok(await page.locator("#retrosynthesis-subcategory-section").isVisible(),
            "Retrosynthesis should display its workflow subcategory chips.");
        assert.equal(await page.locator("#retrosynthesis-subcategory-filters [data-subcategory]").count(), 3,
            "Retrosynthesis should show All subcategories plus two workflow filters.");
        const getVisibleRetrosynthesisAppIds = () => page.evaluate(() => {
            const section = Array.from(document.querySelectorAll(".catalogue-card-section"))
                .find(item => item.querySelector(".catalogue-card-section-heading h3")?.textContent.trim() === "Tools");
            return section ? Array.from(section.querySelectorAll(".catalogue-tool-card h3 a"))
                .map(link => new URL(link.href).searchParams.get("id")).filter(Boolean).sort() : [];
        });
        assert.deepEqual(await getVisibleRetrosynthesisAppIds(), [
            "aizynthfinder", "assayer-askcos", "assayer-ibm-rxn-for-chemistry",
            "assayer-synplanner", "renkin", "retrobiocat", "rxn-sandbox"
        ], "Retrosynthesis should show only the seven curated applications.");
        await page.locator('#retrosynthesis-subcategory-filters [data-subcategory="multi-step-retrosynthetic-route-planning"]').click();
        assert.deepEqual(await getVisibleRetrosynthesisAppIds(), [
            "aizynthfinder", "assayer-askcos", "assayer-ibm-rxn-for-chemistry",
            "assayer-synplanner", "renkin", "rxn-sandbox"
        ], "The multi-step route-planning filter should return exactly its six applications.");
        assert.equal(new URL(page.url()).searchParams.get("subcategory"),
            "multi-step-retrosynthetic-route-planning",
            "The retrosynthesis workflow filter should be shareable through the URL.");
        await page.locator('#retrosynthesis-subcategory-filters [data-subcategory=""]').click();
        await page.locator('#retrosynthesis-subcategory-filters [data-subcategory="biocatalytic-pathway-planning"]').click();
        assert.deepEqual(await getVisibleRetrosynthesisAppIds(), ["retrobiocat"],
            "The biocatalytic planning filter should return only RetroBioCat.");
        await page.locator('#retrosynthesis-subcategory-filters [data-subcategory=""]').click();
        const retrosynthesisResourceIds = await getVisibleResourceIds();
        for (const id of [
            "assayer-aizynthmodels", "assayer-syntheseus", "linchemin",
            "assayer-paroutes", "assayer-retrorules", "rascore", "br-sascore",
            "scscore", "syba", "uspto-reaction-dataset"
        ]) {
            assert.ok(retrosynthesisResourceIds.includes(id),
                "Retrosynthesis supporting resource should remain visible: " + id);
        }


        await page.locator('#category-filters [data-domain="nomenclature-format-conversion"]').click();
        assert.ok(await page.locator("#nomenclature-format-conversion-subcategory-section").isVisible(),
            "Nomenclature and Format Conversion should display its workflow subcategory chips.");
        assert.equal(await page.locator("#nomenclature-format-conversion-subcategory-filters [data-subcategory]").count(), 6,
            "Nomenclature and Format Conversion should show All subcategories plus five workflows.");
        const getVisibleNomenclatureAppIds = () => page.evaluate(() => {
            const section = Array.from(document.querySelectorAll(".catalogue-card-section"))
                .find(item => item.querySelector(".catalogue-card-section-heading h3")?.textContent.trim() === "Tools");
            return section ? Array.from(section.querySelectorAll(".catalogue-tool-card h3 a"))
                .map(link => new URL(link.href).searchParams.get("id")).filter(Boolean).sort() : [];
        });
        assert.deepEqual(await getVisibleNomenclatureAppIds(), [
            "assayer-opsin", "catalist", "iupac-name", "nci-chemical-identifier-resolver",
            "open-babel", "openclatura", "orthonym", "pubchem-identifier-exchange"
        ], "Nomenclature and Format Conversion should show only the eight curated applications.");
        const nomenclatureFilters = [
            ["integrated-identity-and-file-workflows", ["catalist"]],
            ["name-to-structure-resolution", ["assayer-opsin", "nci-chemical-identifier-resolver"]],
            ["structure-to-iupac-name-generation", ["openclatura", "orthonym"]],
            ["bidirectional-browser-nomenclature", ["iupac-name"]],
            ["molecular-file-and-batch-identifier-conversion", ["open-babel", "pubchem-identifier-exchange"]]
        ];
        for (const [subcategory, expectedIds] of nomenclatureFilters) {
            await page.locator('#nomenclature-format-conversion-subcategory-filters [data-subcategory="' + subcategory + '"]').click();
            assert.deepEqual(await getVisibleNomenclatureAppIds(), expectedIds.slice().sort(),
                "The " + subcategory + " filter should return exactly its curated applications.");
            assert.equal(new URL(page.url()).searchParams.get("subcategory"), subcategory,
                "The nomenclature/conversion workflow should be shareable through the URL.");
        }
        const nomenclatureResourceIds = await getVisibleResourceIds();
        for (const id of ["rdkit", "cdk", "inchi-software", "pubchem"]) {
            assert.ok(nomenclatureResourceIds.includes(id),
                "Nomenclature and Format Conversion supporting resource should remain visible: " + id);
        }

        await page.locator('#category-filters [data-domain="libraries-datasets"]').click();
        assert.equal(new URL(page.url()).searchParams.has("subcategory"), false,
            "Changing from a selected nomenclature subcategory must reset the category-specific filter.");
        assert.ok(await page.locator("#libraries-datasets-subcategory-section").isVisible(),
            "Libraries and Datasets should display its resource subcategory filters.");
        assert.equal(await page.locator("#libraries-datasets-subcategory-filters [data-subcategory]").count(), 10,
            "Libraries and Datasets should show All plus nine resource subcategories.");
        const getOrderedLibrariesDatasetsIds = () => page.evaluate(() => {
            const section = Array.from(document.querySelectorAll(".catalogue-card-section"))
                .find(item => item.querySelector(".catalogue-card-section-heading h3")?.textContent.trim() === "Libraries & datasets");
            return section ? Array.from(section.querySelectorAll(".catalogue-tool-card h3 a"))
                .map(link => new URL(link.href).searchParams.get("id")).filter(Boolean) : [];
        });
        const librariesDatasetsIds = await getOrderedLibrariesDatasetsIds();
        assert.equal(librariesDatasetsIds.length, 67,
            "Libraries and Datasets should expose 67 selected supporting resources.");
        assert.deepEqual(librariesDatasetsIds.slice(0, 6), [
            "rdkit", "deepchem", "therapeutics-data-commons", "cdk", "datamol", "molfeat"
        ], "The most broadly useful libraries should appear first.");
        const librariesDatasetsToolIds = await page.evaluate(() => {
            const section = Array.from(document.querySelectorAll(".catalogue-card-section"))
                .find(item => item.querySelector(".catalogue-card-section-heading h3")?.textContent.trim() === "Tools");
            return section ? Array.from(section.querySelectorAll(".catalogue-tool-card h3 a"))
                .map(link => new URL(link.href).searchParams.get("id")).filter(Boolean) : [];
        });
        assert.deepEqual(librariesDatasetsToolIds, ["dubs"],
            "DUBS should be the sole separate application in Libraries and Datasets.");

        await page.locator('#libraries-datasets-subcategory-filters [data-subcategory="core-cheminformatics-libraries"]').click();
        assert.deepEqual(await getVisibleResourceIds(), [
            "cdk", "cdpkit", "datamol", "molfeat", "rdkit", "scikit-mol"
        ], "The core cheminformatics subcategory should return exactly its six curated libraries in priority order.");
        assert.equal(new URL(page.url()).searchParams.get("subcategory"), "core-cheminformatics-libraries",
            "The library subcategory selection should be shareable through the URL.");

        await page.locator('#libraries-datasets-subcategory-filters [data-subcategory="admet-qsar-benchmarks"]').click();
        const admetBenchmarkIds = await getVisibleResourceIds();
        for (const id of ["b3db", "moleculenet", "qmugs", "tdc-admet-benchmarks"]) {
            assert.ok(admetBenchmarkIds.includes(id),
                "The ADMET/QSAR benchmark section should include " + id + ".");
        }
        assert.equal(admetBenchmarkIds.length, 10,
            "ADMET/QSAR benchmark section should show ten selected resources.");

        await page.locator('#libraries-datasets-subcategory-filters [data-subcategory="structure-based-benchmarks"]').click();
        const dockingBenchmarkIds = await getVisibleResourceIds();
        for (const id of ["lit-pcba", "posebusters-benchmark", "pdbbind", "plinder"]) {
            assert.ok(dockingBenchmarkIds.includes(id),
                "The structure-based benchmark section should include " + id + ".");
        }
        assert.equal(dockingBenchmarkIds.length, 11,
            "The structure-based benchmark section should show eleven selected resources.");

        await page.locator('#libraries-datasets-subcategory-filters [data-subcategory=""]').click();
        await page.locator('[data-view="all"]').click();
        assert.deepEqual(await getOrderedLibrariesDatasetsIds(), librariesDatasetsIds,
            "All listed view must retain the same curated resource selection and priority order.");
        await page.locator('[data-view="featured"]').click();

        await page.locator('#category-filters [data-domain="organization"]').click();
        assert.ok(await page.locator("#organization-subcategory-section").isVisible(),
            "Organization should display its workflow subcategory filters.");
        assert.equal(await page.locator("#organization-subcategory-filters [data-subcategory]").count(), 5,
            "Organization should show All plus four workflow areas.");
        const getOrganizationToolIds = () => page.evaluate(() => {
            const section = Array.from(document.querySelectorAll(".catalogue-card-section"))
                .find(item => item.querySelector(".catalogue-card-section-heading h3")?.textContent.trim() === "Tools");
            return section ? Array.from(section.querySelectorAll(".catalogue-tool-card h3 a"))
                .map(link => new URL(link.href).searchParams.get("id")).filter(Boolean) : [];
        });
        const getOrganizationResourceIds = () => page.evaluate(() => {
            const section = Array.from(document.querySelectorAll(".catalogue-card-section"))
                .find(item => item.querySelector(".catalogue-card-section-heading h3")?.textContent.trim() === "Supporting resources");
            return section ? Array.from(section.querySelectorAll(".catalogue-tool-card h3 a"))
                .map(link => new URL(link.href).searchParams.get("id")).filter(Boolean) : [];
        });
        const organizationToolIds = await getOrganizationToolIds();
        assert.deepEqual(organizationToolIds, [
            "catalist", "datawarrior", "open-enventory", "chemotion-eln",
            "elabftw", "openbis", "knime", "nextflow", "zenodo"
        ], "CataList and DataWarrior should lead the small Organization application shortlist.");
        assert.deepEqual(await getOrganizationResourceIds(), ["chemotion-repository"],
            "Chemotion Repository should appear separately as a supporting resource.");

        await page.locator('#organization-subcategory-filters [data-subcategory="chemical-inventory-and-compound-data"]').click();
        assert.deepEqual(await getOrganizationToolIds(), ["catalist", "datawarrior", "open-enventory"],
            "The chemical inventory and compound-data group should contain its three selected tools.");
        assert.deepEqual(await getOrganizationResourceIds(), []);
        assert.equal(new URL(page.url()).searchParams.get("subcategory"), "chemical-inventory-and-compound-data",
            "Organization workflow filters should be shareable through the URL.");

        await page.locator('#organization-subcategory-filters [data-subcategory="electronic-lab-notebooks-and-lab-data-management"]').click();
        assert.deepEqual(await getOrganizationToolIds(), ["chemotion-eln", "elabftw", "openbis"],
            "The electronic lab notebook group should contain Chemotion ELN, eLabFTW and openBIS.");

        await page.locator('#organization-subcategory-filters [data-subcategory="workflow-construction-and-orchestration"]').click();
        assert.deepEqual(await getOrganizationToolIds(), ["knime", "nextflow"],
            "The workflow group should contain KNIME and Nextflow.");

        await page.locator('#organization-subcategory-filters [data-subcategory="research-data-repositories-and-archiving"]').click();
        assert.deepEqual(await getOrganizationToolIds(), ["zenodo"],
            "Zenodo should appear in the research-data archiving group.");
        assert.deepEqual(await getOrganizationResourceIds(), ["chemotion-repository"],
            "Chemotion Repository should share the research-data archiving group.");
        assert.equal(new URL(page.url()).searchParams.get("subcategory"), "research-data-repositories-and-archiving");

        await page.locator('#organization-subcategory-filters [data-subcategory=""]').click();
        await page.locator('[data-view="all"]').click();
        assert.deepEqual(await getOrganizationToolIds(), organizationToolIds,
            "All listed view should preserve the curated Organization tools and their priority order.");
        await page.locator('[data-view="featured"]').click();



        const getVisibleAppIds = () => page.evaluate(() => {
            const section = Array.from(document.querySelectorAll(".catalogue-card-section"))
                .find(item => item.querySelector(".catalogue-card-section-heading h3")?.textContent.trim() === "Tools");
            return section ? Array.from(section.querySelectorAll(".catalogue-tool-card h3 a"))
                .map(link => new URL(link.href).searchParams.get("id")).filter(Boolean) : [];
        });
        const getEarlyDiscoveryResourceIds = () => page.evaluate(() => {
            const section = Array.from(document.querySelectorAll(".catalogue-card-section"))
                .find(item => item.querySelector(".catalogue-card-section-heading h3")?.textContent.trim() === "Libraries & datasets");
            return section ? Array.from(section.querySelectorAll(".catalogue-tool-card h3 a"))
                .map(link => new URL(link.href).searchParams.get("id")).filter(Boolean) : [];
        });

        await page.locator('#category-filters [data-domain="target-identification"]').click();
        await page.locator('[data-view="all"]').click();
        assert.ok(await page.locator("#target-identification-subcategory-section").isVisible(),
            "Target Identification should display its subcategory filters.");
        assert.equal(await page.locator("#target-identification-subcategory-filters [data-subcategory]").count(), 6,
            "Target Identification should show All plus five workflow groups.");
        assert.ok((await getVisibleAppIds()).includes("assayer-cansar"),
            "Target evidence tools should remain in the Target Identification category.");
        await page.locator('#target-identification-subcategory-filters [data-subcategory="ligand-based-target-prediction"]').click();
        const targetPredictionIds = await getVisibleAppIds();
        assert.ok(targetPredictionIds.includes("assayer-chembl-multitask-target-prediction") &&
            targetPredictionIds.includes("assayer-swisstargetprediction"),
            "The ligand-based target-prediction group should contain ChEMBL multitask prediction and SwissTargetPrediction.");
        assert.equal(new URL(page.url()).searchParams.get("subcategory"), "ligand-based-target-prediction");
        await page.locator('#target-identification-subcategory-filters [data-subcategory="target-and-disease-evidence-databases"]').click();
        const targetEvidenceResourceIds = await getEarlyDiscoveryResourceIds();
        assert.ok(targetEvidenceResourceIds.includes("drugbank") && targetEvidenceResourceIds.includes("uniprot"),
            "Target and disease evidence resources should be filtered with their matching subcategory.");

        await page.locator('#category-filters [data-domain="protein-structures"]').click();
        await page.locator('[data-view="all"]').click();
        assert.ok(await page.locator("#protein-structures-subcategory-section").isVisible(),
            "Protein Structures should display its subcategory filters.");
        assert.equal(await page.locator("#protein-structures-subcategory-filters [data-subcategory]").count(), 8,
            "Protein Structures should show All plus seven workflow groups.");
        await page.locator('#protein-structures-subcategory-filters [data-subcategory="protein-structure-and-complex-prediction"]').click();
        const predictionToolIds = await getVisibleAppIds();
        assert.ok(predictionToolIds.includes("alphafold-3-server") && predictionToolIds.includes("boltz-2"),
            "The protein structure-prediction group should include AlphaFold Server and Boltz-2.");
        await page.locator('#protein-structures-subcategory-filters [data-subcategory="experimental-structure-archives-and-validation"]').click();
        const structureArchiveIds = await getEarlyDiscoveryResourceIds();
        assert.ok(structureArchiveIds.includes("rcsb-pdb") && structureArchiveIds.includes("emdb"),
            "Experimental structure archives should be filtered as supporting resources.");

        await page.locator('#category-filters [data-domain="visualization"]').click();
        await page.locator('[data-view="all"]').click();
        assert.ok(await page.locator("#visualization-subcategory-section").isVisible(),
            "Visualization and Drawing should display its subcategory filters.");
        assert.equal(await page.locator("#visualization-subcategory-filters [data-subcategory]").count(), 12,
            "Visualization and Drawing should show All plus eleven subcategories.");
        const visualizationIds = await getVisibleAppIds();
        assert.equal(visualizationIds[0], "catalist",
            "CataList should be the first application in the Visualization and Drawing list.");
        for (const id of ["ketcher", "nmrium", "chemex", "multinmrfit", "molve", "foldseek"]) {
            assert.ok(visualizationIds.includes(id), "Visualization should include " + id);
        }
        await page.locator('#visualization-subcategory-filters [data-subcategory="chemical-structure-and-reaction-drawing"]').click();
        const drawingIds = await getVisibleAppIds();
        assert.equal(drawingIds[0], "catalist",
            "CataList should lead the chemical structure and reaction drawing group.");
        assert.ok(drawingIds.includes("chemdraft") && drawingIds.includes("penzene"));
        await page.locator('#visualization-subcategory-filters [data-subcategory="protein-structure-search-and-comparison"]').click();
        const foldseekIds = await getVisibleAppIds();
        assert.deepEqual(foldseekIds, ["foldseek"],
            "The protein structure search and comparison group should isolate Foldseek.");
        await page.locator('#visualization-subcategory-filters [data-subcategory="chemical-data-and-assay-visualization"]').click();
        const chemicalVisualizationIds = await getVisibleAppIds();
        assert.ok(chemicalVisualizationIds.includes("molve") &&
            chemicalVisualizationIds.includes("datawarrior") &&
            chemicalVisualizationIds.includes("assayer-breeze"),
            "The chemical-data visualization group should contain MolVE, DataWarrior and BREEZE.");
        await page.locator('#visualization-subcategory-filters [data-subcategory="nmr-data-and-processing-libraries"]').click();
        const nmrLibraryIds = await getEarlyDiscoveryResourceIds();
        assert.ok(nmrLibraryIds.includes("spinlab") && nmrLibraryIds.includes("nmrglue") &&
            nmrLibraryIds.includes("makeshift"),
            "NMR supporting libraries should be filterable in the Visualization category.");
        assert.equal(new URL(page.url()).searchParams.get("subcategory"), "nmr-data-and-processing-libraries");

        await page.locator('#category-filters [data-domain="binding-pockets"]').click();
        await page.locator('[data-view="all"]').click();
        assert.ok(await page.locator("#binding-pockets-subcategory-section").isVisible(),
            "Binding Pockets should display its subcategory filters.");
        assert.equal(await page.locator("#binding-pockets-subcategory-filters [data-subcategory]").count(), 7,
            "Binding Pockets should show All plus six workflow groups.");
        await page.locator('#binding-pockets-subcategory-filters [data-subcategory="cavity-and-pocket-detection"]').click();
        const cavityTools = await getVisibleAppIds();
        assert.ok(cavityTools.includes("fpocket") && cavityTools.includes("p2rank") &&
            cavityTools.includes("deeppocket"),
            "Cavity and pocket detection should contain its geometric and machine-learning tools.");
        await page.locator('#binding-pockets-subcategory-filters [data-subcategory="binding-site-benchmarks-and-curated-datasets"]').click();
        const pocketDatasetIds = await getEarlyDiscoveryResourceIds();
        assert.ok(pocketDatasetIds.includes("cryptobench") && pocketDatasetIds.includes("lbs-comparison"),
            "Binding-site benchmarks should remain filterable as supporting resources.");

        await page.locator('#category-filters [data-domain=""]').click();

        await page.locator('#access-filters [data-access="free"]').click();
        assert.ok(await page.locator(".catalogue-tool-card").count() > 0,
            "Free-access filtering should return matching entries.");
        await page.locator('#access-filters [data-access="open-source"]').click();
        assert.ok(await page.locator(".catalogue-tool-card").count() > 0,
            "Open-source filtering should return matching entries.");
        await page.locator("#search").fill("GNINA");
        assert.ok(await page.locator(".catalogue-tool-card").count() > 0,
            "Search should work together with access filters.");
        const searchedNames = await page.locator(".catalogue-tool-card h3").allInnerTexts();
        assert.ok(searchedNames.some(name => /GNINA/i.test(name)),
            "The target tool should appear among name/description search matches.");
        await page.locator("#clear-filters").click();
        assert.equal(await page.locator("#search").inputValue(), "");
        assert.equal(await page.locator(".catalogue-tool-card").count(), expectedFeaturedCards,
            "Reset should clear filters and return to featured applications plus all supporting resources.");

        await page.setViewportSize({ width: 390, height: 844 });
        await page.locator(".catalogue-tool-card").first().waitFor();
        const firstCard = await page.locator(".catalogue-tool-card").first().boundingBox();
        assert.ok(firstCard && firstCard.width > 130 && firstCard.width < 390,
            "Catalogue cards should reflow to a compact mobile grid.");

        const homepageResponse = await page.goto(new URL("/index.html", url).toString(), { waitUntil: "domcontentloaded" });
        assert.ok(homepageResponse && homepageResponse.ok(), "The homepage should load.");
        assert.equal(await page.locator(".category-card").count(), 14,
            "The homepage should link to all 14 functional categories.");
        assert.ok(await page.locator('a.category-card[href="tools.html?domain=target-identification"]').isVisible());
        assert.ok(await page.locator('a.category-card[href="tools.html?domain=libraries-datasets"]').isVisible());

        // Detail page: complete description, horizontal Resources/Citation, then unified metadata.
        await page.setViewportSize({ width: 1280, height: 900 });
        const detailResponse = await page.goto(new URL("/tool.html?id=datawarrior", url).toString(), { waitUntil: "domcontentloaded" });
        assert.ok(detailResponse && detailResponse.ok(), "The tool detail page should load.");
        await page.locator(".tool-detail-full-description").waitFor();
        assert.equal(await page.locator(".tool-detail-link-citation-row .tool-detail-resource-panel").count(), 1,
            "The resource links panel should appear directly below the description.");
        assert.equal(await page.locator(".tool-detail-link-citation-row .tool-detail-citation-panel").count(), 1,
            "The citation panel should sit beside the resources panel.");
        assert.equal(await page.locator(".tool-info-availability").count(), 1,
            "Information and availability should be consolidated into one section.");
        const metadataText = await page.locator(".tool-info-availability").innerText();
        assert.match(metadataText, /GPU requirement/i);
        assert.match(metadataText, /Maintenance status/i);
        assert.match(metadataText, /ChemIsFree verification/i);
        assert.match(metadataText, /Last checked/i);
        await page.locator(".tool-detail-practical-panel").waitFor();
        await page.locator(".tool-detail-related-panel").waitFor();
        assert.ok(await page.locator('.tool-detail-practical-panel a[href*="tutorial.html?id="]').count() === 1,
            "Tool profiles should link directly to their canonical tutorial when one exists.");
        assert.equal(await page.locator(".tool-detail-main").count(), 0,
            "The old long two-column detail layout should be removed.");
        assert.equal(await page.locator(".tool-section h2").filter({ hasText: /^About$/ }).count(), 0,
            "The duplicate About section should be removed.");
        assert.equal(await page.locator(".tool-section h2").filter({ hasText: /What it helps you do/i }).count(), 0,
            "The duplicate task-heading section should be removed.");
        const descriptionStyle = await page.locator(".tool-detail-full-description").evaluate(node => {
            const style = getComputedStyle(node);
            return { display: style.display, overflow: style.overflow, clamp: style.webkitLineClamp };
        });
        assert.notEqual(descriptionStyle.display, "-webkit-box", "Long descriptions must not use line-clamp display.");
        assert.notEqual(descriptionStyle.overflow, "hidden", "Long descriptions must not be clipped.");
        const resourceBox = await page.locator(".tool-detail-resource-panel").boundingBox();
        const citationBox = await page.locator(".tool-detail-citation-panel").boundingBox();
        assert.ok(resourceBox && citationBox && resourceBox.x < citationBox.x,
            "Resources and citation should be arranged horizontally on desktop.");
        const metadataBox = await page.locator(".tool-info-availability").boundingBox();
        assert.ok(metadataBox && resourceBox && citationBox &&
            metadataBox.y >= Math.max(resourceBox.y + resourceBox.height, citationBox.y + citationBox.height),
            "Information/availability should sit below the Resources/Citation row.");
        await page.evaluate(() => window.scrollTo(0, 0));
        await page.screenshot({
            path: path.join(artifactDirectory, "planner-preview-tool-detail.png"),
            fullPage: true,
            animations: "disabled"
        });

        const aboutResponse = await page.goto(new URL("/about.html", url).toString(), { waitUntil: "domcontentloaded" });
        assert.ok(aboutResponse && aboutResponse.ok(), "The About and curation page should load.");
        assert.match(await page.locator(".platform-hero h1").innerText(), /Open tools/i);
        assert.ok(await page.getByText("Inclusion is not an endorsement").isVisible());

        const legacyPlaybooksResponse = await page.goto(new URL("/playbooks.html", url).toString(), { waitUntil: "domcontentloaded" });
        assert.ok(legacyPlaybooksResponse && legacyPlaybooksResponse.ok(), "The legacy Playbooks URL should remain available.");
        await page.waitForURL(/tutorials\.html#research-playbooks$/);
        assert.equal(await page.locator("#tutorial-playbooks-panel .playbook-card").count(), 6,
            "The old Playbooks route should redirect to the merged Tutorials segment.");

        const compareResponse = await page.goto(new URL("/compare.html?ids=gnina,autodock-vina", url).toString(), { waitUntil: "domcontentloaded" });
        assert.ok(compareResponse && compareResponse.ok(), "The comparison page should load.");
        await page.locator(".compare-category").first().waitFor();
        assert.equal(await page.locator(".compare-category").count(), 14,
            "Compare should expose all 14 catalogue categories in their standard order.");
        assert.equal(await page.locator("#compare-featured-only").isChecked(), true,
            "Featured only should be enabled by default.");
        const categoryLabels = await page.locator(".compare-category summary").allInnerTexts();
        assert.match(categoryLabels[0], /Target Identification/);
        assert.match(categoryLabels[1], /Protein Structures/);
        assert.match(categoryLabels[13], /Organization/);
        const scrollMode = await page.locator(".compare-category-tools").first().evaluate(element => getComputedStyle(element).overflowY);
        assert.equal(scrollMode, "auto", "Each category should have an independently scrollable tool list.");
        const nonFeaturedApplication = await page.evaluate(async () => {
            const [catalogueResponse, featuredResponse] = await Promise.all([
                fetch("data/tools.json?v=4"),
                fetch("data/featured_tools.json")
            ]);
            const catalogue = await catalogueResponse.json();
            const featured = await featuredResponse.json();
            const featuredIds = new Set(Object.values(featured.domains || {})
                .flatMap(entry => Array.isArray(entry.tools) ? entry.tools.map(String) : []));
            const categoryOrder = [
                "target-identification", "protein-structures", "visualization", "binding-pockets",
                "structure-based", "molecular-dynamics", "cheminformatics", "de-novo-design",
                "ligand-based-qsar", "admet-prediction", "retrosynthesis",
                "nomenclature-format-conversion", "libraries-datasets", "organization"
            ];
            const isResource = tool => {
                if (tool.catalogue === "app") return false;
                if (tool.catalogue === "resource") return true;
                return ["library", "database", "dataset", "educational", "tutorial", "resource"]
                    .includes(String(tool.resource_type || tool.type || "").toLowerCase());
            };
            for (const category of categoryOrder) {
                const tool = catalogue.find(item => {
                    const domains = Array.isArray(item.domain) ? item.domain : [item.domain].filter(Boolean);
                    return domains.includes(category) && !isResource(item) && !featuredIds.has(String(item.id));
                });
                if (tool) return { category, id: String(tool.id) };
            }
            return null;
        });
        assert.ok(nonFeaturedApplication,
            "The catalogue should contain at least one non-featured application to verify the filter.");
        const candidateSelector = '.compare-category[data-category="' + nonFeaturedApplication.category +
            '"] [data-add-tool="' + nonFeaturedApplication.id + '"]';
        assert.equal(await page.locator(candidateSelector).count(), 0,
            "The featured view should exclude a non-featured application from its category.");
        await page.locator("#compare-featured-only").uncheck();
        await page.locator(candidateSelector).waitFor({ state: "visible" });
        await page.locator("#compare-featured-only").check();
        await page.locator(".compare-table").waitFor();
        assert.equal(await page.locator(".compare-table thead th").count(), 3,
            "The side-by-side matrix should show two tool columns and one criterion column.");
        await page.locator("#compare-clear").click();
        await page.locator("#compare-search").fill("GNINA");
        await page.locator('#compare-search-results [data-add-tool="gnina"]').click();
        await page.locator("#compare-search").fill("AutoDock Vina");
        await page.locator('#compare-search-results [data-add-tool="autodock-vina"]').click();
        assert.equal(await page.locator(".compare-table thead th").count(), 3,
            "Researchers should be able to build a comparison from catalogue search.");

        const careersResponse = await page.goto(new URL("/careers.html", url).toString(), { waitUntil: "domcontentloaded" });
        assert.ok(careersResponse && careersResponse.ok(), "The Careers page should load.");
        await page.locator("#careers-keyword").fill("computational chemist");
        await page.locator("#careers-role").selectOption("job");
        await page.locator("#careers-field").selectOption("computational chemistry cheminformatics molecular modelling");
        await page.locator("#careers-location").fill("Europe");
        await page.locator("#careers-workplace").selectOption("remote");
        await page.locator("#careers-search-form button[type='submit']").click();
        const linkedinCard = page.locator(".careers-external-card").filter({ hasText: "LinkedIn Jobs" });
        const linkedinUrl = new URL(await linkedinCard.getAttribute("href"));
        const linkedInKeywords = linkedinUrl.searchParams.get("keywords") || "";
        assert.match(linkedInKeywords, /computational chemist/i,
            "LinkedIn search must carry the ChemIsFree keywords.");
        assert.match(linkedInKeywords, /computational chemistry/i,
            "LinkedIn search must carry the selected chemistry area.");
        assert.match(linkedInKeywords, /chemist scientist industry research role/i,
            "LinkedIn search must carry the selected position type.");
        assert.match(linkedInKeywords, /remote/i,
            "LinkedIn search must carry the workplace filter.");
        assert.equal(linkedinUrl.searchParams.get("location"), "Europe",
            "LinkedIn search must carry the ChemIsFree location.");
        const efmcCard = page.locator(".careers-external-card").filter({ hasText: "EFMC Job Portal" });
        const efmcUrl = await efmcCard.getAttribute("href");
        assert.match(decodeURIComponent(efmcUrl), /computational chemist/i);
        assert.match(decodeURIComponent(efmcUrl), /computational chemistry/i,
            "External specialist-platform searches must reuse the selected chemistry area.");
        assert.match(decodeURIComponent(efmcUrl), /Europe/i,
            "External specialist-platform searches must reuse the user's search terms and location.");
        assert.match(decodeURIComponent(efmcUrl), /remote/i,
            "External specialist-platform searches must reuse the workplace filter.");
        assert.ok(await page.locator(".careers-results").isVisible(),
            "Collected employer vacancies should have a dedicated results area.");

        const sharedPlanResponse = await page.goto(new URL("/planner.html?objectives=protein-structure,docking&approach=structure-based", url).toString(), { waitUntil: "domcontentloaded" });
        assert.ok(sharedPlanResponse && sharedPlanResponse.ok(), "A playbook/share URL should reopen the Workflow Builder.");
        await page.locator("#workflow-results").waitFor({ state: "visible" });
        assert.ok(await page.locator(".workflow-step-card").count() >= 2,
            "A shared workflow URL should restore selections and regenerate the plan.");

        assert.deepEqual(pageErrors, [], "No JavaScript errors should occur across planner, catalogue, homepage, detail, About, unified Tutorials/Playbooks, comparison, Donate and Careers pages.");

        console.log("Chromium smoke test passed: catalogue, Tutorials/Playbooks segments, tool metadata, featured comparison browser, homepage CTA, Donate route, workflow sharing/exports and query-aware Careers searches.");
    } finally {
        if (browser) await browser.close();
        await new Promise((resolve) => server.close(resolve));
    }
})().catch((error) => {
    console.error(error);
    process.exitCode = 1;
});
