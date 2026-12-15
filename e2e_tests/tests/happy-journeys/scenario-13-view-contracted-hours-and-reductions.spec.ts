import { describe } from "node:test";
import { getRunMode } from "@utils/testMode";
import { test } from "@fixtures/PageFixtures";
import { resetAllScenarios, setupScenario } from '@utils/setup-wiremock-scenario-state';

describe('Happy Path - Scenario 13 - Able to view contracted hours and reductions for POs', () => {
        test.beforeAll(async () => {
        await setupScenario('GET.team.choose-practitioner', 'Restricted');
    })
    test(`Able to view contracted hours and reductions for POs.
        @smoke @regression @e2e @wfp-3303`, async ({ regionsPage, pduPage,
        selectYourTeamsPage, yourTeamsPage,
        unallocatedCasesPage, caseSummaryPage,
        allocateToAProbationPractitionerPage,
        youAreAllocatingPage, reviewYourAllocationNotesPage,
        allocateTheCasePage, caseAllocatedPage, page }, testInfo) => {

        const mode = getRunMode(testInfo);
        await regionsPage.completeRegionsPage(mode, page);
        await pduPage.completePduPage(mode, page);
        await selectYourTeamsPage.completeSelectYourTeamsPage(mode, page);
        await yourTeamsPage.completeYourTeamsPage(mode, page);
        await unallocatedCasesPage.completeUnallocatedCasesWithRestrictedCase(mode, page, 'Pearl Gorczany');
        await caseSummaryPage.completeCaseSummaryPage(mode, page, 'Restricted access');

        // Verify first row's (Pauline Silver) hours and reductions
        await allocateToAProbationPractitionerPage.verifyContractedHours(page, 1, '37 hours');
        await allocateToAProbationPractitionerPage.verifyReductions(page, 1, '7 hours');
        await allocateToAProbationPractitionerPage.clickViewWorkload(page, 1);
        await allocateToAProbationPractitionerPage.verifyActiveReductions(page, 1, '7 hours a week', [['PQiP 21 Standard 18-21 mths', '2 hours a week until 5 December 2026'], 
                                                                                                      ['Mentoring-mid 3 5 Standard 0-6 mths', '5 hours a week until 30 June 2027']])

        // Verify second row's (Coco Pint) hours and reductions
        await allocateToAProbationPractitionerPage.verifyContractedHours(page, 2, '-');
        await allocateToAProbationPractitionerPage.verifyReductions(page, 2, '0 hours');
        await allocateToAProbationPractitionerPage.clickViewWorkload(page, 2);
        await allocateToAProbationPractitionerPage.verifyNoActiveReductions(page, 2, 'No active reductions');

        // Verify third row's (Carlo Veo) hours and reductions
        await allocateToAProbationPractitionerPage.verifyContractedHours(page, 3, '35 hours');
        await allocateToAProbationPractitionerPage.verifyReductions(page, 3, '6.5 hours');
        await allocateToAProbationPractitionerPage.clickViewWorkload(page, 3);
        await allocateToAProbationPractitionerPage.verifyActiveReductions(page, 3, '6.5 hours a week', [['PQIP 30M PT 3 or 4 RKMs 28-30 Months', '6.5 hours a week until 1 July 2028']])

        await allocateToAProbationPractitionerPage.screenshotContractedHoursAndReductions(mode, page);
    });
        test.afterAll(async () => {
        await resetAllScenarios();
    });
});
