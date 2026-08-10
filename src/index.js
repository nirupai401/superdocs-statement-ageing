const customers = require("../data/customers.json");
const { buildStatement } = require("./statement");


function generateStatementPack(customers) {
  return customers.map(customer => {
    return buildStatement(customer);
  });
}


const statements = generateStatementPack(customers);

console.log(
  JSON.stringify(statements, null, 2)
);


module.exports = {
  generateStatementPack
};