export const recipientTypeOptions = [
  { value: "partner", label: "恋人" },
  { value: "friend", label: "友人" },
  { value: "coworker", label: "同僚" },
  { value: "parent", label: "親" },
  { value: "child", label: "子ども" },
  { value: "other", label: "その他" },
] as const;

export const genderOptions = [
  { value: "any", label: "指定なし" },
  { value: "male", label: "男性" },
  { value: "female", label: "女性" },
] as const;

export const ageOptions = [
  { value: "any", label: "指定なし" },
  { value: "teens", label: "10代" },
  { value: "20s", label: "20代" },
  { value: "30s", label: "30代" },
  { value: "40s", label: "40代" },
  { value: "50plus", label: "50代以上" },
] as const;

export const occasionOptions = [
  { value: "birthday", label: "誕生日" },
  { value: "thanks", label: "お礼" },
  { value: "anniversary", label: "記念日" },
  { value: "souvenir", label: "手土産" },
  { value: "farewell", label: "送別" },
  { value: "christmas", label: "クリスマス" },
  { value: "mothers_day", label: "母の日" },
  { value: "fathers_day", label: "父の日" },
] as const;

export const interestOptions = [
  { value: "beauty", label: "美容" },
  { value: "food", label: "食品" },
  { value: "coffee", label: "コーヒー" },
  { value: "alcohol", label: "お酒" },
  { value: "stationery", label: "文房具" },
  { value: "misc", label: "雑貨" },
  { value: "gadget", label: "ガジェット" },
  { value: "home", label: "自宅時間" },
  { value: "work", label: "仕事用" },
  { value: "parenting", label: "子育て" },
] as const;

export const ngTagOptions = [
  { value: "fragrance_ng", label: "香り物NG" },
  { value: "food_ng", label: "食べ物NG" },
  { value: "sweets_ng", label: "甘いものNG" },
  { value: "size_needed_ng", label: "サイズが必要な物NG" },
  { value: "heavy_ng", label: "重い物NG" },
  { value: "divisive_ng", label: "好みが分かれるものNG" },
] as const;

export const recipientTypeValues = recipientTypeOptions.map((item) => item.value);
export const genderValues = genderOptions.map((item) => item.value);
export const ageValues = ageOptions.map((item) => item.value);
export const occasionValues = occasionOptions.map((item) => item.value);
export const interestValues = interestOptions.map((item) => item.value);
export const ngTagValues = ngTagOptions.map((item) => item.value);

export const labelMaps = {
  recipientType: Object.fromEntries(recipientTypeOptions.map((item) => [item.value, item.label])),
  gender: Object.fromEntries(genderOptions.map((item) => [item.value, item.label])),
  age: Object.fromEntries(ageOptions.map((item) => [item.value, item.label])),
  occasion: Object.fromEntries(occasionOptions.map((item) => [item.value, item.label])),
  interest: Object.fromEntries(interestOptions.map((item) => [item.value, item.label])),
  ngTag: Object.fromEntries(ngTagOptions.map((item) => [item.value, item.label])),
} as const;
