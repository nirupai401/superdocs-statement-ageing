function formatCurrency(value) {
  if (!value) {
    return "";
  }

  return `₹${value.toLocaleString("en-IN")}`;
}


function buildTemplateData(statement) {
  return {
    customer_name: statement.customer.name,

    customer_id: statement.customer.id,

    statement_month: statement.statementMonth,

    opening_balance:
      statement.display.openingBalance,

    closing_balance:
      statement.display.closingBalance,

    ageing_current:
      statement.display.ageing.current,

    ageing_1_30:
      statement.display.ageing.days1To30,

    ageing_31_60:
      statement.display.ageing.days31To60,

    ageing_61_90:
      statement.display.ageing.days61To90,

    ageing_90_plus:
      statement.display.ageing.days90Plus,

    credit_controller_narrative:
      statement.narrative,

    transactions:
      statement.transactions.map(transaction => ({
        date: transaction.date,
        reference: transaction.reference,
        description: transaction.description,
        debit: formatCurrency(transaction.debit),
        credit: formatCurrency(transaction.credit)
      }))
  };
}


module.exports = {
  buildTemplateData
};