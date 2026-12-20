/* =========================================================
   Винный вечер во Второве — данные
   ДЕМО: вина, производители и цены — образцы для презентации.
   Замените на реальную винную карту бара.
   ========================================================= */
window.WINE = {

  /* Ароматы, из которых гость выбирает до трёх */
  aromas: {
    citrus:  { name: 'Цитрус',          color: '#F2D14B' },
    apple:   { name: 'Яблоко и груша',  color: '#B9D46A' },
    stone:   { name: 'Персик',          color: '#F4A66A' },
    redb:    { name: 'Вишня, клубника', color: '#D8243A' },
    darkb:   { name: 'Ежевика, слива',  color: '#5B1E4A' },
    flower:  { name: 'Цветы',           color: '#E8A0C8' },
    herb:    { name: 'Травы',           color: '#6FA36B' },
    spice:   { name: 'Специи',          color: '#A0522D' },
    oak:     { name: 'Дуб и ваниль',    color: '#C89B6A' },
    brioche: { name: 'Выпечка',         color: '#E2BE7E' },
    honey:   { name: 'Мёд',             color: '#E8A817' },
    mineral: { name: 'Минералы',        color: '#9AA3A8' }
  },

  /* Сеты: названия — из истории Пассажа Второва и «Иллюзиона» */
  sets: [
    {
      id: 'garden', name: 'Зимний сад', kind: 'Белые вина', texture: 'lines',
      story: 'На верхних этажах пассажа когда-то цвёл зимний сад гостиницы «Европа». Четыре белых вина — свежих, цветочных, медовых.',
      wines: [
        { id: 'g1', name: 'Steinbach Riesling', short: 'Рислинг', producer: 'Weingut Steinbach', region: 'Мозель, Германия', year: 2022, grape: 'Рислинг',
          style: 'white', shape: 'flute', capsule: '#E9E4D4', body: 2, sweet: 2, aromas: ['citrus', 'apple', 'mineral'], price: 650,
          story: 'Сланцевые склоны Мозеля такие крутые, что техника туда не заезжает — виноград собирают только вручную. Отсюда — звенящая кислотность и вкус мокрого камня.',
          pairing: 'Азиатская кухня, рыба, острые закуски' },
        { id: 'g2', name: 'Kōwhai Bay Sauvignon Blanc', short: 'Совиньон', producer: 'Kōwhai Bay', region: 'Мальборо, Новая Зеландия', year: 2023, grape: 'Совиньон блан',
          style: 'white', shape: 'burgundy', capsule: '#2F6B4F', body: 2, sweet: 1, aromas: ['citrus', 'herb', 'stone'], price: 690,
          story: 'Самое солнечное место Новой Зеландии и холодные ночи: вино пахнет крыжовником, лаймом и свежескошенной травой.',
          pairing: 'Козий сыр, салаты, морепродукты' },
        { id: 'g3', name: 'Domaine Lemaire Chardonnay', short: 'Шардоне', producer: 'Domaine Lemaire', region: 'Бургундия, Франция', year: 2021, grape: 'Шардоне',
          style: 'white', shape: 'burgundy', capsule: '#C9A24B', body: 4, sweet: 2, aromas: ['oak', 'apple', 'brioche'], price: 890,
          story: 'Вызревало в дубовых бочках: отсюда сливочная текстура, ваниль и тёплая выпечка поверх груши.',
          pairing: 'Курица в сливочном соусе, грибы, твёрдые сыры' },
        { id: 'g4', name: 'Maison Albert Gewürztraminer', short: 'Гевюрц', producer: 'Maison Albert', region: 'Эльзас, Франция', year: 2022, grape: 'Гевюрцтраминер',
          style: 'white', shape: 'flute', capsule: '#B0476A', body: 3, sweet: 3, aromas: ['flower', 'stone', 'spice'], price: 790,
          story: '«Гевюрц» по-немецки — «пряный». Аромат розы и личи узнают с закрытыми глазами даже новички.',
          pairing: 'Мюнстер, фуа-гра, пряные блюда' }
      ]
    },
    {
      id: 'europe', name: 'Гостиница «Европа»', kind: 'Красные вина', texture: 'map',
      story: 'В «Европе» останавливались звёзды сцены начала XX века. Четыре красных вина — от лёгкого пино до мощного донского красностопа.',
      wines: [
        { id: 'e1', name: 'Clos des Arches Pinot Noir', short: 'Пино нуар', producer: 'Clos des Arches', region: 'Бургундия, Франция', year: 2021, grape: 'Пино нуар',
          style: 'red', shape: 'burgundy', capsule: '#7B1E2B', body: 2, sweet: 1, aromas: ['redb', 'mineral', 'herb'], price: 950,
          story: 'Самый капризный сорт в мире: тонкая кожица, вечные болезни — и самые изящные вина, пахнущие вишней и лесной землёй.',
          pairing: 'Утка, грибы, лосось' },
        { id: 'e2', name: 'Podere Velluto Chianti Classico', short: 'Кьянти', producer: 'Podere Velluto', region: 'Тоскана, Италия', year: 2020, grape: 'Санджовезе',
          style: 'red', shape: 'bordeaux', capsule: '#1F1A17', body: 3, sweet: 1, aromas: ['redb', 'herb', 'spice'], price: 790,
          story: 'Чёрный петух на горлышке — знак классической зоны Кьянти. Вишня, сушёные травы и бодрая кислотность, созданная для пасты.',
          pairing: 'Паста с томатами, пицца, выдержанные сыры' },
        { id: 'e3', name: 'Altura Malbec', short: 'Мальбек', producer: 'Bodega Altura', region: 'Мендоса, Аргентина', year: 2021, grape: 'Мальбек',
          style: 'red', shape: 'bordeaux', capsule: '#4A2A5C', body: 4, sweet: 2, aromas: ['darkb', 'flower', 'oak'], price: 750,
          story: 'Виноградники у подножия Анд на высоте больше километра: солнце жёсткое, ночи холодные, вино — бархатное, со сливой и фиалкой.',
          pairing: 'Стейк, бургер, мясо на углях' },
        { id: 'e4', name: 'Станица Красностоп', short: 'Красностоп', producer: 'Усадьба Станица', region: 'Дон, Россия', year: 2020, grape: 'Красностоп золотовский',
          style: 'red', shape: 'bordeaux', capsule: '#D2192B', body: 5, sweet: 1, aromas: ['darkb', 'spice', 'oak'], price: 820,
          story: 'Автохтонный донской сорт, который чуть не исчез. Плотный, тёмный, с ежевикой и чёрным перцем — гордость русского виноделия.',
          pairing: 'Баранина, дичь, копчёности' }
      ]
    },
    {
      id: 'illusion', name: 'Иллюзион', kind: 'Игристые и розовые', texture: 'hatch',
      story: 'В 1908 году здесь открылся синематограф «Иллюзион». Четыре вина с пузырьками и характером — как вечерний сеанс.',
      wines: [
        { id: 'i1', name: 'Ponte Rosa Prosecco', short: 'Просекко', producer: 'Ponte Rosa', region: 'Венето, Италия', year: 2023, grape: 'Глера',
          style: 'sparkling', shape: 'champagne', capsule: '#2E7D6B', body: 1, sweet: 2, aromas: ['apple', 'flower', 'citrus'], price: 590,
          story: 'Пузырьки рождаются в огромных стальных чанах — поэтому просекко такое лёгкое, свежее и пахнет грушей и белыми цветами.',
          pairing: 'Аперитив, брускетты, фрукты' },
        { id: 'i2', name: 'Côte Lumière Rosé', short: 'Розе', producer: 'Côte Lumière', region: 'Прованс, Франция', year: 2023, grape: 'Гренаш, Сенсо',
          style: 'rose', shape: 'flute', capsule: '#F2B8B5', body: 2, sweet: 1, aromas: ['redb', 'citrus', 'herb'], price: 690,
          story: 'Цвет лепестка лука — фирменный знак Прованса. Кожица контактирует с соком всего пару часов, отсюда нежность и клубника.',
          pairing: 'Салат нисуаз, креветки, лёгкие закуски' },
        { id: 'i3', name: 'Crémant Maison Albert Brut', short: 'Креман', producer: 'Maison Albert', region: 'Эльзас, Франция', year: 2020, grape: 'Пино блан, Шардоне',
          style: 'sparkling', shape: 'champagne', capsule: '#C9A24B', body: 3, sweet: 1, aromas: ['brioche', 'apple', 'citrus'], price: 790,
          story: 'Сделано тем же способом, что шампанское: вторая ферментация в бутылке и годы на осадке дают аромат тёплой бриоши.',
          pairing: 'Устрицы, жареная картошка, сыры' },
        { id: 'i4', name: 'Dolce Vela Moscato d’Asti', short: 'Москато', producer: 'Dolce Vela', region: 'Пьемонт, Италия', year: 2023, grape: 'Мускат белый',
          style: 'sparkling', shape: 'flute', capsule: '#E8A817', body: 1, sweet: 4, aromas: ['stone', 'honey', 'flower'], price: 620,
          story: 'Всего 5% алкоголя и лёгкая пена: вино пахнет как спелый персик в саду, где цветёт жасмин.',
          pairing: 'Десерты, фруктовые тарты' }
      ]
    }
  ],

  /* Звания. Выбирается первое подходящее по правилам в app.js */
  titles: {
    sommelier: { name: 'Сомелье с Почтамтской', line: 'Нюх — как у профессионала',
      text: 'Вы услышали в бокалах почти всё, что слышит сомелье. Почтамтская улица видала многих гурманов, но вы — среди лучших.' },
    merchant: { name: 'Купец первой гильдии', line: 'Щедрый ценитель',
      text: 'Как Второв, вы не мелочитесь: каждое вино получило от вас тёплое слово. С таким вкусом впору открывать собственный винный дом.' },
    europe: { name: 'Постоялец «Европы»', line: 'Любитель насыщенных вин',
      text: 'Вам по душе плотные, бархатные вина — как ковры и люстры лучшей гостиницы Томска начала века.' },
    garden: { name: 'Хранитель зимнего сада', line: 'Ценитель свежести и цветов',
      text: 'Цветы, цитрус и мёд — ваш язык. В зимнем саду «Европы» вы были бы почётным гостем.' },
    cinephile: { name: 'Синефил «Иллюзиона»', line: 'Пузырьки и драма',
      text: 'Вам нравится, когда вино играет. Сеанс в 17:00, бокал игристого — и никакой скуки.' },
    critic: { name: 'Строгий ревизор', line: 'Высокая планка',
      text: 'В 1920-м здесь давали «Ревизора», и вы — достойный наследник. Угодить вам непросто, зато ваша похвала дорогого стоит.' },
    engineer: { name: 'Инженер первого лифта', line: 'Идеальный баланс',
      text: 'В пассаже работал один из первых лифтов Сибири. Вы, как его инженер, цените точность и баланс во всём.' }
  }
};
