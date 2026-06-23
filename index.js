const fs = require("fs");
const path = require("path");
const { spawn } = require("child_process");
const yargs = require("yargs/yargs");
const { hideBin } = require("yargs/helpers");

const argv = yargs(hideBin(process.argv))
  .option("entrada", {
    alias: "e",
    description: "Pasta onde os PDFs estão localizados",
    type: "string",
    default: __dirname,
  })
  .option("saida", {
    alias: "s",
    description: "Pasta onde os EPUBs convertidos serão salvos",
    type: "string",
    default: "epub-output",
  })
  .option("idioma", {
    alias: "i",
    description: "Idioma dos metadados do EPUB",
    type: "string",
    default: "pt-BR",
  })
  .help()
  .alias("help", "h").argv;

const INPUT_DIR = path.resolve(argv.entrada);
const OUTPUT_DIR = path.resolve(INPUT_DIR, argv.saida);

const CALIBRE_ARGS = [
  "--enable-heuristics",
  "--unwrap-factor",
  "0.45",
  "--html-unwrap-factor",
  "0.40",
  "--chapter",
  "//*[((name()='h1' or name()='h2') and re:test(., 'capítulo|capitulo|chapter|livro|book|parte|part\\s+|prólogo|prologo|epílogo|epilogo|introdução|introducao|conclusão|conclusao', 'i')) or @class = 'chapter']",
  "--chapter-mark",
  "pagebreak",
  "--epub-version",
  "2",
  "--no-default-epub-cover",
  "--language",
  argv.idioma,
];

const ensureOutputDir = () => {
  if (!fs.existsSync(OUTPUT_DIR)) {
    console.log(`[INFO] Criando a pasta de destino: ${OUTPUT_DIR}`);
    fs.mkdirSync(OUTPUT_DIR, { recursive: true });
  }
};

const inferMetadataFromFileName = (pdfPath) => {
  const baseName = path.basename(pdfPath, ".pdf").replace(/\s+/g, " ").trim();
  const separatorIndex = baseName.lastIndexOf("-");

  if (separatorIndex === -1) {
    return { title: baseName, authors: "" };
  }

  return {
    title: baseName.slice(0, separatorIndex).trim(),
    authors: baseName.slice(separatorIndex + 1).trim(),
  };
};

const runEbookConvert = (args) =>
  new Promise((resolve, reject) => {
    const child = spawn("ebook-convert", args, {
      shell: false,
      windowsHide: true,
    });

    child.stdout.on("data", (data) => process.stdout.write(data));
    child.stderr.on("data", (data) => process.stderr.write(data));

    child.on("error", reject);
    child.on("close", (code) => {
      if (code === 0) {
        resolve();
        return;
      }

      reject(new Error(`ebook-convert finalizou com código ${code}`));
    });
  });

const convertPdfToEpub = async (pdfPath) => {
  const baseName = path.basename(pdfPath, ".pdf");
  const outputFile = path.join(OUTPUT_DIR, `${baseName}.epub`);
  const { title, authors } = inferMetadataFromFileName(pdfPath);
  const metadataArgs = ["--title", title];

  if (authors) {
    metadataArgs.push("--authors", authors);
  }

  console.log(`\n-----------------------------------------`);
  console.log(`[PROCESSANDO] Iniciando: ${baseName}.pdf`);

  try {
    await runEbookConvert([pdfPath, outputFile, ...CALIBRE_ARGS, ...metadataArgs]);
    console.log(`[SUCESSO] "${baseName}.pdf" convertido com sucesso!`);
    console.log(`==> Salvo em: ${outputFile}`);
    console.log(`-----------------------------------------`);
  } catch (error) {
    console.error(`[ERRO] Falha ao converter "${baseName}.pdf": ${error.message}`);
    throw error;
  }
};

const startBatchConversion = async () => {
  console.log("Serviço de conversão em lote iniciado.");
  console.log(`Origem: ${INPUT_DIR}`);
  console.log(`Destino: ${OUTPUT_DIR}\n`);

  ensureOutputDir();

  try {
    const allFiles = fs.readdirSync(INPUT_DIR);
    const pdfFiles = allFiles.filter((file) =>
      file.toLowerCase().endsWith(".pdf")
    );

    if (pdfFiles.length === 0) {
      console.log("[INFO] Nenhum arquivo .pdf encontrado na pasta de entrada.");
      return;
    }

    console.log(`Encontrados ${pdfFiles.length} arquivos. Iniciando conversões sequenciais...`);

    for (const pdfFileName of pdfFiles) {
      const fullPath = path.join(INPUT_DIR, pdfFileName);
      await convertPdfToEpub(fullPath);
    }

    console.log(`\n[FINALIZADO] Todas as conversões foram concluídas.`);
  } catch (error) {
    console.error(`[ERRO-SISTEMA] Ocorreu um erro ao ler a pasta: ${error.message}`);
    process.exitCode = 1;
  }
};

startBatchConversion().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
