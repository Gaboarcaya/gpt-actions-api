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

    const pdfDoc = await PDFDocument.create();
    const page = pdfDoc.addPage([595, 842]); // Tamaño A4 aproximado
    const font = await pdfDoc.embedFont(StandardFonts.Helvetica);

    const margin = 50;
    let y = 800;

    // --- Título ---
    if (title) {
      page.drawText(title, {
        x: margin,
        y,
        size: 18,
        font,
      });
      y -= 40;
    }

    // --- Cuerpo del texto ---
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
      if (y < margin) break;
    }

    // Guardar en binario
    const pdfBytes = await pdfDoc.save();

    // 🔥 Enviar PDF real (NO base64 ❌)
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", `attachment; filename="${(title || "documento")}.pdf"`);

    return res.send(Buffer.from(pdfBytes));
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Error generando PDF" });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log("Servidor escuchando en puerto " + PORT);
});

