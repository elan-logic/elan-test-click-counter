const { test, expect } = require("@playwright/test");
const path = require("path");
const { pathToFileURL } = require("url");

const indexUrl = pathToFileURL(path.resolve(__dirname, "../index.html")).href;

test.describe("counter layout", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(indexUrl);
  });

  test("shows a clear label identifying the displayed number as the counter", async ({ page }) => {
    const label = page.getByTestId("counter-label");
    const value = page.getByTestId("counter-value");

    await expect(label).toBeVisible();
    await expect(label).toContainText(/counter/i);
    await expect(value).toBeVisible();
    await expect(value).toHaveText("0");
  });

  test("shows the initial number 0 as the visually prominent main content", async ({ page }) => {
    const label = page.getByTestId("counter-label");
    const value = page.getByTestId("counter-value");

    await expect(value).toHaveText("0");

    const labelFontSize = await label.evaluate((element) => parseFloat(getComputedStyle(element).fontSize));
    const valueFontSize = await value.evaluate((element) => parseFloat(getComputedStyle(element).fontSize));
    const valueFontWeight = await value.evaluate((element) => parseInt(getComputedStyle(element).fontWeight, 10));

    expect(valueFontSize).toBeGreaterThan(labelFontSize * 3);
    expect(valueFontWeight).toBeGreaterThanOrEqual(700);
  });

  test("arranges the main content with spacing and styling while keeping the counter visible", async ({ page }) => {
    const card = page.locator(".counter-card");
    const display = page.locator(".counter-display");
    const value = page.getByTestId("counter-value");

    await expect(card).toBeVisible();
    await expect(display).toBeVisible();
    await expect(value).toBeVisible();

    const cardStyles = await card.evaluate((element) => {
      const styles = getComputedStyle(element);
      const rect = element.getBoundingClientRect();

      return {
        display: styles.display,
        gap: parseFloat(styles.gap),
        paddingTop: parseFloat(styles.paddingTop),
        borderRadius: parseFloat(styles.borderRadius),
        backgroundColor: styles.backgroundColor,
        width: rect.width,
        height: rect.height
      };
    });

    const displayStyles = await display.evaluate((element) => {
      const styles = getComputedStyle(element);

      return {
        paddingTop: parseFloat(styles.paddingTop),
        borderRadius: parseFloat(styles.borderRadius),
        borderStyle: styles.borderStyle
      };
    });

    const valueBox = await value.boundingBox();

    expect(cardStyles.display).toBe("grid");
    expect(cardStyles.gap).toBeGreaterThanOrEqual(20);
    expect(cardStyles.paddingTop).toBeGreaterThanOrEqual(32);
    expect(cardStyles.borderRadius).toBeGreaterThanOrEqual(20);
    expect(cardStyles.backgroundColor).not.toBe("rgba(0, 0, 0, 0)");
    expect(cardStyles.width).toBeGreaterThan(300);
    expect(cardStyles.height).toBeGreaterThan(300);

    expect(displayStyles.paddingTop).toBeGreaterThanOrEqual(20);
    expect(displayStyles.borderRadius).toBeGreaterThanOrEqual(16);
    expect(displayStyles.borderStyle).toBe("solid");

    expect(valueBox).not.toBeNull();
    expect(valueBox.width).toBeGreaterThan(40);
    expect(valueBox.height).toBeGreaterThan(80);
  });
});
