const express = require("express");
const cors = require("cors");

const customers = require("./data/customers.json");
const { buildStatement } = require("./src/statement");
const { buildTemplateData } = require("./src/templateData");

const app = express();

app.use(cors());
app.use(express.json());

app.get("/api/statements/:customerId", (req, res) => {
  const customer = customers.find(
    (item) => item.customerId === req.params.customerId
  );

  if (!customer) {
    return res.status(404).json({
      error: "Customer not found"
    });
  }

  const statement = buildStatement(customer);

  if (statement.status !== "approved") {
    return res.status(422).json(statement);
  }

  const templateData = buildTemplateData(statement);

  res.json({
    statement,
    templateData
  });
});

const PORT = 3001;

app.listen(PORT, () => {
  console.log(`Statement API running on http://localhost:${PORT}`);
});