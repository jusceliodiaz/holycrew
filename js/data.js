/* Doação: troque os valores abaixo pelos seus dados reais.
   - pix: sua chave PIX (e-mail, CPF/CNPJ, telefone ou chave aleatória)
   - link: opcional, link de uma página de doação (ex.: Apoia.se, PicPay, Mercado Pago). Deixe '' para esconder o botão. */
window.HC_DOACAO = {
  pix: 'SUA-CHAVE-PIX-AQUI',
  nome: 'HolyCrew',
  link: ''
};

/* Conteúdo do site: livros e posts.
   Para publicar um livro novo, troque soon:true por cover/posts no mesmo formato do livro "criacao". */
window.HC_BOOKS = [
  {
    id: 'criacao', n: 'Livro 1', title: 'Criação', sub: 'Baseado em Gênesis 1–2',
    cover: 'assets/img/criacao-capa-720.webp', coverSm: 'assets/img/criacao-capa-400.webp',
    posts: [
      {
        id: 'c1', when: 'Dia 1', ref: 'Gênesis 1:1–5', likes: 1284,
        media: [
          { v: 'media/dia1.mp4', p: 'media/dia1-poster.webp' },
          { i: 'media/dia1.webp', s: 'assets/img/dia1-640.webp', a: 'Página 17: no princípio, Deus diz Haja luz' }
        ],
        cap: 'No princípio… não havia nada. Exceto Deus.',
        full: ' O Espírito de Deus se movia pelo vazio. Então Deus disse: "Haja luz!"'
      },
      {
        id: 'c2', when: 'Dias 2 e 3', ref: 'Gênesis 1:6–13', likes: 986,
        media: [
          { v: 'media/dia2-3.mp4', p: 'media/dia2-3-poster.webp' },
          { i: 'media/dia2-3.webp', s: 'assets/img/dia2-3-640.webp', a: 'Página 18: céus, mar, terra e árvores' }
        ],
        cap: 'Deus separou as águas: nuvens no céu acima, ondas no oceano abaixo.',
        full: ' Depois reuniu o mar, fez aparecer a terra seca e encheu tudo de capim, flores e árvores com sementes. E Deus soube que era bom.'
      },
      {
        id: 'c3', when: 'Dias 4 e 5', ref: 'Gênesis 1:14–23', likes: 1517,
        media: [
          { v: 'media/dia4-5.mp4', p: 'media/dia4-5-poster.webp' },
          { v: 'media/dia4-5-b.mp4', p: 'media/dia4-5-b-poster.webp', tall: true, audio: true },
          { i: 'media/dia4-5.webp', s: 'assets/img/dia4-5-640.webp', a: 'Página 19: sol, lua, estrelas, baleias e aves' }
        ],
        cap: 'O sol, a lua e as estrelas para marcar os dias, as estações e os anos.',
        full: ' Depois os mares se encheram de baleias e peixes, e o céu de aves de todas as espécies. "Sejam fecundos e encham a terra."'
      },
      {
        id: 'c4', when: 'Dias 6 e 7', ref: 'Gênesis 1:24 – 2:17', likes: 2203,
        media: [
          { v: 'media/dia6-7.mp4', p: 'media/dia6-7-poster.webp' },
          { i: 'media/dia6-7.webp', s: 'assets/img/dia6-7-640.webp', a: 'Página 20: os animais, Adão e Eva e o jardim' }
        ],
        cap: 'Todo tipo de animal… e então Adão e Eva, feitos à imagem de Deus.',
        full: ' Deus olhou para tudo o que havia feito e era muito, muito bom. No sétimo dia, Deus descansou e mostrou a Adão e Eva a beleza do jardim.'
      }
    ]
  },
  { id: 'exodo', n: 'Livro 2', title: 'Êxodo', sub: 'Moisés e o mar aberto', soon: true, c: ['#1d3fb8', '#3fb7ff'] },
  { id: 'davi', n: 'Livro 3', title: 'Davi', sub: 'O pastor e o gigante', soon: true, c: ['#b8461d', '#ff8a1c'] },
  { id: 'ressurreicao', n: 'Livro 4', title: 'Ressurreição', sub: 'A cruz e o túmulo vazio', soon: true, c: ['#6a1db8', '#ff2d8a'] }
];
