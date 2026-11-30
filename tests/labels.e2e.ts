import { test, expect } from '@playwright/test';
import { randomUUID } from 'node:crypto';
import { Pool } from 'pg';
const db = new Pool({ connectionString: process.env.DATABASE_URL, max: 1 });
test.afterAll(() => db.end());
test('categories and tags are reusable across projects and posts, even after deleting the original item', async ({
  page,
  browser,
  baseURL,
}) => {
  const suffix = randomUUID().slice(0, 8);
  const category = 'Reusable category ' + suffix;
  const tag = 'Reusable tag ' + suffix;
  const pendingTag = 'Pending tag ' + suffix;
  const postTag = 'Post tag ' + suffix;
  const slug = 'reusable-labels-' + suffix;
  const ids: string[] = [];
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  try {
    await page.goto('/admin/login');
    await page.getByLabel('Username', { exact: true }).fill(process.env.ADMIN_USERNAME!);
    const password = page.getByLabel('Password', { exact: true });
    await expect(password).toBeVisible();
    await password.evaluate((element, value) => {
      (element as HTMLInputElement).value = value;
    }, process.env.ADMIN_PASSWORD!);
    await page.getByRole('button', { name: 'Enter your studio' }).click();
    await expect(page).toHaveURL(/\/admin$/);
    await page.goto('/admin/works');
    await page.getByRole('button', { name: 'Add project', exact: true }).click();
    await expect(page).toHaveURL(/\/admin\/works\/[0-9a-f-]{36}$/);
    const id = page.url().split('/').at(-1)!;
    ids.push(id);
    await page.getByLabel('Project title', { exact: true }).fill('Reusable labels QA ' + suffix);
    await page.getByLabel('Category', { exact: true }).fill(category);
    const tags = page.getByRole('combobox', { name: 'Skills & tools', exact: true });
    await tags.fill('seo');
    await tags.press('ArrowDown');
    await tags.press('Enter');
    await expect(page.getByRole('button', { name: 'Remove tag SEO', exact: true })).toBeVisible();
    await tags.fill('SEO');
    await tags.press('Enter');
    await expect(page.getByRole('button', { name: 'Remove tag SEO', exact: true })).toHaveCount(1);
    await tags.fill('CMS, AI video editing');
    await tags.press('Enter');
    await page.getByRole('button', { name: 'Remove tag CMS', exact: true }).click();
    await tags.fill('cm');
    await page.getByRole('option', { name: /^CMS/ }).click();
    await tags.fill(tag);
    await tags.press('Enter');
    await tags.fill(pendingTag);
    await page.getByRole('button', { name: 'Save draft', exact: true }).click();
    await expect(page.getByText('Your draft is saved.', { exact: true })).toBeVisible();
    const saved = (await db.query('SELECT category,skills FROM portfolio_works WHERE id=$1', [id]))
      .rows[0];
    expect(saved.category).toBe(category);
    expect(saved.skills).toEqual(['SEO', 'AI video editing', 'CMS', tag, pendingTag]);
    await db.query('DELETE FROM portfolio_works WHERE id=$1', [id]);
    await page.goto('/admin/posts/new');
    const postCategory = page.getByLabel('Category', { exact: true });
    expect(
      await postCategory.evaluate((input) =>
        Array.from((input as HTMLInputElement).list!.options).map((option) => option.value),
      ),
    ).toContain(category);
    await page
      .getByRole('textbox', { name: 'Post title', exact: true })
      .fill('Reusable label post ' + suffix);
    await page
      .getByRole('textbox', { name: 'Post excerpt', exact: true })
      .fill('A temporary post verifying saved category and tag reuse.');
    await page.getByRole('button', { name: 'Markdown', exact: true }).click();
    await page
      .getByRole('textbox', { name: 'Markdown content', exact: true })
      .fill('## A temporary post\n\nReusable metadata should persist independently.');
    await page.getByLabel('URL slug').fill(slug);
    await postCategory.fill(category.toLowerCase());
    const postTags = page.getByRole('combobox', { name: 'Tags', exact: true });
    await postTags.fill('tag ' + suffix);
    await page.getByRole('option', { name: new RegExp('^' + tag) }).click();
    await postTags.fill(postTag);
    await postTags.press('Control+s');
    await expect(page).toHaveURL(/\/admin\/posts\/[0-9a-f-]{36}$/, { timeout: 15000 });
    const post = (await db.query('SELECT category,tags FROM posts WHERE slug=$1', [slug])).rows[0];
    expect(post.category).toBe(category);
    expect(post.tags).toEqual([tag, postTag]);
    await db.query('DELETE FROM posts WHERE slug=$1', [slug]);
    await page.goto('/admin/works');
    await page.getByRole('button', { name: 'Add project', exact: true }).click();
    await expect(page).toHaveURL(/\/admin\/works\/[0-9a-f-]{36}$/);
    ids.push(page.url().split('/').at(-1)!);
    const nextTags = page.getByRole('combobox', { name: 'Skills & tools', exact: true });
    await nextTags.fill(postTag);
    await expect(page.getByRole('option', { name: new RegExp('^' + postTag) })).toBeVisible();
    await page.getByRole('option', { name: new RegExp('^' + postTag) }).click();
    await nextTags.fill('SEO');
    await nextTags.press('Enter');
    await nextTags.fill('cm');
    await page.setViewportSize({ width: 390, height: 844 });
    await page.waitForTimeout(350);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
      true,
    );
    await page.screenshot({ path: 'artifacts/reusable-tags-admin-mobile.png', fullPage: true });
    await page.setViewportSize({ width: 1440, height: 1000 });
    await page.screenshot({ path: 'artifacts/reusable-tags-admin-desktop.png', fullPage: true });
    const anonymous = await browser.newContext({ baseURL });
    const guest = await anonymous.newPage();
    await guest.goto('/admin/posts/new');
    await expect(guest).toHaveURL(/\/admin\/login/);
    await anonymous.close();
    expect(errors).toEqual([]);
  } finally {
    await db.query('DELETE FROM portfolio_works WHERE id=ANY($1::uuid[])', [ids]);
    await db.query('DELETE FROM posts WHERE slug=$1', [slug]);
    await db.query('DELETE FROM admin_labels WHERE label=ANY($1::text[])', [
      [category, tag, pendingTag, postTag],
    ]);
  }
});
