# Casa Nova Reformas

Site independente, sem serviços do Readdy, bibliotecas remotas ou instalação de pacotes. A página, estilos, fontes, ícones, fotos e vídeo são servidos a partir desta pasta.

## Abrir

Abra `index.html` no navegador. Para executar em um servidor local no Windows:

```powershell
python -m http.server 8001
```

Acesse <http://localhost:8001>.

## Publicar na Vercel

Este é um site estático; não precisa instalar dependências nem executar um build.

1. Conecte à Vercel um repositório Git que contenha a pasta completa `casa-nova-reformas`, ou use a CLI da Vercel a partir desta pasta:

   ```powershell
   npm install --global vercel
   vercel login
   vercel
   vercel --prod
   ```

2. Se o repositório também contiver outras pastas, defina `casa-nova-reformas` como **Root Directory**. A configuração [vercel.json](./vercel.json) força framework **Other**, sem build ou instalação, e publica a raiz (`.`).
3. Envie a pasta inteira: `index.html`, `script.js`, `vercel.json` e a pasta `assets` devem estar juntos na raiz publicada. Não escolha `public`, `dist` ou outra pasta como **Output Directory**.
4. Não configure um rewrite de SPA: as seções usam âncoras e os arquivos estáticos devem continuar retornando 404 quando ausentes. O `vercel.json` também aplica cabeçalhos básicos de segurança.

## Vídeo

O vídeo da abertura tenta iniciar automaticamente, sem áudio. Se o navegador bloquear a reprodução automática, use o botão **Reproduzir vídeo** que aparece sobre a abertura.

## Arquivos

- `index.html`: entrada do site e metadados.
- `assets/site.css` e `assets/site.js`: layout e aplicação do site.
- `assets/fonts.css`, arquivos WOFF2 e `assets/remixicon.min.css`: tipografia e ícones locais.
- `assets/`: imagens e o vídeo da abertura/galeria.
- `script.js`: envio do formulário pelo aplicativo de e-mail padrão.

## Formulário

O formulário abre uma mensagem preenchida para `contato@casanovareformas.com.br` no aplicativo de e-mail da pessoa. Para receber os pedidos sem abrir esse aplicativo, é necessário conectar um backend próprio. Antes de publicar, confira telefone, e-mail, depoimentos e informações demonstrativas.
