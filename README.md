# Correio do Céu

Um cartão romântico em aquarela. Ao tocar no lacre ou em **Abrir a carta**, a aba do envelope se levanta e flores e fadas acompanham a revelação da mensagem.

## Abrir o cartão

Abra `index.html` no navegador. Para servir o projeto localmente, execute `python -m http.server 8000` na raiz e abra `http://localhost:8000`. A página também funciona em hospedagem estática em um subdiretório. As ilustrações, fontes e música estão em `assets/`.

O botão no canto superior permite silenciar a música antes de abrir ou durante a leitura. **Voltar ao envelope** permite repetir a surpresa. O cartão aceita navegação por teclado e respeita a preferência de movimento reduzido. Com o JavaScript desativado, a carta já aparece aberta.

## Personalizar

O texto e a assinatura estão no artigo de `index.html`. O arquivo `styles.css` define as cores, a tipografia e o movimento da aba. A sequência de abertura e as trajetórias das flores e fadas ficam em `carta.js`.

## Créditos

A trilha é uma realização instrumental curta em timbre de caixinha de música da **Dança da Fada Açucarada**, de *O Quebra-Nozes*, de P. I. Tchaikovsky. O áudio foi sintetizado para este cartão a partir da transcrição de Nohpets publicada na coleção MuseTrainer. [Partitura usada](https://github.com/musetrainer/library/blob/master/scores/Dance_of_the_sugar_plum_fairy.mxl).

As ilustrações foram criadas para o projeto. As fontes Cormorant Garamond e Caveat são distribuídas com as licenças SIL Open Font License em `assets/fontes/`.
