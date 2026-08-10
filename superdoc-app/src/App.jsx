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

  // --------------------------------------------------
  // Inspect SuperDoc
  // --------------------------------------------------

  function inspectDocument() {
    const builder = builderRef.current;

    const superdoc = builder?.getSuperDoc();

    console.log("SuperDoc instance:", superdoc);

    const editor = superdoc?.activeEditor;

    console.log("Active editor:", editor);

    console.log(
      "Template Builder fields:",
      builder?.getFields()
    );

    if (editor?.doc) {
      const capabilities = editor.doc.capabilities();

      console.log(
        "Document capabilities:",
        capabilities
      );

      console.log(
        "Document operation names:",
        Object.keys(capabilities.operations)
      );

      console.log(
        "Field-related operations:",
        Object.keys(capabilities.operations).filter(
          (name) =>
            /field|control|sdt|content/i.test(name)
        )
      );

      console.log(
        "Content controls:",
        editor.doc.contentControls?.list?.()
      );

      console.log(
        "Document fields:",
        editor.doc.fields?.list?.()
      );
    }
  }

  // --------------------------------------------------
  // Insert Customer Name field
  // --------------------------------------------------

  function insertCustomerField() {
    const builder = builderRef.current;

    if (!builder) {
      console.error(
        "Template Builder is not ready."
      );
      return;
    }

    if (!statementData) {
      console.error(
        "Statement data is not loaded."
      );
      return;
    }

    const inserted = builder.insertField({
      alias: "Customer Name",
      fieldType: "owner",
    });

    console.log(
      "Inserted SuperDoc field:",
      inserted
    );

    console.log(
      "Verified source value:",
      statementData.templateData.customer_name
    );
  }

  // --------------------------------------------------
  // Insert all fields
  // --------------------------------------------------

  function insertAllFields() {
    const builder = builderRef.current;

    if (!builder) {
      console.error(
        "Template Builder is not ready."
      );
      return;
    }

    const fieldsToInsert = [
      {
        alias: "Customer Name",
        fieldType: "owner",
      },
      {
        alias: "Customer ID",
        fieldType: "owner",
      },
      {
        alias: "Statement Month",
        fieldType: "owner",
      },
      {
        alias: "Opening Balance",
        fieldType: "owner",
      },
      {
        alias: "Closing Balance",
        fieldType: "owner",
      },
      {
        alias: "Current",
        fieldType: "owner",
      },
      {
        alias: "1–30 Days",
        fieldType: "owner",
      },
      {
        alias: "31–60 Days",
        fieldType: "owner",
      },
      {
        alias: "61–90 Days",
        fieldType: "owner",
      },
      {
        alias: "90+ Days",
        fieldType: "owner",
      },
      {
        alias: "Transaction Date",
        fieldType: "owner",
      },
      {
        alias: "Transaction Reference",
        fieldType: "owner",
      },
      {
        alias: "Transaction Description",
        fieldType: "owner",
      },
      {
        alias: "Transaction Debit",
        fieldType: "owner",
      },
      {
        alias: "Transaction Credit",
        fieldType: "owner",
      },
      {
        alias: "Credit Controller Narrative",
        fieldType: "owner",
      },
    ];

    fieldsToInsert.forEach((field) => {
      const inserted = builder.insertField(field);

      console.log(
        "Inserted field:",
        field.alias,
        inserted
      );
    });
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

    /*const builder = builderRef.current;

    const superdoc =
      builder?.getSuperDoc();

    const editor =
      superdoc?.activeEditor;

    if (!editor?.doc) {
      console.error(
        "Document not ready"
      );

      return;
    }*/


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
    <div className="app">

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
            onClick={inspectDocument}
          >
            Inspect Document
          </button>


          <button
            onClick={() => {
              console.log(
                "Template data:",
                statementData?.templateData
              );
            }}
          >
            Inspect Statement Data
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