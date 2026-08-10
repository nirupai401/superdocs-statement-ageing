const {
  Document,
  Packer,
  Paragraph,
  TextRun,
  Table,
  TableRow,
  TableCell,
  HeadingLevel,
  AlignmentType,
  WidthType,
  BorderStyle
} = require("docx");

const fs = require("fs");
const path = require("path");


const outputDirectory = path.join(
  __dirname,
  "..",
  "superdoc-app",
  "public"
);

const outputFile = path.join(
  outputDirectory,
  "statement-template.docx"
);


const border = {
  style: BorderStyle.SINGLE,
  size: 1,
  color: "D9DEE5"
};


function cell(text, bold = false) {
  return new TableCell({
    children: [
      new Paragraph({
        children: [
          new TextRun({
            text,
            bold
          })
        ]
      })
    ],
    borders: {
      top: border,
      bottom: border,
      left: border,
      right: border
    }
  });
}


function heading(text) {
  return new Paragraph({
    text,
    heading: HeadingLevel.HEADING_2,
    spacing: {
      before: 240,
      after: 120
    }
  });
}


const document = new Document({
  sections: [
    {
      properties: {
        page: {
          margin: {
            top: 720,
            right: 720,
            bottom: 720,
            left: 720
          }
        }
      },

      children: [

        new Paragraph({
          alignment: AlignmentType.CENTER,
          children: [
            new TextRun({
              text: "SUPERDOCS",
              bold: true,
              size: 32
            })
          ],
          spacing: {
            after: 80
          }
        }),

        new Paragraph({
          alignment: AlignmentType.CENTER,
          children: [
            new TextRun({
              text: "STATEMENT OF ACCOUNT",
              bold: true,
              size: 24
            })
          ],
          spacing: {
            after: 40
          }
        }),

        new Paragraph({
          alignment: AlignmentType.CENTER,
          children: [
            new TextRun({
              text: "{{ statement_month }}",
              size: 18
            })
          ],
          spacing: {
            after: 300
          }
        }),

        heading("Customer Information"),

        new Table({
          width: {
            size: 100,
            type: WidthType.PERCENTAGE
          },
          rows: [
            new TableRow({
              children: [
                cell("Customer"),
                cell("{{ customer_name }}")
              ]
            }),
            new TableRow({
              children: [
                cell("Account ID"),
                cell("{{ customer_id }}")
              ]
            })
          ]
        }),

        heading("Account Summary"),

        new Table({
          width: {
            size: 100,
            type: WidthType.PERCENTAGE
          },
          rows: [
            new TableRow({
              children: [
                cell("Opening Balance", true),
                cell("{{ opening_balance }}")
              ]
            }),
            new TableRow({
              children: [
                cell("Closing Balance", true),
                cell("{{ closing_balance }}")
              ]
            })
          ]
        }),

        heading("Transactions"),

        new Table({
          width: {
            size: 100,
            type: WidthType.PERCENTAGE
          },
          rows: [
            new TableRow({
              children: [
                cell("Date", true),
                cell("Reference", true),
                cell("Description", true),
                cell("Debit", true),
                cell("Credit", true)
              ]
            }),
            new TableRow({
              children: [
                cell("{{ transaction_date }}"),
                cell("{{ transaction_reference }}"),
                cell("{{ transaction_description }}"),
                cell("{{ transaction_debit }}"),
                cell("{{ transaction_credit }}")
              ]
            })
          ]
        }),

        heading("Ageing"),

        new Table({
          width: {
            size: 100,
            type: WidthType.PERCENTAGE
          },
          rows: [
            new TableRow({
              children: [
                cell("Age Bucket", true),
                cell("Amount", true)
              ]
            }),
            new TableRow({
              children: [
                cell("Current"),
                cell("{{ ageing_current }}")
              ]
            }),
            new TableRow({
              children: [
                cell("1–30 Days"),
                cell("{{ ageing_1_30 }}")
              ]
            }),
            new TableRow({
              children: [
                cell("31–60 Days"),
                cell("{{ ageing_31_60 }}")
              ]
            }),
            new TableRow({
              children: [
                cell("61–90 Days"),
                cell("{{ ageing_61_90 }}")
              ]
            }),
            new TableRow({
              children: [
                cell("90+ Days"),
                cell("{{ ageing_90_plus }}")
              ]
            })
          ]
        }),

        heading("Credit Controller Recommendation"),

        new Paragraph({
          children: [
            new TextRun({
              text: "{{ credit_controller_narrative }}"
            })
          ],
          spacing: {
            after: 240
          }
        }),

        new Paragraph({
          children: [
            new TextRun({
              text: "Generated from verified source data.",
              italics: true,
              size: 16
            })
          ]
        })
      ]
    }
  ]
});


async function createTemplate() {
  fs.mkdirSync(outputDirectory, {
    recursive: true
  });

  const buffer = await Packer.toBuffer(document);

  fs.writeFileSync(
    outputFile,
    buffer
  );

  console.log(
    `Template created: ${outputFile}`
  );
}


createTemplate();