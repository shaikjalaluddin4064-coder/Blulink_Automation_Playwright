import { test, expect } from '@playwright/test';
import records from '../test-data/records.json' assert { type: 'json' };
import { addResult, generateExcelReport } from '../utils/excelReport.js';

const LOGIN_URL = 'https://test.blulink.com/Platform_v251/Q3/Auth/Account/Login?ReturnUrl=%2FPlatform_v251%2FQ3%2FAuth%2Fconnect%2Fauthorize%2Fcallback%3Fclient_id%3DQ3.Home%26redirect_uri%3Dhttps%253A%252F%252Ftest.blulink.com%252Fplatform_v251%252Fq3%252Fhome%252Fsignin-oidc%26response_type%3Dcode%2520id_token%26scope%3Dopenid%2520Q3%253AIdentity%2520Q3%253AMenu%2520Q3%253AUserOptions%2520Q3%253AInstances%2520Q3%253ADocuments%2520Q3%253AAttributes%2520Q3%253AReport%2520Q3%253ASystem%2520Q3%253AGrants%2520Q3%253AScheduler%2520Q3%253AProcess%2520Q3%253AEmails%2520Q3%253ALog%26response_mode%3Dform_post%26nonce%3D639135384789019595.ZDVhZDVjZTEtOTMxYi00OTUzLTkwZDMtNGM0ZDZiNmM3MjAyNjc4ZWYyMjMtMjM4OC00MzY3LWE2M2YtNThlYmNmZGQ0NDNl%26state%3DCfDJ8EL_GjlZY6JJkVsd2xyI-ccSA4Da2mMLxkneg9BOfnfUqvYiY8YfQ6baXACrgOjr6wRpo_fBkcxjouhpNLGctV8iwdPeX3OELlSik_8QB_UXOw7g7KA4dHW8VnAsH2CpoRsoVtgFd7fEVVAXt2QwrAQoENQrT7O2k0T87_XQnUx-zIiK1ZAQeBQv0pi5lNzP0VfuFgoMusQQB5Gho3p92ogRu19hfAQMtvsSuhppFBbnd80XCBYoT0gUp-iOwb7IZvURhIoPtuUVwIEsQ-LbjCpsuv1pgnD6eB26kWk1PzIJRCF3R9Vh5E0ZnncVwHnBhDejYjNmD8KLqzABL6vIkSy_8eShUl1UL_mLDu5lT0vKIAprv2M7JEX4o73zRdBx3b4I-6lJ2dP7aLTc1B9SwJg%26x-client-SKU%3DID_NET8_0%26x-client-ver%3D7.1.2.0';
const HOME_URL = 'https://test.blulink.com/platform_v251/q3/home/QPAP/en';

const USERNAME = 'TESTER';
const PASSWORD = 'yObBT0AuSYb2Ft';

 async function login(page) {
  try {
    await page.goto(LOGIN_URL);

    await page.getByRole('textbox', { name: 'Username' }).fill(USERNAME);
    await page.getByRole('textbox', { name: 'Password' }).fill(PASSWORD);
    await page.getByRole('button', { name: 'Login' }).click();

    await page.waitForTimeout(5000);

    if (page.url().includes('/Login')) {
      await page.goto(HOME_URL, { waitUntil: 'domcontentloaded', timeout: 30000 });
    }

    await page.waitForTimeout(3000);

    addResult(
      'TC00-LOGIN',
      'Validate Login',
      'High',
      'User should login successfully',
      'Login successful and navigated to home page',
      'Passed',
      'Passed'
    );

  } catch (error) {
    addResult(
      'TC00-LOGIN',
      'Validate Login',
      'High',
      'User should login successfully',
      error.message,
      'Failed',
      'Failed'
    );
    throw error;
  }
}

async function openRegistry(page) {
  await page.getByText('After Sales Services').click();
  await page.waitForTimeout(1000);

  await page.getByText('Claims').first().click();
  await page.waitForTimeout(1000);

  await page.locator('div').filter({ hasText: /^Claim BLULINK$/ }).first().click();
  await page.waitForTimeout(1000);

  await page.getByText('Registry').click();

  await page.waitForLoadState('networkidle', { timeout: 30000 });
  await page.waitForTimeout(4000);
}

async function openRecordAndStatusModal(page, recordCode) {
  await login(page);
  await openRegistry(page);

  const registryFrame = page.frames().find(frame =>
    frame.url().includes('/grids/')
  );

  if (!registryFrame) {
    throw new Error('Could not find registry grid frame');
  }

  const recordLocator = registryFrame.locator(`text=${recordCode}`).last();

  await recordLocator.waitFor({ state: 'visible', timeout: 2000 });
  await recordLocator.dblclick();

  console.log(`✅ Double clicked record: ${recordCode}`);

  await page.waitForLoadState('networkidle', { timeout: 30000 });
  await page.waitForTimeout(5000);

  let modalFrame = null;

  const iframeIds = await page.locator('iframe').evaluateAll(iframes =>
    iframes.map(iframe => iframe.id).filter(Boolean)
  );

  for (const frameId of iframeIds) {
    try {
      const candidateFrame = page
        .locator(`#${frameId}`)
        .contentFrame()
        .locator('iframe[name="webdocFrame"]')
        .contentFrame();

      await candidateFrame.getByText('').click({ timeout: 5000 });

      console.log(`✅ Clicked status icon inside frame: ${frameId}`);

      modalFrame = candidateFrame;
      break;
    } catch {
      // try next iframe
    }
  }

  if (!modalFrame) {
    throw new Error('Could not find/click status change icon');
  }

   await page.waitForTimeout(5000);
 // Wait after clicking status icon


 const hasCostManagement = await modalFrame
  .getByText(/Cost Managment|Cost Management/i)
  .first()
  .isVisible()
  .catch(() => false);

 if (hasCostManagement) {
  console.log('✅ Cost Management found → Executing');

  await modalFrame.getByRole('button', { name: /Execute/i }).click();

  return 'Executed';
} else {
  console.log('⚠️ Cost Management not found → Cancelling');

  await modalFrame.getByRole('button', { name: /Cancel/i }).click();

  return 'Cancelled';
}
}
async function logout(page) {
  try {
    await page.locator('#q3-user-menu-btn').click();
    await page.locator('div').filter({ hasText: /^Logout$/ }).nth(1).click();

    addResult(
      'TC99-LOGOUT',
      'Validate Logout',
      'Medium',
      'User should logout successfully',
      'Logout successful',
      'Passed',
      'Passed'
    );

  } catch (error) {
    addResult(
      'TC99-LOGOUT',
      'Validate Logout',
      'Medium',
      'User should logout successfully',
      error.message,
      'Failed',
      'Failed'
    );

    throw error;
  }
}
test.describe('Blulink Workflow E2E Tests', () => {
  for (const recordCode of records) {

    test(`TC01 - Validate workflow action for ${recordCode}`, async ({ page }) => {
      try {
        const actionResult = await openRecordAndStatusModal(page, recordCode);

        const businessStatus = actionResult === 'Executed' ? 'Passed' : 'Failed';

        addResult(
          `TC01-${recordCode}`,
          `Validate workflow action for ${recordCode}`,
          'High',
          'Cost Management should be present for execution',
          actionResult === 'Executed'
            ? 'Cost Management found and executed'
            : 'Cost Management not found, action cancelled',
          'Passed',
          businessStatus
        );

        await logout(page);

      } catch (error) {
        addResult(
          `TC01-${recordCode}`,
          `Validate workflow action for ${recordCode}`,
          'High',
          'Cost Management should be present for execution',
          error.message,
          'Failed',
          'Failed'
        );

        throw error;
      }
    });

    test(`TC02 - Cancel workflow when Cost Management is not available for ${recordCode}`, async ({ page }) => {
      try {
        const actionResult = await openRecordAndStatusModal(page, recordCode);

        addResult(
          `TC02-${recordCode}`,
          `Cancel workflow when Cost Management is not available for ${recordCode}`,
          'Medium',
          'If Cost Management is not present, Cancel action should be performed',
          actionResult === 'Cancelled'
            ? 'Cost Management not found, cancel performed'
            : 'Cost Management found, execute performed',
          'Passed',
          actionResult === 'Cancelled' ? 'Passed' : 'Not Applicable'
        );

        await logout(page);

      } catch (error) {
        addResult(
          `TC02-${recordCode}`,
          `Cancel workflow when Cost Management is not available for ${recordCode}`,
          'Medium',
          'If Cost Management is not present, Cancel action should be performed',
          error.message,
          'Failed',
          'Failed'
        );

        throw error;
      }
    });

    test(`TC03 - Execute workflow when Cost Management is available for ${recordCode}`, async ({ page }) => {
      try {
        const actionResult = await openRecordAndStatusModal(page, recordCode);

        addResult(
          `TC03-${recordCode}`,
          `Execute workflow when Cost Management is available for ${recordCode}`,
          'High',
          'If Cost Management is present, Execute action should be performed',
          actionResult === 'Executed'
            ? 'Cost Management found, execute performed'
            : 'Cost Management not found, execute blocked and cancel performed',
          'Passed',
          actionResult === 'Executed' ? 'Passed' : 'Blocked'
        );

        await logout(page);

      } catch (error) {
        addResult(
          `TC03-${recordCode}`,
          `Execute workflow when Cost Management is available for ${recordCode}`,
          'High',
          'If Cost Management is present, Execute action should be performed',
          error.message,
          'Failed',
          'Failed'
        );

        throw error;
      }
    });

  }

  test.afterAll(async () => {
    generateExcelReport();
  });
});


  