function buildSourceFigureIndex(customer) {
  const figures = new Map();

  function addFigure(value, source) {
    if (typeof value !== "number") {
      return;
    }

    if (!figures.has(value)) {
      figures.set(value, []);
    }

    figures.get(value).push(source);
  }

  addFigure(customer.openingBalance, "openingBalance");
  addFigure(customer.closingBalance, "closingBalance");

  customer.transactions.forEach((transaction) => {
    addFigure(
      transaction.debit,
      `transaction:${transaction.reference}:debit`
    );

    addFigure(
      transaction.credit,
      `transaction:${transaction.reference}:credit`
    );
  });

  addFigure(customer.ageing.current, "ageing.current");
  addFigure(customer.ageing.days1To30, "ageing.days1To30");
  addFigure(customer.ageing.days31To60, "ageing.days31To60");
  addFigure(customer.ageing.days61To90, "ageing.days61To90");
  addFigure(customer.ageing.days90Plus, "ageing.days90Plus");

  return figures;
}


function verifyNarrativeFigures(customer, figures) {
  const sourceIndex = buildSourceFigureIndex(customer);

  const verified = [];
  const rejected = [];

  for (const figure of figures) {
    const sources = sourceIndex.get(figure.value) || [];

    if (
      sources.length > 0 &&
      (!figure.source || sources.includes(figure.source))
    ) {
      verified.push({
        value: figure.value,
        label: figure.label,
        source: figure.source,
        sources
      });
    } else {
      rejected.push({
        value: figure.value,
        label: figure.label,
        source: figure.source,
        reason: sources.length === 0
          ? "Figure cannot be traced to source data"
          : "Figure does not match the expected source row"
      });
    }
  }

  return {
    verified,
    rejected,
    passed: rejected.length === 0
  };
}


function extractCurrencyFigures(narrative) {
  const matches = narrative.match(/₹\s?[\d,]+(?:\.\d+)?/g) || [];

  return matches.map((match) => {
    const numericValue = Number(
      match
        .replace("₹", "")
        .replace(/,/g, "")
        .trim()
    );

    return {
      value: numericValue,
      text: match
    };
  });
}


function verifyNarrativeText(customer, narrative) {
  const figures = extractCurrencyFigures(narrative);

  const sourceIndex = buildSourceFigureIndex(customer);

  const verified = [];
  const rejected = [];

  for (const figure of figures) {
    const sources = sourceIndex.get(figure.value);

    if (sources) {
      verified.push({
        value: figure.value,
        text: figure.text,
        sources
      });
    } else {
      rejected.push({
        value: figure.value,
        text: figure.text,
        reason: "Figure cannot be traced to source data"
      });
    }
  }

  return {
    figuresFound: figures,
    verified,
    rejected,
    passed: rejected.length === 0
  };
}


module.exports = {
  buildSourceFigureIndex,
  verifyNarrativeFigures,
  extractCurrencyFigures,
  verifyNarrativeText
};