const { generateNarrative } = require("./narrative");

function formatCurrency(value) {
  return `₹${value.toLocaleString("en-IN")}`;
}

function buildStatement(customer) {
  const narrativeResult = generateNarrative(customer);

  if (narrativeResult.status !== "approved") {
    return {
      status: "rejected",
      customerId: customer.customerId,
      reason: "Narrative verification failed",
      verification: narrativeResult.verification
    };
  }

  return {
    status: "approved",

    customer: {
      id: customer.customerId,
      name: customer.customerName
    },

    statementMonth: customer.statementMonth,

    accountSummary: {
      openingBalance: customer.openingBalance,
      closingBalance: customer.closingBalance
    },

    transactions: customer.transactions.map(transaction => ({
      date: transaction.date,
      reference: transaction.reference,
      description: transaction.description,
      debit: transaction.debit,
      credit: transaction.credit
    })),

    ageing: {
      current: customer.ageing.current,
      days1To30: customer.ageing.days1To30,
      days31To60: customer.ageing.days31To60,
      days61To90: customer.ageing.days61To90,
      days90Plus: customer.ageing.days90Plus
    },

    display: {
      openingBalance: formatCurrency(customer.openingBalance),
      closingBalance: formatCurrency(customer.closingBalance),
      ageing: {
        current: formatCurrency(customer.ageing.current),
        days1To30: formatCurrency(customer.ageing.days1To30),
        days31To60: formatCurrency(customer.ageing.days31To60),
        days61To90: formatCurrency(customer.ageing.days61To90),
        days90Plus: formatCurrency(customer.ageing.days90Plus)
      }
    },

    narrative: narrativeResult.narrative,

    verification: narrativeResult.verification
  };
}

module.exports = {
  buildStatement
};