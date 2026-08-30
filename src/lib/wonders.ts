export type PreservationStatus = "intact" | "partial" | "gone";

export type WorldWonder = {
  nameZh: string;
  modernCountry: string;
  modernCity?: string;
  worldWonder: string;
  constructionPeriod: string;
  preservationStatus?: PreservationStatus;
};

export const wonders: WorldWonder[] =
    [
        {
            "nameZh": "哥德",
            "modernCountry": "義大利",
            "modernCity": "拉溫納",
            "worldWonder": "狄奧多里克陵墓",
            "constructionPeriod": "約公元520年-526年",
            "preservationStatus": "intact"
        },
        {
            "nameZh": "匈人",
            "modernCountry": "義大利",
            "modernCity": "羅馬",
            "worldWonder": "君士坦丁凱旋門",
            "constructionPeriod": "公元312年-315年",
            "preservationStatus": "intact"
        },
        {
            "nameZh": "義大利",
            "modernCountry": "義大利",
            "modernCity": "佛羅倫斯",
            "worldWonder": "聖羅倫佐大教堂",
            "constructionPeriod": "約公元1098年-17世紀末(主要工期約500年)",
            "preservationStatus": "intact"
        },
        {
            "nameZh": "西西里",
            "modernCountry": "義大利",
            "modernCity": "蒙雷阿萊",
            "worldWonder": "蒙雷阿莱主教座堂",
            "constructionPeriod": "約公元1172年-1189年",
            "preservationStatus": "intact"
        },
        {
            "nameZh": "不列顛",
            "modernCountry": "英國",
            "modernCity": "西薩塞克斯郡 奇切斯特",
            "worldWonder": "奇切斯特大教堂",
            "constructionPeriod": "始建於1075年",
            "preservationStatus": "intact"
        },
        {
            "nameZh": "條頓",
            "modernCountry": "德國",
            "modernCity": "萊茵蘭-普法爾茨邦拉赫湖畔",
            "worldWonder": "瑪麗亞拉赫修道院",
            "constructionPeriod": "約公元1093年-1230年",
            "preservationStatus": "intact"
        },
        {
            "nameZh": "拜占庭",
            "modernCountry": "土耳其",
            "modernCity": "伊斯坦堡",
            "worldWonder": "聖索菲亞大教堂",
            "constructionPeriod": "公元532年-537年",
            "preservationStatus": "intact"
        },
        {
            "nameZh": "土耳其",
            "modernCountry": "土耳其",
            "modernCity": "埃迪爾內",
            "worldWonder": "塞利米耶清真寺",
            "constructionPeriod": "公元1568年-1575年",
            "preservationStatus": "intact"
        },
        {
            "nameZh": "斯拉夫",
            "modernCountry": "俄羅斯",
            "modernCity": "卡累利阿共和國基日島",
            "worldWonder": "基日島的木結構教堂",
            "constructionPeriod": "公元1714年-1874年",
            "preservationStatus": "intact"
        },
        {
            "nameZh": "庫曼",
            "modernCountry": "俄羅斯",
            "modernCity": "頓河流域",
            "worldWonder": "Sarkel要塞",
            "constructionPeriod": "約公元833年-840年",
            "preservationStatus": "gone"
        },
        {
            "nameZh": "蒙古",
            "modernCountry": "蒙古國",
            "worldWonder": "成吉思汗金帳",
            "constructionPeriod": "",
            "preservationStatus": "gone"
        },
        {
            "nameZh": "法蘭克",
            "modernCountry": "法國",
            "modernCity": "沙特爾",
            "worldWonder": "沙特爾主教座堂",
            "constructionPeriod": "公元1194年-1220年",
            "preservationStatus": "intact"
        },
        {
            "nameZh": "西班牙",
            "modernCountry": "西班牙",
            "modernCity": "塞維亞",
            "worldWonder": "黃金塔",
            "constructionPeriod": "公元1220年-1760年",
            "preservationStatus": "intact"
        },
        {
            "nameZh": "葡萄牙",
            "modernCountry": "葡萄牙",
            "modernCity": "里斯本",
            "worldWonder": "貝倫塔",
            "constructionPeriod": "公元1514年-1519年",
            "preservationStatus": "intact"
        },
        {
            "nameZh": "勃根地",
            "modernCountry": "比利時",
            "modernCity": "布魯塞爾",
            "worldWonder": "布魯塞爾市政廳",
            "constructionPeriod": "公元1401年-1455年",
            "preservationStatus": "intact"
        },
        {
            "nameZh": "塞爾特",
            "modernCountry": "愛爾蘭",
            "modernCity": "蒂珀雷里郡卡瑟爾",
            "worldWonder": "卡瑟爾岩",
            "constructionPeriod": "約公元1101年-13世紀中",
            "preservationStatus": "partial"
        },
        {
            "nameZh": "維京",
            "modernCountry": "挪威",
            "modernCity": "松恩-菲尤拉訥郡博爾貢",
            "worldWonder": "博爾貢木板教堂",
            "constructionPeriod": "約公元1180年-1210年",
            "preservationStatus": "intact"
        },
        {
            "nameZh": "馬扎爾",
            "modernCountry": "羅馬尼亞",
            "modernCity": "胡內多阿拉",
            "worldWonder": "科文城堡",
            "constructionPeriod": "約公元1440年-19世紀末",
            "preservationStatus": "intact"
        },
        {
            "nameZh": "保加利亞",
            "modernCountry": "保加利亞",
            "modernCity": "大普雷斯拉夫",
            "worldWonder": "普雷斯拉夫圓頂教堂",
            "constructionPeriod": "約公元907年-908年",
            "preservationStatus": "partial"
        },
        {
            "nameZh": "立陶宛",
            "modernCountry": "立陶宛",
            "modernCity": "特拉凱",
            "worldWonder": "特拉凱城堡",
            "constructionPeriod": "公元14世紀末-1409年",
            "preservationStatus": "intact"
        },
        {
            "nameZh": "波蘭",
            "modernCountry": "波蘭",
            "modernCity": "克拉科夫",
            "worldWonder": "瓦維爾主教座堂",
            "constructionPeriod": "約公元1320年-1364年",
            "preservationStatus": "intact"
        },
        {
            "nameZh": "喬治亞",
            "modernCountry": "喬治亞",
            "modernCity": "姆茨赫塔",
            "worldWonder": "生命之柱主教座堂",
            "constructionPeriod": "約公元1010年-1029年",
            "preservationStatus": "intact"
        },
        {
            "nameZh": "波西米亞",
            "modernCountry": "捷克",
            "modernCity": "布拉格",
            "worldWonder": "火藥塔",
            "constructionPeriod": "公元1475年-1880年代",
            "preservationStatus": "intact"
        },
        {
            "nameZh": "亞美尼亞",
            "modernCountry": "亞美尼亞",
            "modernCity": "埃奇米阿津市",
            "worldWonder": "埃奇米阿津主教座堂",
            "constructionPeriod": "約公元301年-17世紀",
            "preservationStatus": "intact"
        },
        {
            "nameZh": "羅馬",
            "modernCountry": "義大利",
            "modernCity": "羅馬",
            "worldWonder": "羅馬競技場",
            "constructionPeriod": "約公元70年-80年",
            "preservationStatus": "partial"
        },
        {
            "nameZh": "雅典",
            "modernCountry": "希臘",
            "modernCity": "雅典",
            "worldWonder": "帕德嫩神廟",
            "constructionPeriod": "公元前447年-公元前432年",
            "preservationStatus": "partial"
        },
        {
            "nameZh": "斯巴達",
            "modernCountry": "希臘",
            "modernCity": "斯巴達附近",
            "worldWonder": "阿米克莱奥阿波羅聖地",
            "constructionPeriod": "約公元前6世紀末",
            "preservationStatus": "gone"
        },
        {
            "nameZh": "阿契美尼德",
            "modernCountry": "伊朗",
            "modernCity": "波斯波利斯",
            "worldWonder": "阿帕達納宮",
            "constructionPeriod": "約公元前515年-490年",
            "preservationStatus": "partial"
        },
        {
            "nameZh": "波斯",
            "modernCountry": "伊拉克",
            "modernCity": "巴格達南郊（古泰西封）",
            "worldWonder": "塔克基思拉宮",
            "constructionPeriod": "約公元540年-550年",
            "preservationStatus": "partial"
        },
        {
            "nameZh": "薩拉森",
            "modernCountry": "伊拉克",
            "modernCity": "薩邁拉",
            "worldWonder": "薩邁拉大清真寺",
            "constructionPeriod": "公元848年-851年",
            "preservationStatus": "partial"
        },
        {
            "nameZh": "印度斯坦",
            "modernCountry": "印度",
            "modernCity": "德里",
            "worldWonder": "胡馬雍陵",
            "constructionPeriod": "公元1565年-1572年",
            "preservationStatus": "intact"
        },
        {
            "nameZh": "達羅毗荼",
            "modernCountry": "印度",
            "modernCity": "坦賈武爾",
            "worldWonder": "布里哈迪希瓦拉神廟",
            "constructionPeriod": "公元1003年-1010年",
            "preservationStatus": "intact"
        },
        {
            "nameZh": "瞿折羅",
            "modernCountry": "印度",
            "modernCity": "古吉拉特",
            "worldWonder": "索姆納特神廟",
            "constructionPeriod": "公元1024年-1951年(多次重建 目前為第七代建",
            "preservationStatus": "intact"
        },
        {
            "nameZh": "孟加拉",
            "modernCountry": "孟加拉",
            "modernCity": "納奧格縣帕哈普爾",
            "worldWonder": "索馬普拉大寺",
            "constructionPeriod": "約公元781年-821年",
            "preservationStatus": "partial"
        },
        {
            "nameZh": "中國",
            "modernCountry": "中國",
            "modernCity": "北京市",
            "worldWonder": "天壇(祈年殿)",
            "constructionPeriod": "公元1420年-1890年",
            "preservationStatus": "intact"
        },
        {
            "nameZh": "女真",
            "modernCountry": "中國",
            "modernCity": "北京市昌平區",
            "worldWonder": "銀山塔林",
            "constructionPeriod": "公元1125年-1160年",
            "preservationStatus": "intact"
        },
        {
            "nameZh": "契丹",
            "modernCountry": "中國",
            "modernCity": "山西省應縣",
            "worldWonder": "佛宮寺釋迦塔(應縣木塔)",
            "constructionPeriod": "公元1056年-1195年",
            "preservationStatus": "intact"
        },
        {
            "nameZh": "魏國",
            "modernCountry": "中國",
            "modernCity": "河南省登封市",
            "worldWonder": "嵩岳寺塔",
            "constructionPeriod": "公元520年-525年(北魏孝明帝正光年間)",
            "preservationStatus": "intact"
        },
        {
            "nameZh": "蜀國",
            "modernCountry": "中國",
            "modernCity": "四川省成都市",
            "worldWonder": "成都武侯祠",
            "constructionPeriod": "公元223年-1672年(跨越約1400年的多次重建與融合)",
            "preservationStatus": "intact"
        },
        {
            "nameZh": "吳國",
            "modernCountry": "中國",
            "modernCity": "上海市靜安區",
            "worldWonder": "靜安寺",
            "constructionPeriod": "約公元247年——2010年代(跨越約1700年的多次重建)",
            "preservationStatus": "intact"
        },
        {
            "nameZh": "日本",
            "modernCountry": "日本",
            "modernCity": "奈良",
            "worldWonder": "東大寺",
            "constructionPeriod": "約公元743年-752年",
            "preservationStatus": "intact"
        },
        {
            "nameZh": "朝鮮",
            "modernCountry": "南韓",
            "modernCity": "慶州",
            "worldWonder": "皇龍寺",
            "constructionPeriod": "公元553年-645年",
            "preservationStatus": "gone"
        },
        {
            "nameZh": "高棉",
            "modernCountry": "柬埔寨",
            "modernCity": "暹粒省",
            "worldWonder": "吳哥窟",
            "constructionPeriod": "公元1113年-1150年",
            "preservationStatus": "partial"
        },
        {
            "nameZh": "緬甸",
            "modernCountry": "緬甸",
            "modernCity": "蒲甘",
            "worldWonder": "瑞西貢佛塔",
            "constructionPeriod": "公元1059年-1090年",
            "preservationStatus": "intact"
        },
        {
            "nameZh": "越南",
            "modernCountry": "越南",
            "modernCity": "北寧省順成縣",
            "worldWonder": "寧福寺",
            "constructionPeriod": "公元1642年-1647年",
            "preservationStatus": "intact"
        },
        {
            "nameZh": "馬來",
            "modernCountry": "印尼",
            "modernCity": "中爪哇日惹特區斯萊曼縣",
            "worldWonder": "卡拉桑神廟",
            "constructionPeriod": "公元778年-8世紀末",
            "preservationStatus": "intact"
        },
        {
            "nameZh": "韃靼",
            "modernCountry": "烏茲別克",
            "modernCity": "撒馬爾罕",
            "worldWonder": "兀魯伯天文台",
            "constructionPeriod": "公元1424年-1429年",
            "preservationStatus": "partial"
        },
        {
            "nameZh": "阿茲特克",
            "modernCountry": "墨西哥",
            "modernCity": "墨西哥城",
            "worldWonder": "特諾奇蒂特蘭大金字塔",
            "constructionPeriod": "公元1325年-1519年(越近200年的七次大規模擴)",
            "preservationStatus": "partial"
        },
        {
            "nameZh": "馬雅",
            "modernCountry": "瓜地馬拉",
            "modernCity": "提卡爾",
            "worldWonder": "大美洲豹神廟(提卡爾一號神廟)",
            "constructionPeriod": "約公元700年-732年",
            "preservationStatus": "intact"
        },
        {
            "nameZh": "印加",
            "modernCountry": "秘魯",
            "modernCity": "馬丘比丘",
            "worldWonder": "馬丘比丘太陽神廟",
            "constructionPeriod": "約公元1450年-1470年",
            "preservationStatus": "intact"
        },
        {
            "nameZh": "馬普切",
            "modernCountry": "智利",
            "worldWonder": "馬普切木屋(Chemamüll)",
            "constructionPeriod": "",
            "preservationStatus": "gone"
        },
        {
            "nameZh": "圖皮",
            "modernCountry": "巴西",
            "worldWonder": "伊瓜蘇瀑布",
            "constructionPeriod": "",
            "preservationStatus": "intact"
        },
        {
            "nameZh": "伊斯卡",
            "modernCountry": "哥倫比亞",
            "modernCity": "博亞卡省索加莫索市",
            "worldWonder": "索加莫索太陽神廟(Sun Temple of Sogameso)",
            "constructionPeriod": "約公元1450年-1537年",
            "preservationStatus": "gone"
        },
        {
            "nameZh": "衣索比亞",
            "modernCountry": "衣索比亞",
            "modernCity": "拉利貝拉",
            "worldWonder": "比埃特阿曼紐爾",
            "constructionPeriod": "約公元1185年-1225年",
            "preservationStatus": "intact"
        },
        {
            "nameZh": "柏柏",
            "modernCountry": "摩洛哥",
            "modernCity": "拉巴特",
            "worldWonder": "哈桑塔",
            "constructionPeriod": "公元1195年-1199年主要工期僅4年,後被迫停工",
            "preservationStatus": "partial"
        },
        {
            "nameZh": "馬利",
            "modernCountry": "馬利",
            "modernCity": "傑內",
            "worldWonder": "傑內大清真寺",
            "constructionPeriod": "約公元1200年-1907年(多次重建、現存主體工期約1年)",
            "preservationStatus": "intact"
        },
        {
            "nameZh": "色雷斯人",
            "modernCountry": "保加利亞",
            "modernCity": "克爾扎利州塔圖爾村",
            "worldWonder": "Tatul Sanctuary",
            "constructionPeriod": "",
            "preservationStatus": "intact"
        },
        {
            "nameZh": "馬其頓人",
            "modernCountry": "希臘",
            "modernCity": "中馬其頓大區佩拉",
            "worldWonder": "Palace of Pella",
            "constructionPeriod": "",
            "preservationStatus": "partial"
        },
        {
            "nameZh": "波魯人",
            "modernCountry": "巴基斯坦",
            "modernCity": "旁遮普省查克瓦爾縣",
            "worldWonder": "Sath Graha Temple(at Katas Raj)",
            "constructionPeriod": "",
            "preservationStatus": "partial"
        }
    ];

// wonders.ts 的文明簡稱跟 civs.ts 的全稱（多帶「人」字）拼法不完全一致，
// 這裡列出目前找到的例外，其餘用去掉「人」字尾比對即可
const NAME_ALIASES: Record<string, string> = {
  匈人: "匈奴人",
  波西米亞: "波希米亞人",
  勃根地: "勃艮第人",
  伊斯卡: "穆伊斯卡人",
};

function normalizeCivName(name: string): string {
  const aliased = NAME_ALIASES[name] ?? name;
  return aliased.replace(/人$/, "");
}

export function getWonderByCivNameZh(civNameZh: string): WorldWonder | undefined {
  const target = normalizeCivName(civNameZh);
  return wonders.find((w) => normalizeCivName(w.nameZh) === target);
}