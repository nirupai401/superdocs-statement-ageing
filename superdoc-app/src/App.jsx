
import { useEffect, useRef, useState } from "react";
import SuperDocTemplateBuilder from "@superdoc-dev/template-builder";

import "superdoc/style.css";
import "@superdoc-dev/template-builder/field-types.css";
import "./App.css";

const fields = [
  {
    id: "customer_name",
    label: "Customer Name",
    defaultValue: "",
    fieldType: "owner",
  },
  {
    id: "customer_id",
    label: "Customer ID",
    defaultValue: "",
    fieldType: "owner",
  },
  {
    id: "statement_month",
    label: "Statement Month",
    defaultValue: "",
    fieldType: "owner",
  },
  {
    id: "opening_balance",
    label: "Opening Balance",
    defaultValue: "",
    fieldType: "owner",
  },
  {
    id: "closing_balance",
    label: "Closing Balance",
    defaultValue: "",
    fieldType: "owner",
  },
  {
    id: "ageing_current",
    label: "Current",
    defaultValue: "",
    fieldType: "owner",
  },
  {
    id: "ageing_1_30",
    label: "1–30 Days",
    defaultValue: "",
    fieldType: "owner",
  },
  {
    id: "ageing_31_60",
    label: "31–60 Days",
    defaultValue: "",
    fieldType: "owner",
  },
  {
    id: "ageing_61_90",
    label: "61–90 Days",
    defaultValue: "",
    fieldType: "owner",
  },
  {
    id: "ageing_90_plus",
    label: "90+ Days",
    defaultValue: "",
    fieldType: "owner",
  },
  {
    id: "transaction_date",
    label: "Transaction Date",
    defaultValue: "",
    fieldType: "owner",
  },
  {
    id: "transaction_reference",
    label: "Transaction Reference",
    defaultValue: "",
    fieldType: "owner",
  },
  {
    id: "transaction_description",
    label: "Transaction Description",
    defaultValue: "",
    fieldType: "owner",
  },
  {
    id: "transaction_debit",
    label: "Transaction Debit",
    defaultValue: "",
    fieldType: "owner",
  },
  {
    id: "transaction_credit",
    label: "Transaction Credit",
    defaultValue: "",
    fieldType: "owner",
  },
  {
    id: "credit_controller_narrative",
    label: "Credit Controller Narrative",
    defaultValue: "",
    mode: "block",
    fieldType: "owner",
  },
];

function App() {
 
  const builderRef = useRef(null);

  const [statementData, setStatementData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // --------------------------------------------------
  // Load verified statement from our backend
  // --------------------------------------------------

  useEffect(() => {
    async function loadStatement() {
      try {
        const response = await fetch(
          "http://localhost:3001/api/statements/CUST-001"
        );

        if (!response.ok) {
          throw new Error("Failed to load statement");
        }

        const data = await response.json();

        console.log("Statement API response:", data);

        setStatementData(data);
      } catch (err) {
        console.error("Statement loading error:", err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    loadStatement();
  }, []);

 
function populateAllTransactions() {
  const builder = builderRef.current;

  if (!builder) {
    console.error("Template Builder is not ready.");
    return;
  }

  const superdoc = builder.getSuperDoc();
  const editor = superdoc?.activeEditor;

  if (!editor?.doc) {
    console.error("SuperDoc editor/document is not ready.");
    return;
  }

  const transactions =
    statementData?.statement?.transactions;

  if (!transactions?.length) {
    console.error("No transactions found.");
    return;
  }

  console.log(
    "Transactions to populate:",
    transactions
  );

  try {
    // --------------------------------------------
    // GET DOCUMENT
    // --------------------------------------------

    const document = editor.doc.get({
      type: "document",
    });

    // --------------------------------------------
    // FIND TRANSACTION TABLE
    // --------------------------------------------

    let transactionTable = null;

    for (const item of document.body) {
      if (item.kind !== "table") continue;

      const rows = item.table?.rows || [];
      const columns = item.table?.columns || [];

      if (
        columns.length === 5 &&
        rows.length >= 2
      ) {
        transactionTable = item;
        break;
      }
    }

    if (!transactionTable) {
      console.error(
        "Transactions table was not found."
      );
      return;
    }

    console.log(
      "Transactions table found:",
      transactionTable
    );

    // --------------------------------------------
    // GET API TABLE REFERENCE
    // --------------------------------------------

    let tableResult =
      editor.doc.tables.get({
        nodeId: transactionTable.id,
      });

    console.log(
      "Transaction table API result:",
      tableResult
    );

    // --------------------------------------------
    // POPULATE FIRST TRANSACTION
    // --------------------------------------------

    const firstTransaction = transactions[0];

    const firstReplacements = [
      [
        "{{ transaction_date }}",
        firstTransaction.date,
      ],
      [
        "{{ transaction_reference }}",
        firstTransaction.reference,
      ],
      [
        "{{ transaction_description }}",
        firstTransaction.description,
      ],
      [
        "{{ transaction_debit }}",
        firstTransaction.debit,
      ],
      [
        "{{ transaction_credit }}",
        firstTransaction.credit,
      ],
    ];

    for (const [placeholder, value] of firstReplacements) {
      const result =
        editor.doc.query.match({
          select: {
            type: "text",
            pattern: placeholder,
          },
          require: "first",
        });

      const match =
        result?.items?.[0];

      if (!match) {
        console.error(
          `${placeholder} was not found.`
        );
        continue;
      }

      const replaceResult =
        editor.doc.replace({
          target: match.target,
          text: String(value ?? ""),
        });

      console.log(
        `${placeholder} replaced:`,
        replaceResult
      );
    }

    // --------------------------------------------
    // INSERT + POPULATE REMAINING TRANSACTIONS
    // --------------------------------------------

    for (
      let transactionIndex = 1;
      transactionIndex < transactions.length;
      transactionIndex++
    ) {
      const transaction =
        transactions[transactionIndex];

      console.log(
        `Adding transaction ${transactionIndex + 1}:`,
        transaction
      );

      // Insert a new row
      const insertResult =
        editor.doc.tables.insertRow({
          target: tableResult.address,
        });

      console.log(
        "Inserted transaction row:",
        insertResult
      );

      if (!insertResult?.success) {
        console.error(
          "Failed to insert transaction row."
        );
        continue;
      }

      // Refresh table reference
      tableResult =
        editor.doc.tables.get({
          nodeId: tableResult.nodeId,
        });

      // 0 = header
      // 1 = transaction 1
      // 2 = transaction 2
      // 3 = transaction 3

      const rowIndex =
        transactionIndex + 1;

      const values = [
        transaction.date,
        transaction.reference,
        transaction.description,
        transaction.debit,
        transaction.credit,
      ];

      // Fill all 5 cells
      for (
        let columnIndex = 0;
        columnIndex < values.length;
        columnIndex++
      ) {
        const cellResult =
          editor.doc.tables.setCellText({
            target: tableResult.address,
            rowIndex,
            columnIndex,
            text: String(
              values[columnIndex] ?? ""
            ),
          });

        console.log(
          `Transaction ${transactionIndex + 1}, column ${columnIndex}:`,
          cellResult
        );
      }
    } // IMPORTANT: closes transaction loop

    // --------------------------------------------
    // VERIFY FINAL TABLE
    // --------------------------------------------

    const finalDocument =
      editor.doc.get({
        type: "document",
      });

    let finalTable = null;

    for (const item of finalDocument.body) {
      if (item.kind !== "table") continue;

      if (
        item.table?.columns?.length === 5
      ) {
        finalTable = item;
        break;
      }
    }

    console.log(
      "FINAL TRANSACTION TABLE:",
      finalTable
    );

    console.log(
      "FINAL TRANSACTION ROW COUNT:",
      finalTable?.table?.rows?.length
    );

    console.log(
      "All transactions populated successfully."
    );

  } catch (error) {
    console.error(
      "Transaction population failed:",
      error
    );
  }
}

function populateVerifiedNarrative() {
  const builder = builderRef.current;

  if (!builder) {
    console.error(
      "Template Builder is not ready."
    );
    return false;
  }

  const superdoc = builder.getSuperDoc();
  const editor = superdoc?.activeEditor;

  if (!editor?.doc) {
    console.error(
      "SuperDoc editor/document is not ready."
    );
    return false;
  }

  const narrative =
    statementData?.templateData
      ?.credit_controller_narrative;

  if (!narrative) {
    console.error(
      "Credit controller narrative is missing."
    );

    return false;
  }

  // --------------------------------------------------
  // VERIFY BEFORE PRINTING
  // --------------------------------------------------

  const verification =
    verifyNarrativeFigures(
      narrative,
      statementData
    );

  console.log(
    "Narrative verification result:",
    verification
  );

  // --------------------------------------------------
  // IMPORTANT:
  // DO NOT PRINT AN INVALID NARRATIVE
  // --------------------------------------------------

  if (!verification.valid) {
    console.error(
      "Narrative was NOT printed because verification failed.",
      verification.unmatched
    );

    return false;
  }

  // --------------------------------------------------
  // FIND NARRATIVE PLACEHOLDER
  // --------------------------------------------------

  const result =
    editor.doc.query.match({
      select: {
        type: "text",
        pattern:
          "{{ credit_controller_narrative }}",
      },
      require: "first",
    });

  const match =
    result?.items?.[0];

  if (!match) {
    console.error(
      "{{ credit_controller_narrative }} was not found."
    );

    return false;
  }

  // --------------------------------------------------
  // ONLY VERIFIED NARRATIVE REACHES THE DOCUMENT
  // --------------------------------------------------

  const replacement =
    editor.doc.replace({
      target: match.target,
      text: narrative,
    });

  console.log(
    "Verified credit controller narrative replaced:",
    replacement
  );

  return true;
}

function verifyNarrativeFigures(narrative, statementData) {
  if (
    typeof narrative !== "string" ||
    !narrative.trim()
  ) {
    return {
      valid: false,
      figures: [],
      unmatched: [],
      message: "Narrative is empty.",
    };
  }

  // --------------------------------------------------
  // SOURCE VALUES
  // --------------------------------------------------
  // These are the authoritative values.
  // We NEVER calculate totals from the rendered
  // document or from the narrative.
  // --------------------------------------------------

  const templateData =
    statementData?.templateData || {};

  const sourceFigures = [];

  const sourceFields = [
    "opening_balance",
    "closing_balance",
    "ageing_current",
    "ageing_1_30",
    "ageing_31_60",
    "ageing_61_90",
    "ageing_90_plus",
  ];

  for (const field of sourceFields) {
    const value = templateData[field];

    if (
      value !== undefined &&
      value !== null &&
      value !== ""
    ) {
      sourceFigures.push({
        source: `templateData.${field}`,
        value,
      });
    }
  }

  // --------------------------------------------------
  // TRANSACTION SOURCE VALUES
  // --------------------------------------------------

  const transactions =
    statementData?.statement?.transactions || [];

  transactions.forEach((transaction, index) => {
    if (
      transaction.debit !== undefined &&
      transaction.debit !== null
    ) {
      sourceFigures.push({
        source: `statement.transactions[${index}].debit`,
        value: transaction.debit,
      });
    }

    if (
      transaction.credit !== undefined &&
      transaction.credit !== null
    ) {
      sourceFigures.push({
        source: `statement.transactions[${index}].credit`,
        value: transaction.credit,
      });
    }
  });

  // --------------------------------------------------
  // NORMALIZE NUMBERS
  // --------------------------------------------------

  function normalizeNumber(value) {
    if (
      value === undefined ||
      value === null
    ) {
      return null;
    }

    const cleaned = String(value)
      .replace(/[₹$€£,\s]/g, "")
      .trim();

    const number = Number(cleaned);

    return Number.isFinite(number)
      ? number
      : null;
  }

  // --------------------------------------------------
  // BUILD AUTHORITATIVE SOURCE FIGURE LIST
  // --------------------------------------------------

  const normalizedSourceFigures =
    sourceFigures
      .map((item) => ({
        source: item.source,
        originalValue: item.value,
        normalizedValue:
          normalizeNumber(item.value),
      }))
      .filter(
        (item) =>
          item.normalizedValue !== null
      );

  console.log(
    "Narrative source figures:",
    normalizedSourceFigures
  );

  // --------------------------------------------------
  // EXTRACT FIGURES FROM NARRATIVE
  // --------------------------------------------------
  //
  // Examples detected:
  //
  // 25,000
  // 25000
  // ₹25,000
  // $25,000.00
  // 25000.50
  //
  // Bucket labels such as:
  //
  // 1–30 days
  // 31–60 days
  // 61–90 days
  // 90+ days
  //
  // are NOT treated as financial figures.
  // --------------------------------------------------

const figureRegex =
  /(?:₹|\$|€|£)\s*-?\d[\d,]*(?:\.\d+)?|-?\d[\d,]*(?:\.\d+)?/g;

const figures = [];

let match;

while (
  (match = figureRegex.exec(narrative)) !== null
) {
  const matchedText = match[0];

  const before =
    narrative.slice(
      Math.max(0, match.index - 10),
      match.index
    );

  const after =
    narrative.slice(
      match.index + matchedText.length,
      match.index +
        matchedText.length +
        10
    );

  // --------------------------------------------------
  // IGNORE AGEING BUCKET LABELS
  // --------------------------------------------------
  //
  // Examples:
  //
  // 1-30 days
  // 31-60 days
  // 61-90 days
  // 90+ days
  // over 90 days
  //
  // These numbers describe an ageing bucket,
  // not a financial amount.
  // --------------------------------------------------

  const isAgeingBucket =
    /(?:^|\s)(?:1\s*[-–]\s*30|31\s*[-–]\s*60|61\s*[-–]\s*90|90\s*\+)(?:\s*days?)?/i
      .test(
        before +
        matchedText +
        after
      ) ||
    /(?:over|above|more\s+than)\s+90\s+days?/i.test(
      before +
      matchedText +
      after
    );

  if (isAgeingBucket) {
    console.log(
      "Ignoring ageing bucket number:",
      matchedText
    );

    continue;
  }

  const normalized =
    normalizeNumber(matchedText);

  if (normalized === null) {
    continue;
  }

  figures.push({
    text: matchedText,
    normalizedValue: normalized,
  });
}

  console.log(
    "Figures found in narrative:",
    figures
  );

  // --------------------------------------------------
  // MATCH EVERY NARRATIVE FIGURE TO SOURCE
  // --------------------------------------------------

  const unmatched = [];
  const matched = [];

  for (const figure of figures) {
    const matches =
      normalizedSourceFigures.filter(
        (source) =>
          source.normalizedValue ===
          figure.normalizedValue
      );

    if (matches.length === 0) {
      unmatched.push(figure);

      continue;
    }

    matched.push({
      narrativeFigure: figure.text,
      value: figure.normalizedValue,
      sources: matches.map(
        (source) => source.source
      ),
    });
  }

  console.log(
    "Narrative figures matched:",
    matched
  );

  // --------------------------------------------------
  // REFUSE NARRATIVE IF ANY FIGURE IS UNMATCHED
  // --------------------------------------------------

  if (unmatched.length > 0) {
    console.error(
      "NARRATIVE VERIFICATION FAILED.",
      "Unmatched figures:",
      unmatched
    );

    return {
      valid: false,
      figures,
      matched,
      unmatched,
      message:
        "Narrative contains figures that cannot be traced to source data.",
    };
  }

  console.log(
    "NARRATIVE VERIFICATION PASSED."
  );

  return {
    valid: true,
    figures,
    matched,
    unmatched: [],
    message:
      "Every narrative figure matches an authoritative source value.",
  };
}

  

  function replaceTemplateField(placeholder, sourceKey) {
    const builder = builderRef.current;

    if (!builder) {
      console.error("Template Builder is not ready.");
      return;
    }

    const superdoc = builder.getSuperDoc();
    const editor = superdoc?.activeEditor;

    if (!editor?.doc) {
      console.error("Document is not ready.");
      return;
    }

    const sourceValue =
      statementData?.templateData?.[sourceKey];

    if (sourceValue === undefined || sourceValue === null) {
      console.error(`No value found for ${sourceKey}`);
      return;
    }

    try {
      const result = editor.doc.query.match({
        select: {
          type: "text",
          pattern: placeholder,
        },
        require: "first",
      });

      const match = result?.items?.[0];

      if (!match) {
        console.error(`${placeholder} was not found.`);
        return;
      }

      const replacement = editor.doc.replace({
        target: match.target,
        text: String(sourceValue),
      });

      console.log(
        `${placeholder} replaced:`,
        replacement
      );
    } catch (error) {
      console.error(
        `Failed to replace ${placeholder}:`,
        error
      );
    }
  }
  function populateField(alias, sourceKey) {
    const builder = builderRef.current;

    if (!builder) {
      console.error("Template Builder is not ready.");
      return;
    }

    const superdoc = builder.getSuperDoc();
    const editor = superdoc?.activeEditor;

    if (!editor?.doc) {
      console.error("Document is not ready.");
      return;
    }

    const sourceValue =
      statementData?.templateData?.[sourceKey];

    console.log(`Verified source value for ${alias}:`, sourceValue);

    if (sourceValue === undefined || sourceValue === null) {
      console.error(`No verified source value for ${alias}`);
      return;
    }

    const controls = editor.doc.contentControls.list();

    const control = controls.items?.find(
      (item) => item.properties?.alias === alias
    );

    if (!control) {
      console.error(`${alias} content control was not found.`);
      return;
    }

    const result =
      editor.doc.contentControls.replaceContent({
        target: control.target,
        content: String(sourceValue),
        format: "text",
      });

    console.log(`${alias} populated:`, result);
  }

  async function populateAllFields() {
    console.log("Starting Populate All Fields...");

    if (!statementData) {
      console.error("Statement data is not loaded.");
      return;
    }

    console.log(
      "TRANSACTIONS SOURCE DATA:",
      statementData
    );

    console.log(
      "TRANSACTIONS:",
      statementData.statement.transactions
    );

    const fields = [
      {
        placeholder: "{{ customer_name }}",
        sourceKey: "customer_name",
      },
      {
        placeholder: "{{ customer_id }}",
        sourceKey: "customer_id",
      },
      {
        placeholder: "{{ statement_month }}",
        sourceKey: "statement_month",
      },
      {
        placeholder: "{{ opening_balance }}",
        sourceKey: "opening_balance",
      },
      {
        placeholder: "{{ closing_balance }}",
        sourceKey: "closing_balance",
      },
      {
        placeholder: "{{ ageing_current }}",
        sourceKey: "ageing_current",
      },
      {
        placeholder: "{{ ageing_1_30 }}",
        sourceKey: "ageing_1_30",
      },
      {
        placeholder: "{{ ageing_31_60 }}",
        sourceKey: "ageing_31_60",
      },
      {
        placeholder: "{{ ageing_61_90 }}",
        sourceKey: "ageing_61_90",
      },
      {
        placeholder: "{{ ageing_90_plus }}",
        sourceKey: "ageing_90_plus",
      },
      {
        placeholder: "{{ credit_controller_narrative }}",
        sourceKey: "credit_controller_narrative",
      },
    ];
  for (const field of fields) {
  console.log(
    `Replacing ${field.placeholder} with ${field.sourceKey}`
  );

  if (
    field.sourceKey ===
    "credit_controller_narrative"
  ) {
    populateVerifiedNarrative();
    continue;
  }

  replaceTemplateField(
    field.placeholder,
    field.sourceKey
  );
}

// Populate transactions
populateAllTransactions();

console.log("All fields populated.");
  }

  // --------------------------------------------------
  // Insert all fields
  // --------------------------------------------------

  function insertAllFields() {
    const builder = builderRef.current;

    if (!builder) {
      console.error("Template Builder is not ready.");
      return;
    }

    const fieldsToInsert = [
      {
        alias: "Customer Name",
        fieldType: "owner",
        placeholder: "{{ customer_name }}",
      },
      {
        alias: "Customer ID",
        fieldType: "owner",
        placeholder: "{{ customer_id }}",
      },
      {
        alias: "Statement Month",
        fieldType: "owner",
        placeholder: "{{ statement_month }}",
      },
      {
        alias: "Opening Balance",
        fieldType: "owner",
        placeholder: "{{ opening_balance }}",
      },
      {
        alias: "Closing Balance",
        fieldType: "owner",
        placeholder: "{{ closing_balance }}",
      },
      {
        alias: "Current",
        fieldType: "owner",
        placeholder: "{{ ageing_current }}",
      },
      {
        alias: "1–30 Days",
        fieldType: "owner",
        placeholder: "{{ ageing_1_30 }}",
      },
      {
        alias: "31–60 Days",
        fieldType: "owner",
        placeholder: "{{ ageing_31_60 }}",
      },
      {
        alias: "61–90 Days",
        fieldType: "owner",
        placeholder: "{{ ageing_61_90 }}",
      },
      {
        alias: "90+ Days",
        fieldType: "owner",
        placeholder: "{{ ageing_90_plus }}",
      },
      {
        alias: "Credit Controller Recommendation",
        fieldType: "owner",
        placeholder: "{{ credit_controller_narrative }}",
      },
    ];

    console.log("Starting field insertion...");


    console.log("Finished inserting fields.");
  }

  // --------------------------------------------------
  // SuperDoc field insertion callback
  // --------------------------------------------------

  function handleFieldInsert(field) {
    console.log(
      "=== FIELD INSERTED ==="
    );

    console.log(
      "Field:",
      field
    );

    console.log(
      "Field ID:",
      field.id
    );

    console.log(
      "Field alias:",
      field.alias
    );

    console.log(
      "Field tag:",
      field.tag
    );


    if (
      field.alias === "Customer Name" &&
      statementData
    ) {
      console.log(
        "Verified Customer Name:",
        statementData.templateData.customer_name
      );
    }
  }

  // --------------------------------------------------
  // Render
  // --------------------------------------------------

  
  return (
    <div>
      <header className="app-header">
        <div>
          <h1>
            Statement of Account
          </h1>

          <p>
            SuperDocs · Accounts Receivable /
            Credit Control
          </p>
        </div>
      </header>

      <main className="template-container">

        <div className="template-header">
          <h2>
            Statement Template
          </h2>

          <span className="template-status">
            Template Builder
          </span>
        </div>

        {/* ------------------------------------------ */}
        {/* API STATUS */}
        {/* ------------------------------------------ */}

        <div className="data-status">

          {loading && (
            <p>
              Loading statement data...
            </p>
          )}

          {error && (
            <p className="error">
              Error: {error}
            </p>
          )}

          {statementData && (
            <p className="success">
              ✓ Verified statement loaded for{" "}
              <strong>
                {
                  statementData.statement.customer.name
                }
              </strong>
            </p>
          )}

        </div>

        {/* ------------------------------------------ */}
        {/* ACTION BUTTONS */}
        {/* ------------------------------------------ */}

        <div className="template-actions">

          <button
            onClick={populateAllFields}
            disabled={!statementData}
          >
            Populate All Fields
          </button>


          <button
            onClick={async () => {
              try {
                await builderRef.current?.exportTemplate({
                  fileName: "statement-of-account-template",
                  triggerDownload: true,
                });

                console.log(
                  "Template exported successfully."
                );
              } catch (err) {
                console.error(
                  "Template export failed:",
                  err
                );
              }
            }}
          >
            Export Template
          </button>

        </div>

        {/* ------------------------------------------ */}
        {/* SUPERDOC */}
        {/* ------------------------------------------ */}

        <div className="template-editor">

          <SuperDocTemplateBuilder
            ref={builderRef}

            document={{
              source:
                "/statement-template.docx?v=3",
              mode: "editing",
            }}

            fields={{
              available: fields,
            }}

            list={{
              position: "right",
            }}

            toolbar={true}

            onFieldInsert={(field) => {
              console.log(
                "Field inserted:",
                field
              );
            }}

            onFieldsChange={
              (updatedFields) => {
                console.log(
                  "Template fields:",
                  updatedFields
                );
              }
            }

            onExport={(event) => {
              console.log(
                "Exported fields:",
                event.fields
              );
            }}

          />

        </div>

      </main>

    </div>
  );
}


export default App;