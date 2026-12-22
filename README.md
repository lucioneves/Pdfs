# Pdfs: Unificador de PDFs

Aplicação web para selecionar, reordenar e unir dois ou mais arquivos PDF em um único documento.

## Executar localmente

1. Instale o [Node.js](https://nodejs.org/).
2. Na pasta do projeto, execute `npm install`.
3. Inicie o servidor com `npm start`.
4. No computador servidor, abra `http://localhost:4173`.

O servidor escuta na rede local. Para outras pessoas acessarem, elas devem abrir `http://IP-DO-COMPUTADOR:4173` em seus navegadores. No Windows, descubra o IP com `ipconfig` (endereço IPv4). O firewall pode precisar permitir conexões de entrada na porta `4173`.

## Privacidade e uso compartilhado

O servidor entrega apenas os arquivos da aplicação. Os PDFs são lidos e unidos no navegador de cada pessoa; o conteúdo dos documentos não é enviado nem salvo no servidor. Várias pessoas podem usar o site ao mesmo tempo, cada uma com sua própria lista e download. Não há contas nem armazenamento compartilhado.

Use em uma rede confiável. Esta versão não configura HTTPS nem autenticação e não deve ser exposta diretamente à internet.

## Publicar na Vercel

1. Envie este projeto para um repositório Git no GitHub, GitLab ou Bitbucket.
2. Na Vercel, importe esse repositório e mantenha as configurações de build do projeto:
   - Build Command: `npm run build`
   - Output Directory: `public`
3. Publique. A Vercel executará o build e disponibilizará o site por HTTPS.

O build copia a versão de navegador do `pdf-lib` para `public/vendor`; a unificação continua acontecendo no navegador de cada usuário. Os PDFs não são enviados nem armazenados pela Vercel. A publicação torna o site acessível pela URL e pelas regras de acesso que você configurar na Vercel; não há login dentro da aplicação.
