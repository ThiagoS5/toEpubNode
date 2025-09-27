# Conversor de PDF para ePub em Lote

Um script de linha de comando feito em Node.js para converter múltiplos arquivos PDF para o formato ePub de forma automatizada. Ele utiliza a poderosa ferramenta `ebook-convert` do Calibre.

## Funcionalidades

- Converte todos os arquivos `.pdf` de um diretório de entrada.
- Salva os arquivos `.epub` resultantes em um diretório de saída especificado.
- Permite customizar as pastas de entrada e saída via argumentos de linha de comando.

## Pré-requisitos

**Atenção:** Este script é uma interface para a ferramenta de linha de comando do Calibre. Portanto, é **essencial** que você tenha o [Calibre](https://calibre-ebook.com/download) instalado em seu sistema.

Após a instalação, certifique-se de que o executável `ebook-convert` esteja acessível pelo terminal (geralmente, o Calibre o adiciona ao PATH do sistema automaticamente).

## Instalação

1. Clone este repositório:
   ```bash
   git clone <URL_DO_SEU_REPOSITORIO>
   ```
2. Navegue até a pasta do projeto:
   ```bash
   cd toEpubNode
   ```
3. Instale as dependências do Node.js:
   ```bash
   npm install
   ```

## Como Usar

Você pode executar o script usando `npm start`, passando os argumentos necessários.

- **Conversão Padrão**: Coloque seus arquivos `.pdf` na mesma pasta do projeto e execute:
  ```bash
  npm start
  ```
  Os ePubs serão salvos em uma pasta chamada `epub-output`.

- **Especificando Pastas**: Use as flags `-e` (entrada) and `-s` (saída) para customizar o processo.
  ```bash
  # Exemplo: Lendo PDFs da pasta 'meus-livros' e salvando em 'epubs-prontos'
  npm start -- -e ./meus-livros -s ./epubs-prontos
  ```

### Argumentos

- `--entrada`, `-e`: A pasta onde os arquivos PDF de entrada estão localizados. (Padrão: diretório atual).
- `--saida`, `-s`: A pasta onde os arquivos ePub convertidos serão salvos. (Padrão: `epub-output`).

## Licença

Este projeto está sob a licença ISC.

---

*Desenvolvido por Thiago Soares.*
