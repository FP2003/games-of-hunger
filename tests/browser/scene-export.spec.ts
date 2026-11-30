import { test, expect, type Locator, type Page } from '@playwright/test';
import { writeFile } from 'node:fs/promises';
import { defaultContentPack } from '../../src/content';
import { DEFAULT_SETTINGS } from '../../src/domain';
import { generateRun } from '../../src/engine';
import { narrativeAdapter } from '../../src/narrative';
import { phaseEndCursor, phaseReport } from '../../src/ui/playback';

const run = generateRun({
  cast: { version: 1, title: 'The Legionairre Games', relationships: [], players: ['Joshi', 'Emma', 'Tobi', 'Rowan', 'Cleo', 'Jules', 'Sage', 'Kit'].map((name, i) => ({ id: `p${i}`, name, traits: [], portrait: i === 0 ? '/assets/fern.svg' : undefined })) },
  settings: { ...DEFAULT_SETTINGS, seed: 'png-export' }, content: defaultContentPack, lore: { facts: [] },
}, narrativeAdapter);

async function openScene(page: Page) {
  await page.goto('/');
  await expect(page.getByLabel('Season title', { exact: true })).toBeVisible();
  await page.locator('input[type=file]').first().setInputFiles({ name: 'scene.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify({ kind: 'run', schemaVersion: 1, run, cursor: 0 })) });
  await expect(page.getByRole('button', { name: 'Copy scene as PNG' })).toHaveCount(0);
  await page.locator('.playback button.primary').click();
  await expect(page.locator('.phase-event').first()).toBeVisible();
}

async function copyPng(page: Page, scene: Locator) {
  await expect(scene).toBeVisible();
  await page.getByRole('button', { name: 'Copy scene as PNG' }).click();
  const status = page.getByText('PNG copied! Paste it into Discord or any chat.');
  await expect(status).toBeVisible();
  const png = await page.evaluate(async () => {
    const items = await navigator.clipboard.read();
    const blob = await items[0].getType('image/png');
    const bitmap = await createImageBitmap(blob);
    return { bytes: Array.from(new Uint8Array(await blob.arrayBuffer())), width: bitmap.width, height: bitmap.height };
  });
  expect(png.bytes.slice(0, 8)).toEqual([137, 80, 78, 71, 13, 10, 26, 10]);
  const bounds = (await scene.boundingBox())!;
  expect(png.width).toBeGreaterThanOrEqual(Math.floor(bounds.width * 2) - 2);
  return { bytes: Buffer.from(png.bytes), height: png.height, liveHeight: bounds.height };
}

for (const width of [1280, 390]) test(`copies a complete PNG to the real clipboard at ${width}px`, async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.setViewportSize({ width, height: 900 });
  await openScene(page);
  const png = await copyPng(page, page.locator('.phase-report'));
  expect(png.height).toBeGreaterThanOrEqual(Math.floor(png.liveHeight * 2) - 2);
  await writeFile(test.info().outputPath(`scene-export-${width}.png`), png.bytes);
  await page.screenshot({ path: test.info().outputPath(`scene-button-${width}.png`), fullPage: true });
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
});

for (const width of [1280, 390]) test(`copies the finale, fallen tributes and compact results as separate PNGs at ${width}px`, async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.setViewportSize({ width, height: 900 });
  await openScene(page);

  let cursor = phaseEndCursor(run, 0);
  while (cursor < run.events.length) {
    if (phaseReport(run, cursor).showFallen) await page.getByRole('button', { name: 'Continue to Fallen tributes' }).click();
    await page.locator('.playback button.primary').click();
    cursor = phaseEndCursor(run, cursor);
  }

  await expect(page.getByRole('heading', { name: 'The finale', exact: true })).toBeVisible();
  const finale = await copyPng(page, page.getByRole('article', { name: 'The finale report' }));
  expect(finale.height).toBeGreaterThanOrEqual(Math.floor(finale.liveHeight * 2) - 2);

  await page.getByRole('button', { name: 'Continue to Fallen tributes' }).click();
  await expect(page.getByText('PNG copied!', { exact: false })).toHaveCount(0);
  const fallen = await copyPng(page, page.getByRole('region', { name: 'Fallen tributes', exact: true }));
  expect(fallen.height).toBeGreaterThanOrEqual(Math.floor(fallen.liveHeight * 2) - 2);
  expect(fallen.bytes.equals(finale.bytes)).toBe(false);

  await page.getByRole('button', { name: 'View results' }).click();
  await expect(page.getByText('PNG copied!', { exact: false })).toHaveCount(0);
  const resultsPanel = page.locator('.results');
  const results = await copyPng(page, resultsPanel);
  expect(results.bytes.equals(fallen.bytes)).toBe(false);
  await writeFile(test.info().outputPath(`results-export-${width}.png`), results.bytes);

  const disclosures = resultsPanel.locator('details');
  for (const disclosure of await disclosures.all()) await disclosure.locator('summary').click();
  await expect(resultsPanel.locator('details[open]')).toHaveCount(await disclosures.count());
  const expanded = await copyPng(page, resultsPanel);
  expect(expanded.bytes.equals(results.bytes)).toBe(true);
  expect(expanded.height).toBeLessThan(Math.floor(expanded.liveHeight * 2) - 2);
  await expect(resultsPanel.locator('details[open]')).toHaveCount(await disclosures.count());

  await resultsPanel.locator('.remaining-standings').evaluate(standings => standings.remove());
  expect((await copyPng(page, resultsPanel)).height).toBeLessThan(results.height);
});

test('offers the same PNG as a download when clipboard access is denied', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator.clipboard, 'write', { value: () => Promise.reject(new DOMException('Denied', 'NotAllowedError')) });
  });
  await openScene(page);
  await page.getByRole('button', { name: 'Copy scene as PNG' }).click();
  await expect(page.getByText('Clipboard access is unavailable. Download the PNG to share it.')).toBeVisible();
  const pending = page.waitForEvent('download');
  await page.getByRole('link', { name: 'Download PNG' }).click();
  const download = await pending;
  expect(download.suggestedFilename()).toBe('The Legionairre Games - Bloodbath.png');
  expect(await download.failure()).toBeNull();
});
