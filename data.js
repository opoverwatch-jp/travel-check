// 出張・渡航先チェック — 地点データ
// 国内: 47都道府県（県庁所在地の座標、気象庁の警報は府県予報区コード offices で取得）
// 海外: 主要な出張先都市（iso3 は GDACS の affectedcountries 照合用、mofa は外務省 海外安全情報の国番号）
const PLACES = {
 "domestic": [
  {
   "name": "札幌",
   "group": "domestic",
   "pref": "北海道",
   "prefCode": "01",
   "lat": 43.062,
   "lon": 141.354,
   "offices": [
    "011000",
    "012000",
    "013000",
    "014030",
    "014100",
    "015000",
    "016000",
    "017000"
   ]
  },
  {
   "name": "青森",
   "group": "domestic",
   "pref": "青森県",
   "prefCode": "02",
   "lat": 40.825,
   "lon": 140.741,
   "offices": [
    "020000"
   ]
  },
  {
   "name": "盛岡",
   "group": "domestic",
   "pref": "岩手県",
   "prefCode": "03",
   "lat": 39.702,
   "lon": 141.155,
   "offices": [
    "030000"
   ]
  },
  {
   "name": "仙台",
   "group": "domestic",
   "pref": "宮城県",
   "prefCode": "04",
   "lat": 38.269,
   "lon": 140.872,
   "offices": [
    "040000"
   ]
  },
  {
   "name": "秋田",
   "group": "domestic",
   "pref": "秋田県",
   "prefCode": "05",
   "lat": 39.719,
   "lon": 140.102,
   "offices": [
    "050000"
   ]
  },
  {
   "name": "山形",
   "group": "domestic",
   "pref": "山形県",
   "prefCode": "06",
   "lat": 38.24,
   "lon": 140.363,
   "offices": [
    "060000"
   ]
  },
  {
   "name": "福島",
   "group": "domestic",
   "pref": "福島県",
   "prefCode": "07",
   "lat": 37.75,
   "lon": 140.467,
   "offices": [
    "070000"
   ]
  },
  {
   "name": "水戸",
   "group": "domestic",
   "pref": "茨城県",
   "prefCode": "08",
   "lat": 36.342,
   "lon": 140.447,
   "offices": [
    "080000"
   ]
  },
  {
   "name": "宇都宮",
   "group": "domestic",
   "pref": "栃木県",
   "prefCode": "09",
   "lat": 36.566,
   "lon": 139.883,
   "offices": [
    "090000"
   ]
  },
  {
   "name": "前橋",
   "group": "domestic",
   "pref": "群馬県",
   "prefCode": "10",
   "lat": 36.389,
   "lon": 139.06,
   "offices": [
    "100000"
   ]
  },
  {
   "name": "さいたま",
   "group": "domestic",
   "pref": "埼玉県",
   "prefCode": "11",
   "lat": 35.857,
   "lon": 139.649,
   "offices": [
    "110000"
   ]
  },
  {
   "name": "千葉",
   "group": "domestic",
   "pref": "千葉県",
   "prefCode": "12",
   "lat": 35.605,
   "lon": 140.123,
   "offices": [
    "120000"
   ]
  },
  {
   "name": "東京",
   "group": "domestic",
   "pref": "東京都",
   "prefCode": "13",
   "lat": 35.69,
   "lon": 139.692,
   "offices": [
    "130000"
   ]
  },
  {
   "name": "横浜",
   "group": "domestic",
   "pref": "神奈川県",
   "prefCode": "14",
   "lat": 35.444,
   "lon": 139.638,
   "offices": [
    "140000"
   ]
  },
  {
   "name": "新潟",
   "group": "domestic",
   "pref": "新潟県",
   "prefCode": "15",
   "lat": 37.902,
   "lon": 139.023,
   "offices": [
    "150000"
   ]
  },
  {
   "name": "富山",
   "group": "domestic",
   "pref": "富山県",
   "prefCode": "16",
   "lat": 36.696,
   "lon": 137.212,
   "offices": [
    "160000"
   ]
  },
  {
   "name": "金沢",
   "group": "domestic",
   "pref": "石川県",
   "prefCode": "17",
   "lat": 36.594,
   "lon": 136.626,
   "offices": [
    "170000"
   ]
  },
  {
   "name": "福井",
   "group": "domestic",
   "pref": "福井県",
   "prefCode": "18",
   "lat": 36.065,
   "lon": 136.222,
   "offices": [
    "180000"
   ]
  },
  {
   "name": "甲府",
   "group": "domestic",
   "pref": "山梨県",
   "prefCode": "19",
   "lat": 35.664,
   "lon": 138.568,
   "offices": [
    "190000"
   ]
  },
  {
   "name": "長野",
   "group": "domestic",
   "pref": "長野県",
   "prefCode": "20",
   "lat": 36.651,
   "lon": 138.181,
   "offices": [
    "200000"
   ]
  },
  {
   "name": "岐阜",
   "group": "domestic",
   "pref": "岐阜県",
   "prefCode": "21",
   "lat": 35.391,
   "lon": 136.722,
   "offices": [
    "210000"
   ]
  },
  {
   "name": "静岡",
   "group": "domestic",
   "pref": "静岡県",
   "prefCode": "22",
   "lat": 34.977,
   "lon": 138.383,
   "offices": [
    "220000"
   ]
  },
  {
   "name": "名古屋",
   "group": "domestic",
   "pref": "愛知県",
   "prefCode": "23",
   "lat": 35.18,
   "lon": 136.907,
   "offices": [
    "230000"
   ]
  },
  {
   "name": "津",
   "group": "domestic",
   "pref": "三重県",
   "prefCode": "24",
   "lat": 34.73,
   "lon": 136.509,
   "offices": [
    "240000"
   ]
  },
  {
   "name": "大津",
   "group": "domestic",
   "pref": "滋賀県",
   "prefCode": "25",
   "lat": 35.005,
   "lon": 135.869,
   "offices": [
    "250000"
   ]
  },
  {
   "name": "京都",
   "group": "domestic",
   "pref": "京都府",
   "prefCode": "26",
   "lat": 35.021,
   "lon": 135.756,
   "offices": [
    "260000"
   ]
  },
  {
   "name": "大阪",
   "group": "domestic",
   "pref": "大阪府",
   "prefCode": "27",
   "lat": 34.686,
   "lon": 135.52,
   "offices": [
    "270000"
   ]
  },
  {
   "name": "神戸",
   "group": "domestic",
   "pref": "兵庫県",
   "prefCode": "28",
   "lat": 34.69,
   "lon": 135.183,
   "offices": [
    "280000"
   ]
  },
  {
   "name": "奈良",
   "group": "domestic",
   "pref": "奈良県",
   "prefCode": "29",
   "lat": 34.685,
   "lon": 135.833,
   "offices": [
    "290000"
   ]
  },
  {
   "name": "和歌山",
   "group": "domestic",
   "pref": "和歌山県",
   "prefCode": "30",
   "lat": 34.226,
   "lon": 135.167,
   "offices": [
    "300000"
   ]
  },
  {
   "name": "鳥取",
   "group": "domestic",
   "pref": "鳥取県",
   "prefCode": "31",
   "lat": 35.504,
   "lon": 134.238,
   "offices": [
    "310000"
   ]
  },
  {
   "name": "松江",
   "group": "domestic",
   "pref": "島根県",
   "prefCode": "32",
   "lat": 35.472,
   "lon": 133.051,
   "offices": [
    "320000"
   ]
  },
  {
   "name": "岡山",
   "group": "domestic",
   "pref": "岡山県",
   "prefCode": "33",
   "lat": 34.662,
   "lon": 133.924,
   "offices": [
    "330000"
   ]
  },
  {
   "name": "広島",
   "group": "domestic",
   "pref": "広島県",
   "prefCode": "34",
   "lat": 34.396,
   "lon": 132.46,
   "offices": [
    "340000"
   ]
  },
  {
   "name": "山口",
   "group": "domestic",
   "pref": "山口県",
   "prefCode": "35",
   "lat": 34.186,
   "lon": 131.47,
   "offices": [
    "350000"
   ]
  },
  {
   "name": "徳島",
   "group": "domestic",
   "pref": "徳島県",
   "prefCode": "36",
   "lat": 34.065,
   "lon": 134.559,
   "offices": [
    "360000"
   ]
  },
  {
   "name": "高松",
   "group": "domestic",
   "pref": "香川県",
   "prefCode": "37",
   "lat": 34.34,
   "lon": 134.043,
   "offices": [
    "370000"
   ]
  },
  {
   "name": "松山",
   "group": "domestic",
   "pref": "愛媛県",
   "prefCode": "38",
   "lat": 33.842,
   "lon": 132.766,
   "offices": [
    "380000"
   ]
  },
  {
   "name": "高知",
   "group": "domestic",
   "pref": "高知県",
   "prefCode": "39",
   "lat": 33.549,
   "lon": 133.531,
   "offices": [
    "390000"
   ]
  },
  {
   "name": "福岡",
   "group": "domestic",
   "pref": "福岡県",
   "prefCode": "40",
   "lat": 33.607,
   "lon": 130.418,
   "offices": [
    "400000"
   ]
  },
  {
   "name": "佐賀",
   "group": "domestic",
   "pref": "佐賀県",
   "prefCode": "41",
   "lat": 33.263,
   "lon": 130.301,
   "offices": [
    "410000"
   ]
  },
  {
   "name": "長崎",
   "group": "domestic",
   "pref": "長崎県",
   "prefCode": "42",
   "lat": 32.745,
   "lon": 129.874,
   "offices": [
    "420000"
   ]
  },
  {
   "name": "熊本",
   "group": "domestic",
   "pref": "熊本県",
   "prefCode": "43",
   "lat": 32.79,
   "lon": 130.742,
   "offices": [
    "430000"
   ]
  },
  {
   "name": "大分",
   "group": "domestic",
   "pref": "大分県",
   "prefCode": "44",
   "lat": 33.238,
   "lon": 131.613,
   "offices": [
    "440000"
   ]
  },
  {
   "name": "宮崎",
   "group": "domestic",
   "pref": "宮崎県",
   "prefCode": "45",
   "lat": 31.911,
   "lon": 131.42,
   "offices": [
    "450000"
   ]
  },
  {
   "name": "鹿児島",
   "group": "domestic",
   "pref": "鹿児島県",
   "prefCode": "46",
   "lat": 31.56,
   "lon": 130.558,
   "offices": [
    "460040",
    "460100"
   ]
  },
  {
   "name": "那覇",
   "group": "domestic",
   "pref": "沖縄県",
   "prefCode": "47",
   "lat": 26.212,
   "lon": 127.679,
   "offices": [
    "471000",
    "472000",
    "473000",
    "474000"
   ]
  }
 ],
 "overseas": [
  {
   "name": "台北",
   "group": "overseas",
   "country": "台湾",
   "countryEn": "Taiwan",
   "iso3": "TWN",
   "lat": 25.033,
   "lon": 121.565,
   "currency": "TWD",
   "mofa": "008",
   "tzOffset": 8
  },
  {
   "name": "ソウル",
   "group": "overseas",
   "country": "韓国",
   "countryEn": "South Korea",
   "iso3": "KOR",
   "lat": 37.567,
   "lon": 126.978,
   "currency": "KRW",
   "mofa": "003",
   "tzOffset": 9
  },
  {
   "name": "北京",
   "group": "overseas",
   "country": "中国",
   "countryEn": "China",
   "iso3": "CHN",
   "lat": 39.904,
   "lon": 116.407,
   "currency": "CNY",
   "mofa": "009",
   "tzOffset": 8
  },
  {
   "name": "上海",
   "group": "overseas",
   "country": "中国",
   "countryEn": "China",
   "iso3": "CHN",
   "lat": 31.23,
   "lon": 121.474,
   "currency": "CNY",
   "mofa": "009",
   "tzOffset": 8
  },
  {
   "name": "香港",
   "group": "overseas",
   "country": "香港",
   "countryEn": "Hong Kong",
   "iso3": "HKG",
   "lat": 22.319,
   "lon": 114.169,
   "currency": "HKD",
   "mofa": "016",
   "tzOffset": 8
  },
  {
   "name": "バンコク",
   "group": "overseas",
   "country": "タイ",
   "countryEn": "Thailand",
   "iso3": "THA",
   "lat": 13.756,
   "lon": 100.502,
   "currency": "THB",
   "mofa": "007",
   "tzOffset": 7
  },
  {
   "name": "シンガポール",
   "group": "overseas",
   "country": "シンガポール",
   "countryEn": "Singapore",
   "iso3": "SGP",
   "lat": 1.352,
   "lon": 103.82,
   "currency": "SGD",
   "mofa": "005",
   "tzOffset": 8
  },
  {
   "name": "ジャカルタ",
   "group": "overseas",
   "country": "インドネシア",
   "countryEn": "Indonesia",
   "iso3": "IDN",
   "lat": -6.209,
   "lon": 106.846,
   "currency": "IDR",
   "mofa": "002",
   "tzOffset": 7
  },
  {
   "name": "クアラルンプール",
   "group": "overseas",
   "country": "マレーシア",
   "countryEn": "Malaysia",
   "iso3": "MYS",
   "lat": 3.139,
   "lon": 101.687,
   "currency": "MYR",
   "mofa": "017",
   "tzOffset": 8
  },
  {
   "name": "マニラ",
   "group": "overseas",
   "country": "フィリピン",
   "countryEn": "Philippines",
   "iso3": "PHL",
   "lat": 14.599,
   "lon": 120.984,
   "currency": "PHP",
   "mofa": "013",
   "tzOffset": 8
  },
  {
   "name": "ハノイ",
   "group": "overseas",
   "country": "ベトナム",
   "countryEn": "Vietnam",
   "iso3": "VNM",
   "lat": 21.028,
   "lon": 105.854,
   "currency": "VND",
   "mofa": "015",
   "tzOffset": 7
  },
  {
   "name": "ホーチミン",
   "group": "overseas",
   "country": "ベトナム",
   "countryEn": "Vietnam",
   "iso3": "VNM",
   "lat": 10.823,
   "lon": 106.63,
   "currency": "VND",
   "mofa": "015",
   "tzOffset": 7
  },
  {
   "name": "デリー",
   "group": "overseas",
   "country": "インド",
   "countryEn": "India",
   "iso3": "IND",
   "lat": 28.614,
   "lon": 77.209,
   "currency": "INR",
   "mofa": "001",
   "tzOffset": 5.5
  },
  {
   "name": "ムンバイ",
   "group": "overseas",
   "country": "インド",
   "countryEn": "India",
   "iso3": "IND",
   "lat": 19.076,
   "lon": 72.878,
   "currency": "INR",
   "mofa": "001",
   "tzOffset": 5.5
  },
  {
   "name": "シドニー",
   "group": "overseas",
   "country": "オーストラリア",
   "countryEn": "Australia",
   "iso3": "AUS",
   "lat": -33.869,
   "lon": 151.209,
   "currency": "AUD",
   "mofa": "071",
   "tzOffset": 10
  },
  {
   "name": "ロサンゼルス",
   "group": "overseas",
   "country": "アメリカ",
   "countryEn": "United States",
   "iso3": "USA",
   "lat": 34.052,
   "lon": -118.244,
   "currency": "USD",
   "mofa": "221",
   "tzOffset": -8
  },
  {
   "name": "ニューヨーク",
   "group": "overseas",
   "country": "アメリカ",
   "countryEn": "United States",
   "iso3": "USA",
   "lat": 40.713,
   "lon": -74.006,
   "currency": "USD",
   "mofa": "221",
   "tzOffset": -5
  },
  {
   "name": "ロンドン",
   "group": "overseas",
   "country": "イギリス",
   "countryEn": "United Kingdom",
   "iso3": "GBR",
   "lat": 51.507,
   "lon": -0.128,
   "currency": "GBP",
   "mofa": "154",
   "tzOffset": 0
  },
  {
   "name": "フランクフルト",
   "group": "overseas",
   "country": "ドイツ",
   "countryEn": "Germany",
   "iso3": "DEU",
   "lat": 50.11,
   "lon": 8.682,
   "currency": "EUR",
   "mofa": "165",
   "tzOffset": 1
  },
  {
   "name": "パリ",
   "group": "overseas",
   "country": "フランス",
   "countryEn": "France",
   "iso3": "FRA",
   "lat": 48.857,
   "lon": 2.352,
   "currency": "EUR",
   "mofa": "170",
   "tzOffset": 1
  },
  {
   "name": "ドバイ",
   "group": "overseas",
   "country": "アラブ首長国連邦",
   "countryEn": "United Arab Emirates",
   "iso3": "ARE",
   "lat": 25.205,
   "lon": 55.271,
   "currency": "AED",
   "mofa": "042",
   "tzOffset": 4
  }
 ]
};

// 気象庁 一次細分区域コード → 区域名（出典: 気象庁 area.json class10s、2026-12-04 取得）
const CLASS10 = {
"011000": "宗谷地方",
"012010": "上川地方",
"012020": "留萌地方",
"013010": "網走地方",
"013020": "北見地方",
"013030": "紋別地方",
"014010": "根室地方",
"014020": "釧路地方",
"014030": "十勝地方",
"015010": "胆振地方",
"015020": "日高地方",
"016010": "石狩地方",
"016020": "空知地方",
"016030": "後志地方",
"017010": "渡島地方",
"017020": "檜山地方",
"020010": "津軽",
"020020": "下北",
"020030": "三八上北",
"030010": "内陸",
"030020": "沿岸北部",
"030030": "沿岸南部",
"040010": "東部",
"040020": "西部",
"050010": "沿岸",
"050020": "内陸",
"060010": "村山",
"060020": "置賜",
"060030": "庄内",
"060040": "最上",
"070010": "中通り",
"070020": "浜通り",
"070030": "会津",
"080010": "北部",
"080020": "南部",
"090010": "南部",
"090020": "北部",
"100010": "南部",
"100020": "北部",
"110010": "南部",
"110020": "北部",
"110030": "秩父地方",
"120010": "北西部",
"120020": "北東部",
"120030": "南部",
"130010": "東京地方",
"130020": "伊豆諸島北部",
"130030": "伊豆諸島南部",
"130040": "小笠原諸島",
"140010": "東部",
"140020": "西部",
"150010": "下越",
"150020": "中越",
"150030": "上越",
"150040": "佐渡",
"160010": "東部",
"160020": "西部",
"170010": "加賀",
"170020": "能登",
"180010": "嶺北",
"180020": "嶺南",
"190010": "中・西部",
"190020": "東部・富士五湖",
"200010": "北部",
"200020": "中部",
"200030": "南部",
"210010": "美濃地方",
"210020": "飛騨地方",
"220010": "中部",
"220020": "伊豆",
"220030": "東部",
"220040": "西部",
"230010": "西部",
"230020": "東部",
"240010": "北中部",
"240020": "南部",
"250010": "南部",
"250020": "北部",
"260010": "南部",
"260020": "北部",
"270000": "大阪府",
"280010": "南部",
"280020": "北部",
"290010": "北部",
"290020": "南部",
"300010": "北部",
"300020": "南部",
"310010": "東部",
"310020": "中・西部",
"320010": "東部",
"320020": "西部",
"320030": "隠岐",
"330010": "南部",
"330020": "北部",
"340010": "南部",
"340020": "北部",
"350010": "西部",
"350020": "中部",
"350030": "東部",
"350040": "北部",
"360010": "北部",
"360020": "南部",
"370000": "香川県",
"380010": "中予",
"380020": "東予",
"380030": "南予",
"390010": "中部",
"390020": "東部",
"390030": "西部",
"400010": "福岡地方",
"400020": "北九州地方",
"400030": "筑豊地方",
"400040": "筑後地方",
"410010": "南部",
"410020": "北部",
"420010": "南部",
"420020": "北部",
"420030": "壱岐・対馬",
"420040": "五島",
"430010": "熊本地方",
"430020": "阿蘇地方",
"430030": "天草・芦北地方",
"430040": "球磨地方",
"440010": "中部",
"440020": "北部",
"440030": "西部",
"440040": "南部",
"450010": "南部平野部",
"450020": "北部平野部",
"450030": "南部山沿い",
"450040": "北部山沿い",
"460010": "薩摩地方",
"460020": "大隅地方",
"460030": "種子島・屋久島地方",
"460040": "奄美地方",
"471010": "本島中南部",
"471020": "本島北部",
"471030": "久米島",
"472000": "大東島地方",
"473000": "宮古島地方",
"474010": "石垣島地方",
"474020": "与那国島地方"
};
