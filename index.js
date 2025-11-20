const express = require("express");
const cors = require("cors");
const { PDFDocument, StandardFonts } = require("pdf-lib");

const app = express();

app.use(cors());
app.use(express.json({ limit: "10mb" }));

// Endpoint de prueba
app.get("/", (req, res) => {
  res.send("API GPT Actions OK");
});

// Endpoint para generar PDF (versión simple)
app.post("/generate-pdf", async (req, res) => {
  try {
    const { text, title } = req.body;

    const pdfDoc = await PDFDocument.create();
    const page = pdfDoc.addPage([595, 842]); // tamaño A4 aprox
    const font = await pdfDoc.embedFont(StandardFonts.Helvetica);

    const fontSize = 12;
    const margin = 50;

    let y = 800;

    page.drawText(title || "Documento", {
      x: margin,
      y,
      size: 18,
      font,
    });

    y -= 40;

    const textLines = (text || "Documento vacío").split("\n");

    for (const line of textLines) {
      page.drawText(line, {
        x: margin,
        y,
        size: fontSize,
        font,
      });
      y -= 18;
      if (y < margin) break; // simple control de overflow
    }

    const pdfBytes = await pdfDoc.save();
    const base64 = Buffer.from(pdfBytes).toString("base64");

    res.json({
      file_base64: base64,
      mime_type: "application/pdf",
      filename: (title || "documento") + ".pdf",
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Error generando PDF" });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log("Servidor escuchando en puerto " + PORT);
});

// v1.0 deployment test