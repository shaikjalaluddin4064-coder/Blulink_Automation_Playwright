import ExcelJS from 'exceljs';

const reportData = [];

export function addResult(
  testCaseId,
  scenario,
  priority,
  expected,
  actual,
  automationStatus,
  businessStatus
) {
  reportData.push({
    testCaseId,
    scenario,
    priority,
    expected,
    actual,
    automationStatus,
    businessStatus
  });
}

export async function generateExcelReport() {
  const workbook = new ExcelJS.Workbook();
  const sheet = workbook.addWorksheet('Execution Report');

  sheet.columns = [
    { header: 'Test Case ID', key: 'testCaseId', width: 25 },
    { header: 'Scenario', key: 'scenario', width: 55 },
    { header: 'Priority', key: 'priority', width: 15 },
    { header: 'Expected Result', key: 'expected', width: 55 },
    { header: 'Actual Result', key: 'actual', width: 55 },
    { header: 'Automation Status', key: 'automationStatus', width: 20 },
    { header: 'Business Status', key: 'businessStatus', width: 20 }
  ];

  reportData.forEach(row => {
    sheet.addRow(row);
  });

  sheet.getRow(1).font = { bold: true, color: { argb: 'FFFFFFFF' } };
  sheet.getRow(1).fill = {
    type: 'pattern',
    pattern: 'solid',
    fgColor: { argb: 'FF1F4E78' }
  };

  sheet.eachRow(row => {
    row.eachCell(cell => {
      cell.alignment = { vertical: 'middle', wrapText: true };
      cell.border = {
        top: { style: 'thin' },
        left: { style: 'thin' },
        bottom: { style: 'thin' },
        right: { style: 'thin' }
      };
    });
  });

  sheet.eachRow((row, rowNumber) => {
    if (rowNumber === 1) return;

    const automationCell = row.getCell('automationStatus');
    const businessCell = row.getCell('businessStatus');

    if (automationCell.value === 'Passed') {
      automationCell.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'FFC6EFCE' }
      };
    }

    if (automationCell.value === 'Failed') {
      automationCell.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'FFFFC7CE' }
      };
    }

    if (businessCell.value === 'Passed') {
      businessCell.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'FFC6EFCE' }
      };
    }

    if (businessCell.value === 'Failed') {
      businessCell.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'FFFFC7CE' }
      };
    }

    if (businessCell.value === 'Blocked') {
      businessCell.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'FFFFEB9C' }
      };
    }

    if (businessCell.value === 'Not Applicable') {
      businessCell.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'FFD9EAD3' }
      };
    }
  });

  const totalTests = reportData.length;
  const totalPassed = reportData.filter(r => r.automationStatus === 'Passed').length;
  const totalFailed = reportData.filter(r => r.automationStatus === 'Failed').length;

  const totalBusinessPassed = reportData.filter(r => r.businessStatus === 'Passed').length;
  const totalBusinessFailed = reportData.filter(r => r.businessStatus === 'Failed').length;
  const totalBusinessBlocked = reportData.filter(r => r.businessStatus === 'Blocked').length;

  sheet.addRow([]);

  const summaryRow = sheet.addRow({
    testCaseId: 'SUMMARY',
    scenario: `Automation → Total: ${totalTests} | Passed: ${totalPassed} | Failed: ${totalFailed}`,
    priority: '',
    expected: `Business → Passed: ${totalBusinessPassed} | Failed: ${totalBusinessFailed} | Blocked: ${totalBusinessBlocked}`,
    actual: '',
    automationStatus: `${totalTests > 0 ? Math.round((totalPassed / totalTests) * 100) : 0}% Auto Pass Rate`,
    businessStatus: ''
  });

  summaryRow.font = { bold: true, size: 11 };
  summaryRow.fill = {
    type: 'pattern',
    pattern: 'solid',
    fgColor: { argb: 'FFFFF2CC' }
  };
  summaryRow.height = 22;

  await workbook.xlsx.writeFile('Blulink_Automation_Report.xlsx');

  console.log('─────────────────────────────────────');
  console.log('  Report created: Blulink_Automation_Report.xlsx');
  console.log(`  Total Tests      : ${totalTests}`);
  console.log(`  Auto Passed      : ${totalPassed}`);
  console.log(`  Auto Failed      : ${totalFailed}`);
  console.log(`  Business Passed  : ${totalBusinessPassed}`);
  console.log(`  Business Failed  : ${totalBusinessFailed}`);
  console.log(`  Business Blocked : ${totalBusinessBlocked}`);
  console.log('─────────────────────────────────────');
}