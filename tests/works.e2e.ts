import { test, expect } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import sharp from 'sharp';
import pg from 'pg';
const db = new pg.Pool({ connectionString: process.env.DATABASE_URL, max: 1 });
test.afterAll(() => db.end());
test('projects support media, privacy, publishing, live category search, and video seeking', async ({
  page,
  browser,
  request,
  baseURL,
}) => {
  const guest = await browser.newContext({ baseURL });
  let id = '';
  try {
    await page.goto('/admin/login');
    await page.getByLabel('Username', { exact: true }).fill(process.env.ADMIN_USERNAME!);
    await page.getByLabel('Password', { exact: true }).fill(process.env.ADMIN_PASSWORD!);
    await page.getByRole('button', { name: 'Enter your studio' }).click();
    await expect(page).toHaveURL(/\/admin$/);
    await page.goto('/admin/works');
    await page.getByRole('button', { name: 'Add project', exact: true }).click();
    await expect(page).toHaveURL(/\/admin\/works\/[0-9a-f-]{36}$/);
    id = page.url().split('/').at(-1)!;
    const title = 'QA searchable project ' + id.slice(0, 8);
    await page.getByLabel('Project title', { exact: true }).fill(title);
    await page.getByLabel(/^Category/).fill('Security');
    await page
      .getByLabel(/^Project description/)
      .fill('A React dashboard and security workflow for the portfolio test.');
    await page.getByLabel(/^The result/).fill('Makes project review simple and clear.');
    await page.getByLabel(/^Skills & tools/).fill('React, Security');
    await page.getByRole('button', { name: 'Add link', exact: true }).click();
    await page.getByLabel('Link label 1', { exact: true }).fill('Project repository');
    await page.getByLabel('Link URL 1', { exact: true }).fill('https://example.com/demo');
    const image = await sharp({
      create: { width: 800, height: 500, channels: 3, background: '#d76a4e' },
    })
      .png()
      .toBuffer();
    const video = await readFile('tests/fixtures/work-sample.mp4');
    const uploadResponse = page.waitForResponse((response) =>
      response.url().endsWith('/api/works/upload'),
    );
    await page.getByLabel('Upload project images or videos').setInputFiles([
      { name: 'project-screenshot.png', mimeType: 'image/png', buffer: image },
      { name: 'project-demo.mp4', mimeType: 'video/mp4', buffer: video },
    ]);
    const uploaded = await uploadResponse;
    expect(uploaded.status(), await uploaded.text()).toBe(201);
    await expect(page.locator('.work-attachment')).toHaveCount(2);
    await page
      .getByLabel('Description for attachment 1', { exact: true })
      .fill('Dashboard screenshot');
    await page
      .getByLabel('Description for attachment 2', { exact: true })
      .fill('A short project demonstration');
    await page.getByRole('button', { name: 'Save draft', exact: true }).click();
    await expect(page.getByRole('status')).toContainText('Your draft is saved.');
    const assets = (
      await db.query('SELECT id,mime FROM portfolio_assets WHERE work_id=$1 ORDER BY position', [
        id,
      ])
    ).rows;
    const videoId = assets.find((asset) => asset.mime === 'video/mp4')!.id;
    expect((await guest.request.get('/works/' + id)).status()).toBe(404);
    expect((await guest.request.get('/work-media/' + videoId)).status()).toBe(404);
    await page.getByRole('button', { name: 'Publish project', exact: true }).click();
    await expect(page.getByRole('status')).toContainText('Your project is published.');
    const publicPage = await guest.newPage();
    await publicPage.goto('/works');
    const documents: string[] = [];
    publicPage.on('request', (r) => {
      if (r.resourceType() === 'document') documents.push(r.url());
    });
    await publicPage.getByRole('searchbox', { name: 'Search my works' }).fill(title);
    await expect(publicPage.locator('.works-project-card')).toHaveCount(1);
    await publicPage.getByRole('button', { name: /^Video editing/ }).click();
    await expect(publicPage.getByRole('heading', { name: 'No projects found.' })).toBeVisible();
    await publicPage.getByRole('button', { name: /^Security/ }).click();
    await expect(publicPage.locator('.works-project-card')).toHaveCount(1);
    expect(documents).toEqual([]);
    await publicPage.locator('.works-project-link').click();
    await expect(publicPage.getByRole('heading', { level: 1 })).toContainText(title);
    await expect(publicPage.getByRole('link', { name: 'Project repository' })).toHaveAttribute(
      'href',
      'https://example.com/demo',
    );
    await expect(publicPage.getByAltText('Dashboard screenshot')).toBeVisible();
    const player = publicPage.locator('video');
    await expect
      .poll(() => player.evaluate((el) => (el as HTMLVideoElement).readyState))
      .toBeGreaterThanOrEqual(1);
    const range = await guest.request.get('/work-media/' + videoId, {
      headers: { Range: 'bytes=0-31' },
    });
    expect(range.status()).toBe(206);
    expect(await range.body()).toEqual(video.subarray(0, 32));
    expect(range.headers()['content-range']).toBe(`bytes 0-31/${video.length}`);
    const invalid = await guest.request.get('/work-media/' + videoId, {
      headers: { Range: 'bytes=999999999-' },
    });
    expect(invalid.status()).toBe(416);
    await publicPage.goto('/works');
    await publicPage.setViewportSize({ width: 390, height: 844 });
    expect(
      await publicPage.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
    ).toBe(true);
    await publicPage.screenshot({ path: 'artifacts/works-page-mobile.png', fullPage: true });
    await publicPage.setViewportSize({ width: 1440, height: 1000 });
    await publicPage.screenshot({ path: 'artifacts/works-page-desktop.png', fullPage: true });
    const bad = await page.request.post('/api/works/upload', {
      headers: { origin: new URL(baseURL!).origin },
      multipart: {
        workId: id,
        file: {
          name: 'fake.mp4',
          mimeType: 'video/mp4',
          buffer: Buffer.from('<script>not video</script>'),
        },
      },
    });
    expect(bad.status()).toBe(400);
    await page.getByRole('button', { name: 'Unpublish', exact: true }).click();
    await expect(page.getByRole('status')).toContainText('Your draft is saved.');
    expect((await guest.request.get('/works/' + id)).status()).toBe(404);
    expect((await guest.request.get('/work-media/' + videoId)).status()).toBe(404);
    expect((await request.post('/api/works/upload')).status()).toBe(401);
  } finally {
    if (id) {
      page.once('dialog', (dialog) => dialog.accept());
      const button = page.getByRole('button', { name: 'Delete project', exact: true });
      if (await button.count()) {
        await button.click();
        await expect(page).toHaveURL(/\/admin\/works$/);
      }
      await db.query('DELETE FROM portfolio_works WHERE id=$1', [id]);
    }
    await guest.close();
  }
});
