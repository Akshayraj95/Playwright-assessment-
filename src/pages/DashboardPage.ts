import { expect, Page } from '@playwright/test';
import { Route } from '@data/constants';
import { BasePage } from './BasePage';
import { SideMenu } from './components/SideMenu';
import { TopBar } from './components/TopBar';

export class DashboardPage extends BasePage {
  protected readonly path = Route.DASHBOARD;
  readonly menu: SideMenu;
  readonly topBar: TopBar;

  constructor(page: Page) {
    super(page);
    this.menu = new SideMenu(page);
    this.topBar = new TopBar(page);
  }

  async expectLoaded(): Promise<void> {
    await expect(this.page).toHaveURL(new RegExp(Route.DASHBOARD));
    await expect(this.topBar.title).toHaveText('Dashboard');
  }
}
