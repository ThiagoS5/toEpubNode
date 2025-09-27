const fs = require("fs");
const path = require("path");
const { exec } = require("child_process");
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
  .help()
  .alias("help", "h").argv;

const PASTA_ENTRADA = path.resolve(argv.entrada);
const PASTA_SAIDA = path.resolve(PASTA_ENTRADA, argv.saida);
const garantirPastaDeSaida = () => {
  if (!fs.existsSync(PASTA_SAIDA)) {
    console.log(`Criando a pasta de destino: ${PASTA_SAIDA}`);
    fs.mkdirSync(PASTA_SAIDA);
  }
};

const converterPdfParaEpub = (caminhoDoPdf) => {
  const nomeBase = path.basename(caminhoDoPdf, ".pdf");
  const arquivoEntrada = `"${caminhoDoPdf}"`;
  const arquivoSaida = `"${path.join(PASTA_SAIDA, `${nomeBase}.epub`)}"`;
  const comando = `ebook-convert ${arquivoEntrada} ${arquivoSaida}`;

  console.log(`\n-----------------------------------------`);
  console.log(
    `[PROCESSANDO] Iniciando conversão para: ${path.basename(caminhoDoPdf)}`
  );

  exec(comando, (error, stdout, stderr) => {
    if (error) {
      console.error(
        `[ERRO] Falha ao converter "${nomeBase}.pdf": ${error.message}`
      );
      return;
    }
    if (stderr && !stderr.includes("InputFormatPlugin")) {
      console.error(`[ERRO-CALIBRE] Log de erro: ${stderr}`);
      return;
    }
    console.log(`[SUCESSO] Conversão de "${nomeBase}.pdf" concluída!`);
    console.log(`==> Salvo em: ${arquivoSaida.replace(/"/g, "")}`);
    console.log(`-----------------------------------------`);
  });
};

const iniciarConversaoEmLote = () => {
  console.log("Serviço de conversão em lote iniciado.");
  console.log(`Lendo PDFs da pasta: ${PASTA_ENTRADA}`);
  console.log(`Salvando EPUBs em: ${PASTA_SAIDA}`);

  garantirPastaDeSaida();

  try {
    const todosOsArquivos = fs.readdirSync(PASTA_ENTRADA);
    const arquivosPdf = todosOsArquivos.filter((arquivo) =>
      path.join(PASTA_ENTRADA, arquivo).toLowerCase().endsWith(".pdf")
    );

    if (arquivosPdf.length === 0) {
      console.log(
        "Nenhum arquivo .pdf encontrado na pasta de entrada para converter."
      );
      return;
    }

    console.log(
      `Foram encontrados ${arquivosPdf.length} arquivos PDF. Iniciando conversões...`
    );

    for (const nomeArquivoPdf of arquivosPdf) {
      const caminhoCompleto = path.join(PASTA_ENTRADA, nomeArquivoPdf);
      converterPdfParaEpub(caminhoCompleto);
    }
  } catch (error) {
    console.error(
      `Ocorreu um erro ao ler a pasta de entrada: ${error.message}`
    );
  }
};

iniciarConversaoEmLote();
