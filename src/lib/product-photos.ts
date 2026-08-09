/** Real photography for catalog items — replaces CG renders / white-cutout stock. */

const img = (id: string) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=800&q=80`;

const BANK: Record<string, string[]> = {
  smartphone: [
    "photo-1592286927505-1def25115558",
    "photo-1511707171634-5f897ff02aa9",
    "photo-1598327105666-5b89351aff97",
    "photo-1510557880182-3d4d3cba35a5",
  ],
  laptop: [
    "photo-1496181133206-80ce9b88a853",
    "photo-1517336714731-489689fd1ca8",
    "photo-1541807084-5c52b6b3adef",
    "photo-1531297484001-80022131f5a1",
  ],
  tablet: [
    "photo-1544244015-0df4b3ffc6b0",
    "photo-1561154464-82e9adf32764",
    "photo-1585790050230-5dd28404ccb9",
  ],
  audio: [
    "photo-1505740420928-5e560c06d30e",
    "photo-1583394838336-acd977736f90",
    "photo-1484704849700-f032a568e944",
    "photo-1608043152269-423dbba4e7e1",
  ],
  watch: [
    "photo-1523275335684-37898b6baf30",
    "photo-1579586337278-3befd40fd17a",
    "photo-1546868871-7041f2a55e12",
    "photo-1524592094714-0f0654e20314",
  ],
  camera: [
    "photo-1526170375885-4d8ecf77b99f",
    "photo-1502920917128-1aa500764cbd",
    "photo-1516035069371-29a1b244cc32",
  ],
  electronics: [
    "photo-1498049794561-7780e7231661",
    "photo-1550009158-9ebf69173e03",
    "photo-1526947425960-945c6e72858f",
  ],
  beauty: [
    "photo-1596462502278-27bfdc403348",
    "photo-1522335789203-aabd1fc54bc9",
    "photo-1620916566398-39f1143ab7be",
    "photo-1571781926291-c477ebfd024b",
  ],
  fragrance: [
    "photo-1541643600914-78b084683601",
    "photo-1592945403244-b3fbafd7f539",
    "photo-1587017539504-67cfbddac569",
  ],
  furniture: [
    "photo-1555041469-a586c61ea9bc",
    "photo-1567538096630-e0c55bd6374c",
    "photo-1493663284031-b7e3aefcae8e",
    "photo-1550226891-ef816aed4a98",
  ],
  home: [
    "photo-1600585154340-be6161a56a0c",
    "photo-1586023492125-27b2c045efd7",
    "photo-1513694203232-719a280e022f",
  ],
  kitchen: [
    "photo-1556909212-d5b604d0c90d",
    "photo-1584990347449-a2d4c2c9ed49",
    "photo-1590794056226-79ef3a8147e1",
  ],
  grocery: [
    "photo-1542838132-92c53300491e",
    "photo-1543168256-418811576931",
    "photo-1506617564039-2f3b650b7010",
  ],
  shoes: [
    "photo-1542291026-7eec264c27ff",
    "photo-1595950653106-6c9ebd614d3a",
    "photo-1600185365483-26d7a4cc7519",
    "photo-1560769629-975ec94e6a86",
  ],
  clothing: [
    "photo-1441986300917-64674bd600d8",
    "photo-1490481651871-ab68de25d43d",
    "photo-1489987707025-afc232f7ea0f",
    "photo-1521572163474-6864f9cf17ab",
  ],
  bag: [
    "photo-1553062407-98eeb64c6a62",
    "photo-1584917865442-de89df76afd3",
    "photo-1591561954557-26941169b49e",
  ],
  jewellery: [
    "photo-1515562141207-7a88fb7ce338",
    "photo-1611591437281-460bfbe1220a",
    "photo-1605100804763-247f67b3557e",
  ],
  sunglasses: [
    "photo-1511499767150-a48a237f0083",
    "photo-1572635196237-14b3f281503f",
    "photo-1473496169904-658ba7c44d8a",
  ],
  sports: [
    "photo-1517649763962-0c623066013b",
    "photo-1461896836934-ffe607ba8211",
    "photo-1571019613454-1cb2f99b2d8b",
  ],
  motorcycle: [
    "photo-1558981806-ec527fa84c39",
    "photo-1568772585407-9361f9bf3a87",
    "photo-1449426468159-d96dbf08f19f",
  ],
  vehicle: [
    "photo-1503376780353-7e6692767b70",
    "photo-1494976388531-d1058494cdd8",
    "photo-1552519507-da3b142c6e3d",
  ],
  general: [
    "photo-1483985988355-763728e1935b",
    "photo-1556228720-195a672e8a03",
    "photo-1445205170230-053b83016050",
    "photo-1487412720507-e7ab37603c6f",
  ],
};

const RULES: Array<[RegExp, string]> = [
  [/phone|iphone|galaxy|pixel|oneplus|mobile/i, "smartphone"],
  [/laptop|macbook|notebook|chromebook|ultrabook/i, "laptop"],
  [/tablet|ipad/i, "tablet"],
  [/headphone|earbud|earphone|speaker|audio|airpod|soundbar/i, "audio"],
  [/watch|smartwatch/i, "watch"],
  [/camera|lens|dslr|gopro/i, "camera"],
  [/perfume|fragrance|cologne|eau de/i, "fragrance"],
  [/beauty|lipstick|mascara|serum|skin.?care|cream|powder|nail/i, "beauty"],
  [/furniture|sofa|chair|table|bed|cabinet|wardrobe/i, "furniture"],
  [/kitchen|cookware|knife|pan|blender|mug|cutting board/i, "kitchen"],
  [/home|decor|lamp|vase|cushion|curtain/i, "home"],
  [/grocer|food|rice|oil|honey|milk|fruit|chocolate/i, "grocery"],
  [/shoe|sneaker|boot|loafer|heel|sandal/i, "shoes"],
  [/bag|backpack|purse|handbag|luggage/i, "bag"],
  [/jewel|ring|necklace|earring|bracelet|pendant/i, "jewellery"],
  [/sunglass|eyewear|goggle/i, "sunglasses"],
  [/sport|fitness|yoga|basketball|football|cricket|dumbbell|gym/i, "sports"],
  [/motorcycle|bike|helmet|scooter/i, "motorcycle"],
  [/car|vehicle|truck|automotive|tyre|tire/i, "vehicle"],
  [/shirt|dress|top|jacket|hoodie|jean|trouser|clothing|clothes|apparel/i, "clothing"],
  [/electronic|charger|cable|monitor|keyboard|mouse|drone|console/i, "electronics"],
];

function hash(input: string): number {
  let h = 0;
  for (let i = 0; i < input.length; i++) h = (h * 31 + input.charCodeAt(i)) >>> 0;
  return h;
}

/** Deterministic real photo for a product, based on its name + category. */
export function realisticPhoto(name: string, category: string, seed: string): string {
  const hay = `${name} ${category}`;
  const key = RULES.find(([re]) => re.test(hay))?.[1] ?? "general";
  const list = BANK[key] ?? BANK["general"]!;
  return img(list[hash(seed) % list.length]!);
}
