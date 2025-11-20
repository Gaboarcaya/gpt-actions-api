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

// Endpoint para generar PDF
app.post("/generate-pdf", async (req, res) => {
  try {
    const { title, text } = req.body;

    // Crear documento PDF
    const pdfDoc = await PDFDocument.create();
    const page = pdfDoc.addPage([595, 842]); // A4 aproximado
    const font = await pdfDoc.embedFont(StandardFonts.Helvetica);

    const margin = 50;
    let y = 800;

    // Título opcional
    if (title) {
      page.drawText(title, {
        x: margin,
        y,
        size: 18,
        font,
      });
      y -= 40;
    }

    const bodyText = text || "";
    const lines = bodyText.split("\n");
    const fontSize = 12;

    for (const line of lines) {
      page.drawText(line, {
        x: margin,
        y,
        size: fontSize,
        font,
      });
      y -= fontSize + 4;
      if (y < margin) break; // corte simple al final de página
    }

    // Generar PDF como bytes
    const pdfBytes = await pdfDoc.save();

    // Convertir a base64 para que el GPT pueda manejarlo como archivo
    const base64 = Buffer.from(pdfBytes).toString("base64");

    res.json({
      file_base64: base64,
      mime_type: "application/pdf",
      filename: (title || "documento") + ".pdf",
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Error generando PDF" });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log("Servidor escuchando en puerto " + PORT);
});
