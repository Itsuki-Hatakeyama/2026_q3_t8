
export type Rarity = "G" | "S" | "A" | "B" | "C";

export type MonsterCard = {
  name: string;
  effect: string;
};

export type Monster = {
  id: number;
  name: string;
  zodiac: string;
  rarity: Rarity;
  image: string;
  hp: number;
  speed: number;
  winRate: number;
  description: string;
  cards: MonsterCard[];
  affinity?: string[];
};

export const RARITY_COLORS: Record<Rarity, string> = {
  G: "#ffd447",
  S: "#d8b4fe",
  A: "#f5b2b2",
  B: "#a8d7fa",
  C: "#c8edda",
};

export const MONSTERS: Monster[] = [
  {
    id: 1,
    name: "ジュウニャン",
    zodiac: "猫",
    rarity: "G",
    image: "/characters/猫_ジュウニャン.png",
    hp: 260,
    speed: 75,
    winRate: 78,
    description:
      "十二支全員の技を1枚ずつ借りる。12枚のカードからランダムに技を使う。7日達成ガチャ限定。",
    affinity: [
      "チュバヤへの攻撃：1.5倍",
      "チュバヤから受ける攻撃：3.0倍",
    ],
    cards: [
      { name: "子 まえばクラッシュ", effect: "攻撃55" },
      { name: "丑 じひびき", effect: "攻撃60" },
      { name: "寅 とらのだいほうこう", effect: "攻撃85" },
      { name: "卯 月見ジャンプ", effect: "攻撃65" },
      { name: "辰 りゅうせいブレス", effect: "攻撃100・反動25" },
      { name: "巳 ひっさつ丸のみ", effect: "攻撃145" },
      { name: "午 うしろげり", effect: "攻撃65" },
      { name: "未 つのこつん", effect: "攻撃50" },
      { name: "申 まねっこパンチ", effect: "攻撃55" },
      { name: "酉 とさかスラッシュ", effect: "攻撃60" },
      { name: "戌 ここほれワンワン", effect: "攻撃70" },
      { name: "亥 ちょとつもうしん", effect: "攻撃90・反動20" },
    ],
  },

  {
    id: 2,
    name: "ドラゴーン",
    zodiac: "辰",
    rarity: "S",
    image: "/characters/辰_ドラゴーン.png",
    hp: 280,
    speed: 60,
    winRate: 68,
    description:
      "派手な大技で相手を圧倒する。高火力の代わりに自分もダメージを受ける。",
    affinity: ["ドッシトラとはお互いに1.3倍"],
    cards: [
      { name: "りゅうせいブレス", effect: "攻撃115・反動25" },
      { name: "てんくうクラッシュ", effect: "攻撃95・反動15" },
      { name: "ドラゴンクロー", effect: "攻撃60" },
      { name: "しっぽなぎ", effect: "攻撃50" },
      { name: "いかずちのおたけび", effect: "攻撃25・相手の速-15" },
      { name: "りゅうのねむり", effect: "回復50" },
    ],
  },

  {
    id: 3,
    name: "ドッシトラ",
    zodiac: "寅",
    rarity: "S",
    image: "/characters/寅_ドッシトラ.png",
    hp: 290,
    speed: 30,
    winRate: 70,
    description:
      "高火力で打たれ強いが、動きは遅い。HPと回復を活かして戦う。",
    affinity: ["ドラゴーンとはお互いに1.3倍"],
    cards: [
      { name: "とらのだいほうこう", effect: "攻撃90" },
      { name: "もうこのキバ", effect: "攻撃75" },
      { name: "しましまパンチ", effect: "攻撃55" },
      { name: "しましまパンチ", effect: "攻撃55" },
      { name: "どっしりタックル", effect: "攻撃45" },
      { name: "こうたくの毛づくろい", effect: "回復55" },
    ],
  },

  {
    id: 4,
    name: "モーダイン",
    zodiac: "丑",
    rarity: "A",
    image: "/characters/丑_モーダイン.png",
    hp: 360,
    speed: 25,
    winRate: 62,
    description:
      "全モンスターの中で最もHPが高い。回復カードを2枚持つ持久型。",
    cards: [
      { name: "モーモータックル", effect: "攻撃55" },
      { name: "ずつき", effect: "攻撃45" },
      { name: "ずつき", effect: "攻撃45" },
      { name: "じひびき", effect: "攻撃65" },
      { name: "はんすう", effect: "回復55" },
      { name: "ミルクタイム", effect: "回復45" },
    ],
  },

  {
    id: 5,
    name: "ヒヒンダッシュ",
    zodiac: "午",
    rarity: "A",
    image: "/characters/午_ヒヒンダッシュ.png",
    hp: 220,
    speed: 90,
    winRate: 58,
    description:
      "打たれ弱いが素早く、高火力。さらに加速して相手を圧倒する。",
    cards: [
      { name: "うしろげり", effect: "攻撃80" },
      { name: "ギャロップ", effect: "攻撃60" },
      { name: "ギャロップ", effect: "攻撃60" },
      { name: "たてがみラッシュ", effect: "攻撃70" },
      { name: "にんじんダッシュ", effect: "攻撃35・速+20" },
      { name: "ばくそう", effect: "攻撃100・反動20" },
    ],
  },

  {
    id: 6,
    name: "モウシンボア",
    zodiac: "亥",
    rarity: "A",
    image: "/characters/亥_モウシンボア.png",
    hp: 280,
    speed: 55,
    winRate: 61,
    description:
      "止まれない突進型。反動覚悟の大技を2枚持つ。",
    cards: [
      { name: "ちょとつもうしん", effect: "攻撃100・反動20" },
      { name: "ちょとつもうしん", effect: "攻撃100・反動20" },
      { name: "キバアッパー", effect: "攻撃60" },
      { name: "どろはね", effect: "攻撃45" },
      { name: "じならし", effect: "攻撃35・相手の速-10" },
      { name: "どろあび", effect: "回復50" },
    ],
  },

  {
    id: 7,
    name: "コケコール",
    zodiac: "酉",
    rarity: "B",
    image: "/characters/酉_コケコール.png",
    hp: 240,
    speed: 70,
    winRate: 42,
    description: "朝一番の鳴き声で先手を取る。",
    cards: [
      { name: "くちばしつつき", effect: "攻撃55" },
      { name: "くちばしつつき", effect: "攻撃55" },
      { name: "はばたきキック", effect: "攻撃70" },
      { name: "とさかスラッシュ", effect: "攻撃85" },
      { name: "あさイチコール", effect: "攻撃30・速+20" },
      { name: "たまごパワー", effect: "回復60" },
    ],
  },

  {
    id: 8,
    name: "ホリワン",
    zodiac: "戌",
    rarity: "B",
    image: "/characters/戌_ホリワン.png",
    hp: 260,
    speed: 60,
    winRate: 45,
    description:
      "攻守のバランス型。ときどき大当たりを掘り出す。",
    affinity: ["イタズラッキーとはお互いに1.5倍"],
    cards: [
      { name: "かみつき", effect: "攻撃60" },
      { name: "かみつき", effect: "攻撃60" },
      { name: "ここほれワンワン", effect: "攻撃90" },
      { name: "たいあたり", effect: "攻撃50" },
      { name: "とおぼえ", effect: "攻撃30・速+15" },
      { name: "ぺろぺろ", effect: "回復50" },
    ],
  },

  {
    id: 9,
    name: "イタズラッキー",
    zodiac: "申",
    rarity: "B",
    image: "/characters/申_イタズラッキー.png",
    hp: 230,
    speed: 75,
    winRate: 43,
    description:
      "いたずら型。バナナの皮で相手を大きく減速させる。",
    affinity: ["ホリワンとはお互いに1.5倍"],
    cards: [
      { name: "ひっかき", effect: "攻撃50" },
      { name: "ひっかき", effect: "攻撃50" },
      { name: "まねっこパンチ", effect: "攻撃75" },
      { name: "きのぼりダイブ", effect: "攻撃105・反動15" },
      { name: "バナナのかわ", effect: "攻撃30・相手の速-20" },
      { name: "バナナおやつ", effect: "回復60" },
    ],
  },

  {
    id: 10,
    name: "ドクニョロ",
    zodiac: "巳",
    rarity: "B",
    image: "/characters/巳_ドクニョロ.png",
    hp: 230,
    speed: 55,
    winRate: 43,
    description:
      "弱い技が多いが、毒カード2枚と一撃最強のカードを持つ。",
    affinity: ["ピョンパンチへの攻撃：1.3倍"],
    cards: [
      { name: "ちろちろ", effect: "攻撃20" },
      { name: "ちろちろ", effect: "攻撃20" },
      { name: "まきつき", effect: "攻撃45" },
      { name: "どくどくキバ", effect: "攻撃20・毒15×3" },
      { name: "どくどくキバ", effect: "攻撃20・毒15×3" },
      { name: "ひっさつ丸のみ", effect: "攻撃195" },
    ],
  },

  {
    id: 11,
    name: "チュバヤ",
    zodiac: "子",
    rarity: "C",
    image: "/characters/子_チュバヤ.png",
    hp: 200,
    speed: 95,
    winRate: 27,
    description:
      "全モンスターの中で最も素早い。総合的には弱いが、猫に対して強い。",
    affinity: [
      "ジュウニャンへの攻撃：3.0倍",
      "ジュウニャンから受ける攻撃：1.5倍",
    ],
    cards: [
      { name: "かじる", effect: "攻撃50" },
      { name: "かじる", effect: "攻撃50" },
      { name: "ちょこまかアタック", effect: "攻撃70" },
      { name: "まえばクラッシュ", effect: "攻撃85" },
      { name: "すばしっこダッシュ", effect: "攻撃35・速+15" },
      { name: "チーズ休けい", effect: "回復50" },
    ],
  },

  {
    id: 12,
    name: "ピョンパンチ",
    zodiac: "卯",
    rarity: "C",
    image: "/characters/卯_ピョンパンチ.png",
    hp: 200,
    speed: 70,
    winRate: 27,
    description:
      "Cランクの中の攻撃役。回復カードは持たない。",
    affinity: ["ドクニョロから受ける攻撃：1.3倍"],
    cards: [
      { name: "にんじんソード", effect: "攻撃80" },
      { name: "うさキック", effect: "攻撃65" },
      { name: "うさキック", effect: "攻撃65" },
      { name: "みみビンタ", effect: "攻撃45" },
      { name: "月見ジャンプ", effect: "攻撃85" },
      { name: "ぴょんぴょん", effect: "攻撃30・速+10" },
    ],
  },

  {
    id: 13,
    name: "モコネム",
    zodiac: "未",
    rarity: "C",
    image: "/characters/未_モコネム.png",
    hp: 290,
    speed: 35,
    winRate: 25,
    description:
      "HPが高く、回復カードを2枚持つ。攻撃は控えめ。",
    cards: [
      { name: "もこもこアタック", effect: "攻撃50" },
      { name: "もこもこアタック", effect: "攻撃50" },
      { name: "つのこつん", effect: "攻撃75" },
      { name: "ふわふわ昼寝", effect: "回復60" },
      { name: "ウールガード回復", effect: "回復40" },
      { name: "ひつじ数え", effect: "攻撃25・相手の速-15" },
    ],
  },
];
