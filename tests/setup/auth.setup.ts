import { test as setup } from '@playwright/test';
import { ADMIN_STORAGE_STATE, env } from '@config/env.config';
import { DashboardPage } from '@pages/DashboardPage';
import { LoginPage } from '@pages/LoginPage';
import { logger } from '@utils/logger';

/**
 * Logs in once as admin and saves the session; the "chromium" project
 * depends on this and starts every test already authenticated.
 */
setup('authenticate as admin', async ({ page }) => {
  logger.info(`Authenticating admin on ${env.name} (${env.baseURL})`);
  const loginPage = new LoginPage(page);
  await loginPage.open();
  await loginPage.loginSuccessfully(env.admin.username, env.admin.password);
  await new DashboardPage(page).expectLoaded();
  await page.context().storageState({ path: ADMIN_STORAGE_STATE });
});
