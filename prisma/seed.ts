/**
 * 数据库种子脚本
 * 创建管理员账号、商品分类和示例商品
 * 运行：npx tsx prisma/seed.ts
 */
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 开始填充种子数据...");

  // === 管理员用户 ===
  const adminPassword = await bcrypt.hash("admin123", 10);
  const admin = await prisma.user.upsert({
    where: { email: "admin@minimall.com" },
    update: {},
    create: {
      email: "admin@minimall.com",
      passwordHash: adminPassword,
      name: "管理员",
      role: "ADMIN",
      membershipLevel: "XINYUE_3",
      totalSpent: 900000,
    },
  });
  console.log(`  管理员: ${admin.email} (密码: admin123)`);

  // === 普通测试用户 ===
  const userPassword = await bcrypt.hash("123456", 10);
  const user = await prisma.user.upsert({
    where: { email: "test@minimall.com" },
    update: {},
    create: {
      email: "test@minimall.com",
      passwordHash: userPassword,
      name: "测试用户",
      role: "CUSTOMER",
      membershipLevel: "XINYUE_1",
      totalSpent: 9000,
    },
  });
  console.log(`  测试用户: ${user.email} (密码: 123456)`);

  // === 商品分类 ===
  const categories = [
    { name: "手机数码", slug: "phone-digital", description: "手机、平板、数码配件" },
    { name: "电脑办公", slug: "computer-office", description: "笔记本、台式机、办公设备" },
    { name: "家用电器", slug: "home-appliance", description: "电视、冰箱、洗衣机等大家电" },
  ];

  for (const cat of categories) {
    await prisma.category.upsert({
      where: { slug: cat.slug },
      update: {},
      create: cat,
    });
  }
  console.log(`  分类: ${categories.length} 个`);

  const categoryRecords = await prisma.category.findMany();

  // === 示例商品 ===
  const products = [
    {
      name: "iPhone 15 Pro Max",
      slug: "iphone-15-pro-max",
      description: "A17 Pro 芯片，钛金属设计，4800 万像素主摄，支持 USB-C 接口",
      price: 9999,
      stock: 50,
      images: JSON.stringify([
        "https://picsum.photos/seed/iphone15/600/600",
        "https://picsum.photos/seed/iphone15b/600/600",
      ]),
      categorySlug: "phone-digital",
    },
    {
      name: "Samsung Galaxy S24 Ultra",
      slug: "samsung-galaxy-s24-ultra",
      description: "骁龙 8 Gen 3，钛金属框架，2 亿像素摄像头，S Pen 支持",
      price: 8999,
      stock: 30,
      images: JSON.stringify(["https://picsum.photos/seed/samsung24/600/600"]),
      categorySlug: "phone-digital",
    },
    {
      name: "AirPods Pro 2",
      slug: "airpods-pro-2",
      description: "H2 芯片，自适应降噪，个性化空间音频，USB-C 充电盒",
      price: 1899,
      stock: 100,
      images: JSON.stringify(["https://picsum.photos/seed/airpods/600/600"]),
      categorySlug: "phone-digital",
    },
    {
      name: "MacBook Pro 14 M3",
      slug: "macbook-pro-14-m3",
      description: "M3 芯片，Liquid Retina XDR 显示屏，18 小时电池续航",
      price: 12999,
      stock: 20,
      images: JSON.stringify(["https://picsum.photos/seed/macbook/600/600"]),
      categorySlug: "computer-office",
    },
    {
      name: "ThinkPad X1 Carbon",
      slug: "thinkpad-x1-carbon",
      description: "酷睿 Ultra 7，14 英寸 2.8K OLED，军规认证，重量仅 1.09kg",
      price: 10999,
      stock: 15,
      images: JSON.stringify(["https://picsum.photos/seed/thinkpad/600/600"]),
      categorySlug: "computer-office",
    },
    {
      name: "iPad Air M2",
      slug: "ipad-air-m2",
      description: "M2 芯片，11 英寸 Liquid Retina，支持 Apple Pencil Pro",
      price: 4799,
      stock: 40,
      images: JSON.stringify(["https://picsum.photos/seed/ipad/600/600"]),
      categorySlug: "phone-digital",
    },
    {
      name: "Sony WH-1000XM5",
      slug: "sony-wh-1000xm5",
      description: "行业领先降噪，30 小时续航，轻量化设计",
      price: 2499,
      stock: 60,
      images: JSON.stringify(["https://picsum.photos/seed/sonyxm5/600/600"]),
      categorySlug: "phone-digital",
    },
    {
      name: "小米电视 S Pro 75",
      slug: "xiaomi-tv-s-pro-75",
      description: "75 英寸 Mini LED，144Hz 高刷，4K 超高清，支持杜比视界",
      price: 5999,
      stock: 25,
      images: JSON.stringify(["https://picsum.photos/seed/xmtv/600/600"]),
      categorySlug: "home-appliance",
    },
    {
      name: "Dyson V15 Detect",
      slug: "dyson-v15-detect",
      description: "激光探测微尘，LCD 屏实时显示，60 分钟续航",
      price: 4990,
      stock: 35,
      images: JSON.stringify(["https://picsum.photos/seed/dyson/600/600"]),
      categorySlug: "home-appliance",
    },
    {
      name: "LG 洗衣烘干一体机",
      slug: "lg-washer-dryer",
      description: "12kg 洗涤 + 8kg 烘干，AI DD 直驱变频，蒸汽除菌",
      price: 6999,
      stock: 10,
      images: JSON.stringify(["https://picsum.photos/seed/lgwash/600/600"]),
      categorySlug: "home-appliance",
    },
  ];

  for (const p of products) {
    const category = categoryRecords.find((c) => c.slug === p.categorySlug);
    if (!category) {
      console.warn(`  ⚠ 跳过 "${p.name}"：分类 "${p.categorySlug}" 未找到`);
      continue;
    }

    await prisma.product.upsert({
      where: { slug: p.slug },
      update: {},
      create: {
        name: p.name,
        slug: p.slug,
        description: p.description,
        price: p.price,
        stock: p.stock,
        images: p.images,
        categoryId: category.id,
      },
    });
  }
  console.log(`  商品: ${products.length} 个`);

  console.log("✅ 种子数据填充完成！");
}

main()
  .catch((e) => {
    console.error("❌ 种子数据填充失败:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
