function buildTransactionRows(statement) {
  return statement.transactions.map((transaction) => ({
    date: transaction.date,
    reference: transaction.reference,
    description: transaction.description,
    debit: transaction.debit
      ? `₹${transaction.debit.toLocaleString("en-IN")}`
      : "",
    credit: transaction.credit
      ? `₹${transaction.credit.toLocaleString("en-IN")}`
      : ""
  }));
}

module.exports = {
  buildTransactionRows
};