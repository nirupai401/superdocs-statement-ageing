const {
  verifyNarrativeFigures,
  verifyNarrativeText
} = require("../src/verify");

const {
  generateNarrative
} = require("../src/narrative");

const {
  buildStatement
} = require("../src/statement");

const {
  buildTemplateData
} = require("../src/templateData");

const {
  buildTransactionRows
} = require("../src/transactionRows");

const customers = require("../data/customers.json");

test("carries every transaction into document rows", () => {
  const customer = customers[0];

  const statement = buildStatement(customer);
  const rows = buildTransactionRows(statement);

  expect(rows).toHaveLength(3);

  expect(rows[0]).toEqual({
    date: "2026-07-03",
    reference: "INV-1042",
    description: "Industrial components",
    debit: "₹18,000",
    credit: ""
  });

  expect(rows[1]).toEqual({
    date: "2026-07-12",
    reference: "PAY-8821",
    description: "Customer payment",
    debit: "",
    credit: "₹10,000"
  });

  expect(rows[2]).toEqual({
    date: "2026-07-21",
    reference: "INV-1067",
    description: "Replacement parts",
    debit: "₹7,500",
    credit: ""
  });
});

test("creates template data from trusted statement values", () => {
  const customer = customers[0];

  const statement = buildStatement(customer);

  const templateData = buildTemplateData(statement);

  expect(templateData.customer_name)
    .toBe("Acme Industrial Supplies");

  expect(templateData.customer_id)
    .toBe("CUST-001");

  expect(templateData.opening_balance)
    .toBe("₹12,500");

  expect(templateData.closing_balance)
    .toBe("₹28,000");

  expect(templateData.ageing_90_plus)
    .toBe("₹5,000");

  expect(templateData.transactions)
    .toHaveLength(3);

  expect(templateData.credit_controller_narrative)
    .toContain("₹28,000");
});

test("builds a statement using source values", () => {
  const customer = customers[0];

  const statement = buildStatement(customer);

  expect(statement.status).toBe("approved");

  expect(statement.customer.name)
    .toBe("Acme Industrial Supplies");

  expect(statement.accountSummary.openingBalance)
    .toBe(12500);

  expect(statement.accountSummary.closingBalance)
    .toBe(28000);

  expect(statement.transactions).toHaveLength(3);

  expect(statement.ageing.current)
    .toBe(8000);

  expect(statement.ageing.days90Plus)
    .toBe(5000);

  expect(statement.narrative)
    .toContain("₹28,000");
});

test("accepts every figure appearing in the final narrative", () => {
  const customer = customers[0];

  const narrative =
    "The account has a closing balance of ₹28,000, " +
    "with ₹5,000 overdue by more than 90 days.";

  const result = verifyNarrativeText(
    customer,
    narrative
  );

  expect(result.passed).toBe(true);
  expect(result.rejected).toHaveLength(0);
});

test("rejects an untraceable figure appearing in the final narrative", () => {
  const customer = customers[0];

  const narrative =
    "The account has a closing balance of ₹28,000, " +
    "with ₹25,000 overdue by more than 90 days.";

  const result = verifyNarrativeText(
    customer,
    narrative
  );

  expect(result.passed).toBe(false);
  expect(result.rejected).toHaveLength(1);
  expect(result.rejected[0].value).toBe(25000);
});


test("generates a narrative using verified source figures", () => {
  const customer = customers[0];

  const result = generateNarrative(customer);

  expect(result.status).toBe("approved");

  expect(result.narrative).toContain("₹28,000");
  expect(result.narrative).toContain("₹5,000");

  expect(result.verification.factVerification.rejected).toHaveLength(0);
  expect(result.verification.textVerification.rejected).toHaveLength(0);
});


test("accepts figures that exist in source data", () => {
  const customer = customers[0];

  const result = verifyNarrativeFigures(customer, [
    {
      value: 28000,
      label: "closing balance"
    },
    {
      value: 5000,
      label: "90+ days overdue"
    }
  ]);

  expect(result.passed).toBe(true);
  expect(result.rejected).toHaveLength(0);
});


test("rejects a figure that cannot be traced to source data", () => {
  const customer = customers[0];

  const result = verifyNarrativeFigures(customer, [
    {
      value: 28000,
      label: "closing balance"
    },
    {
      value: 25000,
      label: "90+ days overdue"
    }
  ]);

  expect(result.passed).toBe(false);
  expect(result.rejected).toHaveLength(1);
  expect(result.rejected[0].value).toBe(25000);
});