import { Page, expect } from '@playwright/test';

import { commonLocators } from "./common-functions";

export class allocateToAProbationPractitionerPage {

    readonly workloadRowLocator = '//*[@id="practitioners-table"]/tbody/tr[';
    readonly workloadItemLocator = ']/td[1]/div[2]/details/summary/span';
    readonly totalReductionsLocator = ']/td[1]/div[2]/details/div/div/div[2]/div/span';
    readonly workloadReductionLocator = ']/td[1]/div[2]/details/div/div/div[2]/div/div[';
    readonly workloadTotalReductionsLocator = ']/td[1]/div[2]/details/div/div/div[2]/div/span';

    constructor(private page: Page) { }

    async completeAllocateToAProbationPractitionerPage(mode: 'headless' | 'headed', page: Page = this.page,
         tagName?:string): Promise<void> {
        if (mode === 'headless') {
            await expect(page).toHaveScreenshot('actual-allocateToAProbationPractitionerPage.png', {
                fullPage: true
            });
        } else {
            console.log('allocateToAProbationPractitionerPage - Skipping screenshot assertion in headed mode');
        }

        if (tagName) {
            await commonLocators.verifyTagOnThePage(page, tagName);
        }
        
        await commonLocators.verifyPageHeadingsByName(this.page, 'Allocate to a probation');

        const radios = await page.getByRole('radio').elementHandles();

        for (const radio of radios) {
            const isEnabled = await radio.isEnabled();
            if (isEnabled) {
                await radio.check();
                break;
            }
        }
        const secondCell = page.locator('table tr').first().locator('td').nth(1);
        const nameOfThePractitioner = secondCell.locator('a');

        if (await nameOfThePractitioner.isVisible()) {
            const nameOfThePractitionerAllocatingTo = await nameOfThePractitioner.innerText();
            console.log('allocateToPractitionerName: ', nameOfThePractitionerAllocatingTo);
        } else {
            console.log('allocateToAProbationPractitionerPage - Allocate to practitioner link is not visible');
        }
        await commonLocators.verifyFilledTextArea(page);
        await commonLocators.clickOnButtonByName(this.page, 'Continue');       
    }

    async screenshotContractedHoursAndReductions(mode: 'headless' | 'headed', page: Page) {

        if (mode === 'headless') {
            await expect(page).toHaveScreenshot('actual-practitionerReductions.png', {
                fullPage: true
            });
        } else {
            console.log('practitionerReductions - Skipping screenshot assertion in headed mode');
        }
    }

    async verifyContractedHours(page: Page, row: number, expectedContractedHours: string) {

        const contractedHours = page.locator(this.workloadRowLocator + row + ']/td[8]');
        await expect(contractedHours).toHaveText(expectedContractedHours);
    }

    async verifyReductions(page: Page, row: number, expectedReductions: string) {

        const contractedHours = page.locator(this.workloadRowLocator + row + ']/td[9]');
        await expect(contractedHours).toHaveText(expectedReductions);
    }

    async clickViewWorkload(page: Page, row: number) {

        await page.locator(this.workloadRowLocator + row + this.workloadItemLocator).isVisible();
        await page.locator(this.workloadRowLocator + row + this.workloadItemLocator).click();
    }

    async verifyActiveReductions(page: Page, row: number, expectedTotal: string, expectedReductions: string[][]) {

        for (let i = 0; i < expectedReductions.length; i++) {

            let expectedReductionReason = expectedReductions[i][0];
            let expectedReductionHoursAndDate = expectedReductions[i][1];

            const actualReductionReason = page.locator(this.workloadRowLocator + row + this.workloadReductionLocator + (i + 1) + ']/h4');
            const actualReductionHoursAndDate = page.locator(this.workloadRowLocator + row + this.workloadReductionLocator + (i + 1) + ']/span');
            const actualTotalReductions = page.locator(this.workloadRowLocator + row + this.totalReductionsLocator);

            const jimmy = actualTotalReductions.innerText();

            await expect (actualReductionReason).toHaveText(expectedReductionReason);
            await expect (actualReductionHoursAndDate).toHaveText(expectedReductionHoursAndDate);
            await expect (actualTotalReductions).toHaveText(expectedTotal);
        }
    }

    async verifyNoActiveReductions(page: Page, row: number, expectedNoActiveReductions: string) {

        await page.locator(this.workloadRowLocator + row + this.totalReductionsLocator).isVisible();
        await expect (page.locator(this.workloadRowLocator + row + this.totalReductionsLocator)).toHaveText(expectedNoActiveReductions);
    }
}
