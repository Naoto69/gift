import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";

const seriesVariants = [
  { key: "select", label: "セレクト", priceOffset: 0, addTags: ["無難", "実用的"] },
  { key: "premium", label: "プレミアム", priceOffset: 700, addTags: ["特別感"] },
  { key: "seasonal", label: "シーズナル", priceOffset: 400, addTags: ["季節感"] },
  { key: "daily", label: "デイリー", priceOffset: -300, addTags: ["使いやすい"] }
];

const baseProducts = [
  {
    category: "sweets",
    names: ["焼き菓子アソート", "クッキー缶", "ショコラギフト"],
    priceMin: 1800,
    priceMax: 3200,
    recipientTypes: ["friend", "coworker", "parent", "other"],
    genders: ["any"],
    ages: ["20s", "30s", "40s", "50plus"],
    occasions: ["birthday", "thanks", "souvenir", "farewell", "christmas"],
    interests: ["food"],
    tags: ["無難", "手土産向け", "消耗品"],
    riskTags: ["food_ng", "sweets_ng"],
    seasonality: ["all"],
    trendKeywords: ["local_sweets", "gourmet_share", "seasonal_sakura"],
    description: "配りやすく見栄えもよい定番のお菓子ギフトです。",
    reasonTemplate: "予算に収まりやすく、渡したその場で楽しんでもらいやすいお菓子ギフトです。",
    cautionTemplate: "甘いものを控えている相手には別カテゴリを選ぶと安心です。"
  },
  {
    category: "drink",
    names: ["ドリップコーヒーセット", "クラフトティーセット", "スープギフト"],
    priceMin: 2200,
    priceMax: 3600,
    recipientTypes: ["friend", "coworker", "parent", "other"],
    genders: ["any"],
    ages: ["20s", "30s", "40s", "50plus"],
    occasions: ["birthday", "thanks", "souvenir", "farewell", "fathers_day", "mothers_day"],
    interests: ["coffee", "food", "home"],
    tags: ["無難", "実用的", "消耗品", "自宅時間"],
    riskTags: ["food_ng"],
    seasonality: ["all"],
    trendKeywords: ["coffee_time", "gourmet_share"],
    description: "家でも職場でも楽しみやすい飲み物系ギフトです。",
    reasonTemplate: "好みが大きく割れにくく、日常に取り入れやすい飲み物ギフトです。",
    cautionTemplate: "カフェインや塩分の好みに配慮するとさらに安心です。"
  },
  {
    category: "cosmetics",
    names: ["ハンドクリームセット", "リップケアセット", "入浴剤アソート"],
    priceMin: 2500,
    priceMax: 4300,
    recipientTypes: ["partner", "friend", "coworker", "parent"],
    genders: ["female", "any"],
    ages: ["20s", "30s", "40s", "50plus"],
    occasions: ["birthday", "thanks", "anniversary", "christmas", "mothers_day"],
    interests: ["beauty", "home"],
    tags: ["実用的", "華やか", "消耗品"],
    riskTags: ["fragrance_ng", "divisive", "divisive_ng"],
    seasonality: ["all", "winter"],
    trendKeywords: ["selfcare", "beauty_trend"],
    description: "美容意識の高い相手に贈りやすいセルフケアギフトです。",
    reasonTemplate: "美容好きの相手に選びやすく、使うたびに気分が上がりやすいギフトです。",
    cautionTemplate: "香りや使用感の好みが分かれる場合があります。"
  },
  {
    category: "daily",
    names: ["今治タオルセット", "エコ洗剤セット", "キッチンクロスセット"],
    priceMin: 2000,
    priceMax: 3800,
    recipientTypes: ["friend", "coworker", "parent", "other"],
    genders: ["any"],
    ages: ["20s", "30s", "40s", "50plus"],
    occasions: ["thanks", "souvenir", "farewell", "mothers_day", "fathers_day"],
    interests: ["home", "misc"],
    tags: ["無難", "実用的", "消耗品"],
    riskTags: [],
    seasonality: ["all"],
    trendKeywords: ["smart_living", "selfcare"],
    description: "暮らしの中で自然に使ってもらえる日用品ギフトです。",
    reasonTemplate: "失敗しにくく実生活で使いやすいので、お礼や手土産にも向いています。",
    cautionTemplate: "すでに似たものを持っていそうな相手には色味や素材で差をつけると安心です。"
  },
  {
    category: "misc",
    names: ["保温マグ", "アロマストーン", "ブランケット"],
    priceMin: 2400,
    priceMax: 4200,
    recipientTypes: ["partner", "friend", "coworker", "parent"],
    genders: ["any"],
    ages: ["20s", "30s", "40s", "50plus"],
    occasions: ["birthday", "thanks", "anniversary", "christmas", "farewell"],
    interests: ["misc", "home"],
    tags: ["実用的", "自宅時間", "やさしい"],
    riskTags: ["fragrance_ng", "divisive"],
    seasonality: ["all", "winter"],
    trendKeywords: ["smart_living", "seasonal_sakura"],
    description: "部屋で過ごす時間を心地よくする雑貨ギフトです。",
    reasonTemplate: "自宅で使いやすく、生活にそっとなじむ雑貨ギフトです。",
    cautionTemplate: "インテリアの好みが強い相手には色や香りに注意が必要です。"
  },
  {
    category: "stationery",
    names: ["上質ノートセット", "ボールペンセット", "デスクオーガナイザー"],
    priceMin: 2100,
    priceMax: 4100,
    recipientTypes: ["friend", "coworker", "parent", "other"],
    genders: ["any"],
    ages: ["teens", "20s", "30s", "40s", "50plus"],
    occasions: ["birthday", "thanks", "farewell", "christmas"],
    interests: ["stationery", "work"],
    tags: ["実用的", "仕事向け", "無難"],
    riskTags: [],
    seasonality: ["all"],
    trendKeywords: ["desk_setup", "work_style"],
    description: "仕事や勉強で役立つ文房具ギフトです。",
    reasonTemplate: "使用シーンが分かりやすく、実用性を重視したいときに選びやすいギフトです。",
    cautionTemplate: "すでにこだわりの文具を持つ相手にはデザイン性の高いものを選ぶと安心です。"
  },
  {
    category: "mens",
    names: ["レザーカードケース", "ネクタイギフト", "グルーミングセット"],
    priceMin: 3200,
    priceMax: 5200,
    recipientTypes: ["partner", "friend", "coworker", "parent"],
    genders: ["male", "any"],
    ages: ["20s", "30s", "40s", "50plus"],
    occasions: ["birthday", "anniversary", "farewell", "christmas", "fathers_day"],
    interests: ["work", "misc"],
    tags: ["実用的", "特別感", "仕事向け"],
    riskTags: ["size_needed_ng", "divisive"],
    seasonality: ["all"],
    trendKeywords: ["work_style", "desk_setup"],
    description: "男性向けにまとめやすいきれいめ小物ギフトです。",
    reasonTemplate: "きちんと感があり、ビジネスや外出シーンで使いやすいギフトです。",
    cautionTemplate: "色や質感の好みが出やすいので、定番色を選ぶと外しにくくなります。"
  },
  {
    category: "electronics",
    names: ["モバイルバッテリー", "デスク加湿器", "ワイヤレススピーカー"],
    priceMin: 3300,
    priceMax: 5500,
    recipientTypes: ["partner", "friend", "coworker", "other"],
    genders: ["any"],
    ages: ["teens", "20s", "30s", "40s"],
    occasions: ["birthday", "anniversary", "christmas", "farewell"],
    interests: ["gadget", "work", "home"],
    tags: ["実用的", "今っぽい", "仕事向け"],
    riskTags: ["heavy_ng"],
    seasonality: ["all"],
    trendKeywords: ["smart_living", "desk_setup", "work_style"],
    description: "ガジェット好きに刺さりやすい家電小物ギフトです。",
    reasonTemplate: "日常でも仕事でも使える場面があり、トレンド感も出しやすいギフトです。",
    cautionTemplate: "既に似た機器を持っている可能性があるため、用途が被らないか確認できると安心です。"
  },
  {
    category: "experience",
    names: ["カフェチケット", "スパ体験ギフト", "フラワーワークショップ券"],
    priceMin: 3500,
    priceMax: 6000,
    recipientTypes: ["partner", "friend", "parent", "other"],
    genders: ["any"],
    ages: ["20s", "30s", "40s", "50plus"],
    occasions: ["birthday", "anniversary", "christmas", "mothers_day", "fathers_day"],
    interests: ["misc", "home", "beauty"],
    tags: ["特別感", "思い出に残る", "会話が生まれる"],
    riskTags: ["divisive_ng", "divisive"],
    seasonality: ["all"],
    trendKeywords: ["selfcare", "seasonal_sakura"],
    description: "物ではなく時間を贈れる体験系ギフトです。",
    reasonTemplate: "思い出に残りやすく、少し特別感を出したいときに向いています。",
    cautionTemplate: "日程調整が必要になるため、忙しい相手には使いやすさを確認すると安心です。"
  },
  {
    category: "baby",
    names: ["ベビーブランケット", "スタイセット", "離乳食食器セット"],
    priceMin: 2600,
    priceMax: 4800,
    recipientTypes: ["parent", "other", "friend"],
    genders: ["any"],
    ages: ["20s", "30s", "40s"],
    occasions: ["birthday", "thanks", "souvenir", "christmas"],
    interests: ["parenting", "home"],
    tags: ["実用的", "やさしい", "消耗品"],
    riskTags: ["size_needed_ng"],
    seasonality: ["all"],
    trendKeywords: ["baby_care", "selfcare"],
    description: "子育て中の家庭で使いやすいベビー向けギフトです。",
    reasonTemplate: "育児中の負担を少し軽くしやすく、実用性を感じてもらいやすいギフトです。",
    cautionTemplate: "月齢や好みによって使える時期が変わるため、相手の状況に合わせると安心です。"
  }
];

const items = [];
let idCounter = 1;

for (const product of baseProducts) {
  for (const name of product.names) {
    for (const series of seriesVariants) {
      const id = `gift_${String(idCounter).padStart(3, "0")}`;
      const priceMin = Math.max(1000, product.priceMin + series.priceOffset);
      const priceMax = Math.max(priceMin + 600, product.priceMax + series.priceOffset);
      items.push({
        id,
        name: `${series.label} ${name}`,
        description: product.description,
        priceMin,
        priceMax,
        recipientTypes: product.recipientTypes,
        genders: product.genders,
        ages: product.ages,
        occasions: product.occasions,
        interests: product.interests,
        tags: Array.from(new Set([...product.tags, ...series.addTags])),
        riskTags: product.riskTags,
        seasonality: product.seasonality,
        trendKeywords: Array.from(
          new Set([...product.trendKeywords, ...(series.key === "seasonal" ? ["seasonal_sakura"] : [])])
        ),
        reasonTemplate: `${product.reasonTemplate} ${series.label}らしい上品さもあります。`,
        cautionTemplate: product.cautionTemplate,
        affiliateUrl: `https://example.com/gifts/${id}`,
        enabled: true
      });
      idCounter += 1;
    }
  }
}

const outputPath = resolve("lib/data/gifts.json");
mkdirSync(dirname(outputPath), { recursive: true });
writeFileSync(outputPath, `${JSON.stringify(items, null, 2)}\n`, "utf8");

console.log(`Generated ${items.length} gifts -> ${outputPath}`);
