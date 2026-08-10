const {
  verifyNarrativeFigures,
  verifyNarrativeText
} = require("./verify");


function buildNarrativeFacts(customer) {
  return [
    {
      key: "closingBalance",
      value: customer.closingBalance,
      label: "closing balance",
      source: "closingBalance"
    },
    {
      key: "days90Plus",
      value: customer.ageing.days90Plus,
      label: "amount overdue by more than 90 days",
      source: "ageing.days90Plus"
    }
  ];
}


function formatCurrency(value) {
  return `₹${value.toLocaleString("en-IN")}`;
}


function generateNarrative(customer) {
  const facts = buildNarrativeFacts(customer);

  // First check that all source facts we intend to use
  // actually exist in the source data.
  const factVerification = verifyNarrativeFigures(
    customer,
    facts
  );

  if (!factVerification.passed) {
    return {
      status: "rejected",
      narrative: null,
      verification: factVerification
    };
  }

  const closingBalance = facts.find(
    fact => fact.key === "closingBalance"
  );

  const days90Plus = facts.find(
    fact => fact.key === "days90Plus"
  );

  let action;

  if (days90Plus.value > 0) {
    action = "Prioritise collection follow-up on the overdue balance.";
  } else {
    action = "Continue routine collection monitoring.";
  }

  const narrativeParts = [
  {
    text: `The account has a closing balance of ${formatCurrency(closingBalance.value)}`,
    value: closingBalance.value,
    source: closingBalance.source
  },
  {
    text: `with ${formatCurrency(days90Plus.value)} overdue by more than 90 days`,
    value: days90Plus.value,
    source: days90Plus.source
  }
];

const narrative =
  `${narrativeParts[0].text}, ` +
  `${narrativeParts[1].text}. ` +
  `${action}`;

  // Second check: inspect the actual final narrative.
  const textVerification = verifyNarrativeText(
    customer,
    narrative
  );

  if (!textVerification.passed) {
    return {
      status: "rejected",
      narrative: null,
      verification: {
        ...factVerification,
        textVerification
      }
    };
  }

  return {
    status: "approved",
    narrative,
    narrativeFigures: narrativeParts,
    verification: {
      factVerification,
      textVerification
    }
  };
}


module.exports = {
  buildNarrativeFacts,
  generateNarrative
};